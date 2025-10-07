import React from 'react';
import {
  Card, Space, Upload, Button, Typography, Table, Divider, Alert, Statistic, Row, Col, Badge, Progress, List
} from 'antd';
import { UploadOutlined, CheckCircleOutlined, InfoCircleOutlined } from '@ant-design/icons';
import SponsorSelector from '../SponsorSelector';

const { Title, Text } = Typography;

const validatorTips = [
  "Start validation after uploading your ViewMapping XML.",
  "Wrongly mapped rows are highlighted for correction.",
  "Export corrected XML for downstream use."
];

const MappingValidator = ({
  sponsor, setSponsor,
  userViewmapProps, handleValidate, modelReady, loading, validationResult, clearValidation, exportUpdatedXml, error
}) => {
  const validatorColumns = [
    { title: 'IMPACTVisitID', dataIndex: 'IMPACTVisitID' },
    { title: 'EDCVisitID', dataIndex: 'EDCVisitID' },
    { title: 'IMPACTAttributeID', dataIndex: 'IMPACTAttributeID' },
    { title: 'EDCAttributeID', dataIndex: 'EDCAttributeID' },
    {
      title: 'TrueMappings',
      dataIndex: 'TrueMappings',
      render: truemaps => (!truemaps || truemaps.length === 0) ? '-' : (
        <ul style={{ paddingLeft: 18, margin: 0 }}>
          {truemaps.map((t, i) => <li key={i}>{t.field} - {t.correct_options.join(', ')}</li>)}
        </ul>
      )
    }
  ];
  const validatorRowClass = record => record.wrongly_mapped ? 'row-error' : '';

  return (
    <Card title={<b style={{ color: '#4a4a8c' }}><CheckCircleOutlined /> Mapping Validator</b>} style={{ borderRadius: 12, maxWidth: 1200, backgroundColor: '#f0f4ff' }}>
      <SponsorSelector sponsor={sponsor} setSponsor={setSponsor} />
      <Space style={{ marginBottom: 12 }}>
        <Upload {...userViewmapProps} maxCount={1}>
          <Button icon={<UploadOutlined />} type="primary" style={{ backgroundColor: '#6c63ff', borderColor: '#6c63ff' }}>
            Upload ViewMapping
          </Button>
        </Upload>
        <Button type="primary" icon={<CheckCircleOutlined />} disabled={!userViewmapProps.fileList.length || !modelReady}
          loading={loading} onClick={handleValidate} style={{ background: "#7cdb00ff", borderColor: "#57ad68" }}>
          Start Validation
        </Button>
        <Button onClick={clearValidation} style={{ background: "#eaeaea", color: "#333" }}>Clear</Button>
        <Button onClick={exportUpdatedXml} type="primary" style={{ backgroundColor: '#6c63ff', borderColor: '#6c63ff' }}>
          Export Updated ViewMapping
        </Button>
      </Space>
      <Divider />
      <Row gutter={18}>
        <Col xs={24} md={16}>
          <Table columns={validatorColumns} dataSource={validationResult.map((r, i) => ({ ...r, key: i }))} pagination={{ pageSize: 10 }}
            rowClassName={validatorRowClass} className="fancy-table" />
        </Col>
        <Col xs={24} md={8}>
          <Card type="inner" title={<span><InfoCircleOutlined /> Tips</span>} style={{ background: "#e8eaff", borderRadius: 8 }}>
            <List
              dataSource={validatorTips}
              renderItem={tip => (
                <List.Item>
                  <Text type="secondary">{tip}</Text>
                </List.Item>
              )}
            />
            {loading && <Progress percent={50} status="active" />}
          </Card>
        </Col>
      </Row>
      {error && <Alert style={{ marginTop: 12 }} type="error" message={error} />}
      <Divider />

      <Card title="Validation Summary" style={{ borderRadius: 12, backgroundColor: '#e8eaff', marginBottom: 16 }}>
        <Row gutter={16}>
          <Col xs={24} md={8}><Statistic title="Total Rows" value={validationResult.length} /></Col>
          <Col xs={24} md={8}><Statistic title="Wrongly Mapped" value={validationResult.filter(r => r.wrongly_mapped).length} /></Col>
          <Col xs={24} md={8}><Statistic title="Correctly Mapped" value={validationResult.filter(r => !r.wrongly_mapped).length} /></Col>
        </Row>
      </Card>
    </Card>
  );
};

export default MappingValidator;
