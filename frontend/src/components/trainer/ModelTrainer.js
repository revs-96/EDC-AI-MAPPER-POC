import React from 'react';
import {
  Card, Steps, Space, Upload, Button, Typography, Alert, Progress, Tooltip, Badge, Divider, List, Row, Col
} from 'antd';
import {
  UploadOutlined, RocketOutlined, InfoCircleOutlined, FileTextOutlined, CloudUploadOutlined
} from '@ant-design/icons';
import SponsorSelector from '../SponsorSelector';

const { Text } = Typography;

const trainerStats = [
  { label: "Model Version", value: "v2.1", color: "blue" },
  { label: "Train Samples", value: "114", color: "green" },
  { label: "Last Accuracy", value: "96.3%", color: "gold" }
];

const trainerTips = [
  "Upload your latest ODM and ViewMapping XMLs for best results.",
  "You can clear files and re-upload with a single click.",
  "After training, validate mappings for higher data integrity."
];

const ModelTrainer = ({
  sponsor, setSponsor,
  odmProps, viewProps, handleTrain, clearFiles, loading, statusMsg, error
}) => (
  <Card
    title={<b style={{ color: '#4a4a8c' }}><RocketOutlined /> Model Trainer</b>}
    style={{
      borderRadius: 12, maxWidth: 1100, backgroundColor: '#f0f4ff'
    }}
    extra={<Badge color="green" text="Ready" />}
  >
    <SponsorSelector sponsor={sponsor} setSponsor={setSponsor} />

    <Steps current={0} style={{ marginBottom: 18 }}>
      <Steps.Step title={<span><CloudUploadOutlined /> Upload</span>} />
      <Steps.Step title={<span><RocketOutlined /> Train</span>} />
      <Steps.Step title={<span><FileTextOutlined /> Complete</span>} />
    </Steps>

    <Row gutter={24} style={{ marginBottom: 16 }}>
      <Col xs={24} md={16}>
        <Space size="large">
          <Upload {...odmProps} accept=".xml" maxCount={1}>
            <Tooltip title="ODM - Operational Data Model XML file">
              <Button icon={<UploadOutlined />} type="primary"
                style={{ backgroundColor: '#6c63ff', borderColor: '#6c63ff' }}>
                Upload ODM
              </Button>
            </Tooltip>
          </Upload>
          <Upload {...viewProps} accept=".xml" maxCount={1}>
            <Tooltip title="ViewMapping XML file for field mapping">
              <Button icon={<UploadOutlined />} type="primary"
                style={{ backgroundColor: '#6c63ff', borderColor: '#6c63ff' }}>
                Upload ViewMapping
              </Button>
            </Tooltip>
          </Upload>
          <Button type="primary" onClick={handleTrain}
            loading={loading}
            disabled={!odmProps.fileList.length || !viewProps.fileList.length}
            style={{ backgroundColor: '#7cdb00ff', borderColor: '#57ad68' }}>
            Start Training
          </Button>
          <Button onClick={clearFiles} style={{ backgroundColor: '#eaeaea', color: "#333" }}>
            Clear
          </Button>
        </Space>
        <Divider />
        <Text type="secondary">Status: {statusMsg}</Text>
        {loading && <Progress percent={70} status="active" showInfo={false} />}
        {error && <Alert type="error" message={error} />}
      </Col>
      <Col xs={24} md={8}>
        <Card type="inner" title={<span><InfoCircleOutlined /> Features & Tips</span>}>
          <List
            dataSource={trainerTips}
            renderItem={tip => (
              <List.Item>
                <Text type="secondary">{tip}</Text>
              </List.Item>
            )}
          />
          <Divider />
          <Text strong>Trainer Stats</Text>
          <List
            dataSource={trainerStats}
            renderItem={stat => (
              <List.Item>
                <Badge color={stat.color} text={stat.label} />
                <Text style={{ marginLeft: 10 }}>{stat.value}</Text>
              </List.Item>
            )}
          />
        </Card>
      </Col>
    </Row>
    <Divider />
  </Card>
);

export default ModelTrainer;
