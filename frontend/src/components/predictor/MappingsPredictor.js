import React from 'react';
import { Card, Space, Upload, Button, Typography, Table, Divider, Alert, Tooltip, Badge, Select, Input, Row, Col, Progress, List } from 'antd';

import {
  UploadOutlined, SearchOutlined, SaveOutlined, EditOutlined, LineChartOutlined
} from '@ant-design/icons';
import SponsorSelector from '../SponsorSelector';

const { Title, Text } = Typography;

const featureTips = [
  "Pro Tip: Predict mappings after every model retrain for best results.",
  "You can edit any mapping live and save it instantly.",
  "Only unmapped ODMs are shown in the lower table."
];

const MappingsPredictor = ({
  sponsor, setSponsor,
  testProps, handlePredict, modelReady, loading, saveMappings, editableMappings,
  groupedUnmapped, mappedResult, handleUnmappedEdit, handleActionChange, error,
  openEditModal
}) => {
  const unmappedColumns = [
    { title: 'StudyEventOID', dataIndex: 'StudyEventOID', key: 'StudyEventOID' },
    {
      title: 'ItemOID',
      dataIndex: 'itemEdit',
      key: 'ItemOID',
      render: (val, row) => (
        row.editMode
          ? (
            <Select
              showSearch
              allowClear
              value={val || undefined}
              style={{ width: 160 }}
              onChange={v => handleUnmappedEdit(row.key, "itemEdit", v)}
              options={row.itemOptions.map(io => ({ value: io, label: io }))}
              filterOption={(input, option) => option.label.toLowerCase().includes(input.toLowerCase())}
              placeholder="Select ItemOID"
            />
          )
          : <span>{val}</span>
      ),
    },
    {
      title: 'IMPACTVisitID',
      dataIndex: 'impactEdit',
      key: "IMPACTVisitID",
      render: (val, row) => (
        row.editMode
          ? <Input value={val} onChange={e => handleUnmappedEdit(row.key, "impactEdit", e.target.value)} placeholder="Enter IMPACTVisitID" />
          : <span>{val}</span>
      ),
    },
    {
      title: 'Actions',
      dataIndex: 'actions',
      key: 'actions',
      render: (_, row) => (
        <Select
          value={row.isIgnored ? "Ignore" : row.editMode ? "Editing" : "Edit"}
          style={{ width: 110 }}
          onChange={val => handleActionChange(row.key, val)}
          options={[
            { value: "Edit", label: <><EditOutlined /> Edit</> },
            { value: "Editing", label: "Editing..." },
            { value: "Ignore", label: "Ignore" }
          ]}
          disabled={row.editMode}
        />
      ),
    },
  ];

  return (
    <Card
      title={<b style={{ color: '#4a4a8c' }}><LineChartOutlined /> Mappings Predictor</b>}
      style={{ borderRadius: 12, maxWidth: 1200, backgroundColor: '#f9faff' }}
      extra={<Badge color={modelReady ? "green" : "red"} text={modelReady ? "Model Ready" : "Train Model"} />}
    >
      <SponsorSelector sponsor={sponsor} setSponsor={setSponsor} />
      <Space style={{ marginBottom: 12 }}>
        <Upload {...testProps} maxCount={1}>
          <Button icon={<UploadOutlined />} type="primary" style={{ backgroundColor: '#6c63ff', borderColor: '#6c63ff' }}>
            Select ODM Test File
          </Button>
        </Upload>
        <Button icon={<SearchOutlined />} type="primary" disabled={!testProps.fileList.length || !modelReady}
          onClick={handlePredict} loading={loading} style={{ backgroundColor: "#7cdb00ff", borderColor: "#57ad68" }}>
          Predict Mappings
        </Button>
        <Tooltip title={modelReady ? 'Model available' : 'No model trained'}>
          <Badge status={modelReady ? 'success' : 'error'} />
        </Tooltip>
        <Button icon={<SaveOutlined />} type="primary"
          onClick={saveMappings}
          disabled={
            (!editableMappings.length) &&
            (!groupedUnmapped.some(r => !r.isIgnored && r.impactEdit && r.itemEdit))
          }
          style={{ backgroundColor: "#faad14", borderColor: "#faad14", color: "#fff" }}
        >
          Save Mappings
        </Button>
      </Space>

      <Divider />

      <Row gutter={24}>
        <Col xs={24} md={17}>
          <Title level={5}>Mapped ODM's</Title>
          <Table
            columns={[
              { title: 'StudyEventOID', dataIndex: 'StudyEventOID', key: 'StudyEventOID' },
              { title: 'ItemOID', dataIndex: 'ItemOID', key: 'ItemOID' },
              { title: 'IMPACTVisitID', dataIndex: 'IMPACTVisitID', key: 'IMPACTVisitID' },
              {
                title: 'Actions',
                key: 'editAction',
                render: (_, row) => (
                  <Button size="small" onClick={() => openEditModal(row)} icon={<EditOutlined />}
                    style={{ backgroundColor: '#6c63ff', color: '#fff', border: 'none' }}>
                    Edit
                  </Button>
                )
              }
            ]}
            dataSource={editableMappings}
            pagination={{ pageSize: 8 }}
            rowClassName={r => r.wrongly_mapped ? 'row-error' : ''}
            className="fancy-table"
          />

          <Divider />
          <Title level={5}>Unmapped ODM's</Title>
          <Table columns={unmappedColumns} dataSource={groupedUnmapped} pagination={false}
            rowClassName={r => r.isIgnored ? 'row-ignored' : ''}
            className="fancy-table"
          />
        </Col>
        <Col xs={24} md={7}>
          <Card type="inner" title="Feature Highlights" style={{ background: "#f0f4ff", borderRadius: 10 }}>
            <List
              dataSource={featureTips}
              renderItem={tip => (
                <List.Item>
                  <Text type="secondary">{tip}</Text>
                </List.Item>
              )}
            />
            {loading && <Progress percent={60} status="active" />}
          </Card>
        </Col>
      </Row>

      {error && <Alert style={{ marginTop: 12 }} type="error" message={error} />}
    </Card>
  );
};

export default MappingsPredictor;
