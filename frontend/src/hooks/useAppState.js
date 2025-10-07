import { useState, useRef, useEffect } from 'react';
import { message } from 'antd';

export const useAppState = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [selectedMenu, setSelectedMenu] = useState('knowledge');
  const [modelReady, setModelReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('No model loaded');
  const [error, setError] = useState(null);
  const [themeDark, setThemeDark] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activityLog, setActivityLog] = useState([]);
  const [knowledgeStats, setKnowledgeStats] = useState({ models: 0, mappings: 0, accuracy: 0, last_updated: '—' });
  const apiBase = useRef('http://localhost:8000').current;
  // Note: sponsor state now handled in App.js

  // Remove the effect here if model status now needs sponsor (see App.js for up-to-date logic)
  // Otherwise, move model status fetching into a useEffect in App.js so sponsor param is available

  const addActivity = (type, msg) => {
    setActivityLog(prev => [{ type, msg, time: new Date().toLocaleString() }, ...prev]);
  };

  const updateKnowledgeStats = (updates) => {
    setKnowledgeStats(prev => {
      const newStats = { ...prev };
      Object.keys(updates).forEach(key => {
        if (typeof updates[key] === 'function') {
          newStats[key] = updates[key](prev);
        } else {
          newStats[key] = updates[key];
        }
      });
      return newStats;
    });
  };

  return {
    collapsed, setCollapsed,
    selectedMenu, setSelectedMenu,
    modelReady, setModelReady,
    loading, setLoading,
    statusMsg, setStatusMsg,
    error, setError,
    themeDark, setThemeDark,
    drawerOpen, setDrawerOpen,
    activityLog, setActivityLog,
    knowledgeStats, setKnowledgeStats,
    apiBase,
    addActivity,
    updateKnowledgeStats
  };
};
