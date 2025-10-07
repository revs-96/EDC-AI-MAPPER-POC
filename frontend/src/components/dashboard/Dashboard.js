import React from 'react';
import {
  Row, Col, Card, Statistic, Divider, List, Typography, Button, Space, Progress, Badge, Tooltip
} from 'antd';
import {
  SettingOutlined, SearchOutlined, CheckCircleOutlined, DatabaseOutlined, UserOutlined,
  LineChartOutlined, InfoCircleOutlined, RocketOutlined
} from '@ant-design/icons';
import SponsorSelector from '../SponsorSelector';

const { Title, Text } = Typography;

const featureStats = [
  { label: "AI Based Mapping Accuracy", value: "100%", icon: <CheckCircleOutlined />, color: "success" },
  { label: "Active Sponsor", value: "Name1", icon: <UserOutlined />, color: "processing" },
  { label: "Last Training", value: "2025-10-08", icon: <RocketOutlined />, color: "warning" },
];

const tipList = [
  "Tip: Make sure to keep your ViewMapping XML updated before training a new model.",
  "Did you know? You can manually override mappings in the predictor for instant updates.",
  "Use model validation to improve consistency across sponsors.",
];

const Dashboard = ({
  knowledgeStats, activityLog, setActivityLog,
  sponsor, setSponsor, setSelectedMenu
}) => (
  <div style={{ margin: 0 }}>
    <SponsorSelector sponsor={sponsor} setSponsor={setSponsor} />
    <Row gutter={24} style={{ marginBottom: 24 }}>
      <Col xs={24} md={6}>
        <Card className="stat-card" bordered={false} hoverable style={{ background: "#f7faff" }}>
          <Statistic
            title={<Text strong>Trained Models</Text>}
            value={knowledgeStats.models ?? 0}
            prefix={<LineChartOutlined style={{ color: "#6c63ff" }} />}
          />
          <Progress percent={knowledgeStats.models * 12} status="active" strokeColor="#6c63ff" />
        </Card>
      </Col>
      <Col xs={24} md={6}>
        <Card className="stat-card" bordered={false} hoverable style={{ background: "#f8fcf7" }}>
          <Statistic
            title={<Text strong>Total Mappings Predicted</Text>}
            value={knowledgeStats.mappings ?? 0}
            prefix={<DatabaseOutlined style={{ color: "#57ad68" }} />}
          />
          <Progress percent={knowledgeStats.mappings % 100} status="active" strokeColor="#57ad68" />
        </Card>
      </Col>
      <Col xs={24} md={6}>
        <Card className="stat-card" bordered={false} hoverable style={{ background: "#fff8e7" }}>
          <Statistic
            title={<Text strong>Total Mappings Validated</Text>}
            value={knowledgeStats.accuracy ? `${knowledgeStats.accuracy}%` : "--"}
            prefix={<CheckCircleOutlined style={{ color: "#faad14" }} />}
          />
          <Progress percent={Number(knowledgeStats.accuracy) || 0} status="active" strokeColor="#faad14" />
        </Card>
      </Col>
      <Col xs={24} md={6}>
        <Card className="stat-card" bordered={false} hoverable style={{ background: "#fafffd" }}>
          <Statistic
            title={<Text strong>Active Sponsor</Text>}
            value={sponsor || "--"}
            prefix={<UserOutlined style={{ color: "#2b8ac6" }} />}
          />
          <Badge color="blue" text="Active" />
        </Card>
      </Col>
    </Row>

    <Space size="large" style={{ marginBottom: 18 }}>
      <Tooltip title="Train your prediction model using latest XML data">
        <Button icon={<SettingOutlined />} type="primary" size="large"
          onClick={() => setSelectedMenu('trainer')} style={{ background: "#6c63ff", borderColor: "#6c63ff" }}>
          Train Model
        </Button>
      </Tooltip>
      <Tooltip title="Predict field mappings using AI model">
        <Button icon={<SearchOutlined />} type="primary" size="large"
          onClick={() => setSelectedMenu('predictor')} style={{ background: "#57ad68", borderColor: "#57ad68" }}>
          Predict Mappings
        </Button>
      </Tooltip>
      <Tooltip title="Validate and review mapping accuracy">
        <Button icon={<CheckCircleOutlined />} type="primary" size="large"
          onClick={() => setSelectedMenu('validator')} style={{ background: "#faad14", borderColor: "#faad14", color: "#fff" }}>
          Validate Mappings
        </Button>
      </Tooltip>
      <Tooltip title="Access historical knowledgebase">
        <Button icon={<DatabaseOutlined />} type="primary" size="large"
          onClick={() => setSelectedMenu('knowledge')} style={{ background: "#2b8ac6", borderColor: "#2b8ac6" }}>
          Knowledgebase
        </Button>
      </Tooltip>
    </Space>

    <Divider />
    <Row gutter={24}>
      <Col xs={24} md={16}>
        <Card title="Recent Activity" style={{ borderRadius: 12, minHeight: 260 }}>
          {activityLog.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 40 }}>
              <img src="/no_activity_illustration.png" alt="no activity" style={{ width: 120, opacity: 0.7 }} />
              <Title level={4}>No recent activity</Title>
              <Text type="secondary">Start by training a model or predicting mappings!</Text>
            </div>
          ) : (
            <List
              itemLayout="horizontal"
              dataSource={activityLog.slice(0, 8)}
              renderItem={item => (
                <List.Item>
                  <List.Item.Meta
                    title={<b>{item.msg}</b>}
                    description={item.time}
                  />
                </List.Item>
              )}
            />
          )}
        </Card>
      </Col>
      <Col xs={24} md={8}>
        <Card title={<Title level={5}><InfoCircleOutlined /> Tips & Features</Title>} style={{ borderRadius: 12 }}>
          <List
            dataSource={tipList}
            renderItem={tip => (
              <List.Item>
                <Text type="secondary">{tip}</Text>
              </List.Item>
            )}
          />
          <Divider />
          <Text strong>Feature Stats</Text>
          <List
            dataSource={featureStats}
            renderItem={stat => (
              <List.Item>
                <Badge status={stat.color} text={stat.label} />
                <Text style={{ marginLeft: 10 }}>{stat.value} {stat.icon}</Text>
              </List.Item>
            )}
          />
        </Card>
      </Col>
    </Row>
    <Divider />
  </div>
);

export default Dashboard;
