from fastapi import FastAPI, UploadFile, File, Body, Path
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from model import train_model, predict_mappings, validate_view_mapping, load_model, save_model
from xml_updater import update_odm_xml, get_update_response
from knowledgebase import add_user_mapping, get_all_user_mappings
from pydantic import BaseModel
from typing import List, Dict
import shutil
import os
import xml.etree.ElementTree as ET
import logging
import json
from datetime import datetime


logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger(__name__)


app = FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


UPLOAD_ROOT = "uploads"
MODELS_ROOT = "models"
SPONSORS = ["sponsor1", "sponsor2", "sponsor3", "sponsor4"]   # Two real, two placeholder


os.makedirs(UPLOAD_ROOT, exist_ok=True)
os.makedirs(MODELS_ROOT, exist_ok=True)


def sponsor_upload_dir(sponsor_id): return os.path.join(UPLOAD_ROOT, sponsor_id)
def sponsor_model_dir(sponsor_id): return os.path.join(MODELS_ROOT, sponsor_id)
def sponsor_db_path(sponsor_id): return f"knowledge_db_{sponsor_id}.json"


# Hold loaded models in memory by sponsor
loaded_models = {}


def _load_db(sponsor_id):
    db_path = sponsor_db_path(sponsor_id)
    if os.path.exists(db_path):
        try:
            with open(db_path, "r", encoding="utf-8") as fh:
                return json.load(fh)
        except Exception:
            logger.exception("Failed to load knowledge DB, creating new.")
    return {
        "models": [],
        "activities": [],
        "mappings_total": 0,
        "last_export": None,
        "user_corrected": []
    }


def _save_db(sponsor_id, db):
    db_path = sponsor_db_path(sponsor_id)
    try:
        with open(db_path, "w", encoding="utf-8") as fh:
            json.dump(db, fh, indent=2, default=str)
    except Exception:
        logger.exception("Failed to save knowledge DB")


def ensure_model_loaded(sponsor_id):
    if sponsor_id in loaded_models and loaded_models[sponsor_id] is not None:
        logger.debug(f"Model for {sponsor_id} retrieved from cache")
        return loaded_models[sponsor_id]
    db = _load_db(sponsor_id)
    if db["models"]:
        last = db["models"][-1]
        model_path = last.get("model_path")
        if model_path and os.path.exists(model_path):
            try:
                loaded_models[sponsor_id] = load_model(model_path)
                logger.debug(f"Loaded model for {sponsor_id} from {model_path}")
                return loaded_models[sponsor_id]
            except Exception:
                logger.exception("Failed to load saved model")
    else:
        logger.debug(f"No models found in DB for sponsor {sponsor_id}")
    loaded_models[sponsor_id] = None
    return None


# Pre-load models for all sponsors on app startup to keep cache warm
@app.on_event("startup")
def preload_models():
    logger.info("Preloading models for all sponsors")
    for sp in SPONSORS:
        ensure_model_loaded(sp)


@app.get("/sponsors/")
async def get_sponsors():
    return {"sponsors": SPONSORS}


@app.get("/model_status/{sponsor_id}/")
async def model_status(sponsor_id: str = Path(...)):
    model = ensure_model_loaded(sponsor_id)
    db = _load_db(sponsor_id)
    latest = db["models"][-1] if db["models"] else None
    return {
        "available": model is not None,
        "latest_model": latest
    }


@app.post("/train/{sponsor_id}/")
async def train(
    sponsor_id: str = Path(...), 
    odm: UploadFile = File(...), 
    viewmap: UploadFile = File(...)
):
    upload_dir = sponsor_upload_dir(sponsor_id)
    os.makedirs(upload_dir, exist_ok=True)
    odm_path = os.path.join(upload_dir, odm.filename)
    viewmap_path = os.path.join(upload_dir, viewmap.filename)
    with open(odm_path, "wb") as f:
        shutil.copyfileobj(odm.file, f)
    with open(viewmap_path, "wb") as f:
        shutil.copyfileobj(viewmap.file, f)
    try:
        trained_model = train_model(odm_path, viewmap_path)
    except ET.ParseError as e:
        line, col = getattr(e, "position", ("Unknown", "Unknown"))
        return JSONResponse(status_code=400, content={"error": f"XML Parsing Error at line {line}, column {col}: {str(e)}"})
    except Exception as e:
        logger.exception("Training failed")
        return JSONResponse(status_code=500, content={"error": str(e)})


    models_dir = sponsor_model_dir(sponsor_id)
    os.makedirs(models_dir, exist_ok=True)
    db = _load_db(sponsor_id)
    version = len(db["models"]) + 1
    model_filename = f"model_v{version}.pkl"
    model_path = os.path.join(models_dir, model_filename)
    try:
        save_model(trained_model, model_path)
    except Exception:
        logger.exception("Failed to save trained model")
        return JSONResponse(status_code=500, content={"error": "Failed to save trained model"})


    metadata = trained_model.get("metadata", {})
    metadata_entry = {
        "version": version,
        "trained_at": datetime.utcnow().isoformat(),
        "odm_filename": odm.filename,
        "viewmap_filename": viewmap.filename,
        "model_path": model_path,
        "train_samples": metadata.get("train_samples", None),
        "mappings_count": metadata.get("mappings_count", None),
        "accuracy_estimate": metadata.get("accuracy_estimate", None),
        "notes": metadata.get("notes", "")
    }
    db["models"].append(metadata_entry)
    db["activities"].insert(0, {
        "time": datetime.utcnow().isoformat(),
        "msg": f"Trained model v{version} from {odm.filename}"
    })
    _save_db(sponsor_id, db)
    loaded_models[sponsor_id] = trained_model


    return {"status": "trained", "version": version, "metadata": metadata_entry}

@app.post("/predict/{sponsor_id}/")
async def predict(
    sponsor_id: str = Path(...),
    testodm: UploadFile = File(...)
):
    model = ensure_model_loaded(sponsor_id)
    if model is None:
        return JSONResponse(status_code=400, content={"error": "Model not trained."})

    upload_dir = sponsor_upload_dir(sponsor_id)
    os.makedirs(upload_dir, exist_ok=True)
    test_path = os.path.join(upload_dir, testodm.filename)
    with open(test_path, "wb") as f:
        shutil.copyfileobj(testodm.file, f)

    try:
        from mapping_utils import parse_odm_file
        odm_mappings = parse_odm_file(test_path)
        mapped_results = predict_mappings(model, test_path)

        db = _load_db(sponsor_id)
        user_corrections = db.get("user_corrected", [])

        # Merge mapped results and user corrections, with user corrections taking precedence
        all_mapped = user_corrections + mapped_results

        # Deduplicate mapped list first, preserve order
        unique_mapped = []
        seen = set()
        for m in all_mapped:
            key = (m.get("StudyEventOID"), m.get("ItemOID"))
            if key not in seen:
                unique_mapped.append(m)
                seen.add(key)

        # Build mapped sets
        mapped_keys = set((m["StudyEventOID"], m["ItemOID"]) for m in unique_mapped if m.get("StudyEventOID") and m.get("ItemOID"))
        mapped_study_events = set(m["StudyEventOID"] for m in unique_mapped if m.get("StudyEventOID"))

        # Items from ODM that are NOT mapped
        # Additionally, if a StudyEventOID appears in mapped, exclude it entirely from unmapped list
        unmapped = [
            entry for entry in odm_mappings
            if (entry["StudyEventOID"], entry["ItemOID"]) not in mapped_keys
            and entry["StudyEventOID"] not in mapped_study_events
        ]

    except ET.ParseError as e:
        line, col = getattr(e, "position", ("Unknown", "Unknown"))
        return JSONResponse(
            status_code=400,
            content={"error": f"XML Parsing Error at line {line}, column {col}: {str(e)}"}
        )
    except Exception as e:
        logger.exception("Prediction failed")
        return JSONResponse(status_code=500, content={"error": str(e)})

    db["activities"].insert(0, {
        "time": datetime.utcnow().isoformat(),
        "msg": f"Predicted mappings for {testodm.filename} ({len(unique_mapped)} mapped)"
    })
    _save_db(sponsor_id, db)
    return {
        "mapped": unique_mapped,
        "unmapped": unmapped
    }
@app.post("/validate/{sponsor_id}/")
async def validate(
    sponsor_id: str = Path(...), 
    user_viewmap: UploadFile = File(...)
):
    model = ensure_model_loaded(sponsor_id)
    if model is None:
        return JSONResponse(status_code=400, content={"error": "Model not trained."})
    upload_dir = sponsor_upload_dir(sponsor_id)
    os.makedirs(upload_dir, exist_ok=True)
    user_viewmap_path = os.path.join(upload_dir, user_viewmap.filename)
    with open(user_viewmap_path, "wb") as f:
        shutil.copyfileobj(user_viewmap.file, f)
    try:
        validation_results = validate_view_mapping(model, user_viewmap_path)
    except ET.ParseError as e:
        line, col = getattr(e, "position", ("Unknown", "Unknown"))
        return JSONResponse(status_code=400, content={"error": f"XML Parsing Error at line {line}, column {col}: {str(e)}"})
    except Exception as e:
        logger.exception("Validation failed")
        return JSONResponse(status_code=500, content={"error": str(e)})

    total = len(validation_results)
    wrongly = sum(1 for r in validation_results if r.get("wrongly_mapped"))
    accuracy = round(((total - wrongly) / total) * 100, 2) if total > 0 else None

    db = _load_db(sponsor_id)
    db["activities"].insert(0, {
        "time": datetime.utcnow().isoformat(),
        "msg": f"Validated {user_viewmap.filename} (total={total}, wrong={wrongly})"
    })
    if db["models"]:
        last_model = db["models"][-1]
        last_model.setdefault("validations", []).append({
            "time": datetime.utcnow().isoformat(),
            "file": user_viewmap.filename,
            "total": total,
            "wrong": wrongly,
            "accuracy": accuracy
        })
    _save_db(sponsor_id, db)

    return {"validation": validation_results, "summary": {"total": total, "wrong": wrongly, "accuracy": accuracy}}


class SaveMappingsRequest(BaseModel):
    mappings: List[Dict]
    odm_filename: str


@app.post("/save_mappings/{sponsor_id}/")
async def save_mappings(
    sponsor_id: str = Path(...),
    body: SaveMappingsRequest = Body(...)
):
    mappings = body.mappings
    odm_filename = body.odm_filename
    if odm_filename is None:
        return JSONResponse(status_code=400, content={"error": "ODM filename required"})
    upload_dir = sponsor_upload_dir(sponsor_id)
    odm_path = os.path.join(upload_dir, odm_filename)
    if not os.path.exists(odm_path):
        return JSONResponse(status_code=400, content={"error": "ODM file not found"})

    db = _load_db(sponsor_id)
    if "user_corrected" not in db:
        db["user_corrected"] = []

    # Ensure no duplicate user mappings added
    existing_keys = set(
        (m.get("StudyEventOID"), m.get("ItemOID"), m.get("IMPACTVisitID"), m.get("IMPACTAttributeID"))
        for m in db["user_corrected"]
    )

    new_mappings = []
    for mapping in mappings:
        key = (mapping.get("StudyEventOID"), mapping.get("ItemOID"), mapping.get("IMPACTVisitID"), mapping.get("IMPACTAttributeID"))
        if key not in existing_keys:
            add_user_mapping(mapping, sponsor_id)
            db["user_corrected"].append(mapping)
            new_mappings.append(mapping)
            existing_keys.add(key)

    db["activities"].insert(0, {
        "time": datetime.utcnow().isoformat(),
        "msg": f"Saved {len(new_mappings)} corrected mappings for {odm_filename}"
    })
    db["mappings_total"] = db.get("mappings_total", 0) + len(new_mappings)
    _save_db(sponsor_id, db)
    return {"status": "mappings saved"}


@app.get("/export_xml/{sponsor_id}/")
async def export_xml(sponsor_id: str = Path(...)):
    return JSONResponse(content={"msg": "Export not implemented in this demo."})


@app.get("/knowledge_stats/{sponsor_id}/")
async def knowledge_stats(sponsor_id: str = Path(...)):
    db = _load_db(sponsor_id)
    models = db.get("models", [])
    models_count = len(models)
    mappings_total = db.get("mappings_total", 0)
    last_updated = models[-1]["trained_at"] if models else None
    accuracies = [m.get("accuracy_estimate") for m in models if m.get("accuracy_estimate") is not None]
    avg_acc = round(sum(accuracies) / len(accuracies), 2) if accuracies else None
    return {
        "models": models_count,
        "mappings": mappings_total,
        "accuracy": avg_acc,
        "last_updated": last_updated,
        "models_list": models
    }


@app.get("/recent_activity/{sponsor_id}/")
async def recent_activity(sponsor_id: str = Path(...), limit: int = 20):
    db = _load_db(sponsor_id)
    return {"activities": db.get("activities", [])[:limit]}