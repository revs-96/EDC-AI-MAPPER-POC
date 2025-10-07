import React from 'react';
import {
  Card, Row, Col, Statistic, Divider, Typography, Button, Space, Badge, List
} from 'antd';
import { ExportOutlined, DatabaseOutlined } from '@ant-design/icons';
import { jsPDF } from 'jspdf';

const { Title, Text } = Typography;

const featureTips = [
  "All training histories are logged for each sponsor.",
  "Use the stats below to compare model versions.",
  "Export and monitor mappings for compliance tracking."
];

const KnowledgeHeader = ({ exportPdfReport, setActivityLog }) => (
  <div style={{ display: 'flex', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
    <div>
      <Title level={2} style={{ margin: 0, color: '#4a4a8c' }}>
        <DatabaseOutlined /> Trained Knowledgebase Repository
      </Title>
      <Text type="secondary">Explore and monitor trained models, mappings, and end-to-end metrics</Text>
    </div>
    <Space>
      <Button icon={<ExportOutlined />} onClick={exportPdfReport} type="primary" >
        Export PDF Report
      </Button>
      <Button onClick={() => { setActivityLog([]); }}>Clear Activity</Button>
    </Space>
  </div>
);

const Knowledgebase = ({ knowledgeStats, exportUpdatedXml, setActivityLog }) => {
  // Function to generate a PDF report of knowledge stats
  const exportPdfReport = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Trained Knowledgebase Repository Report", 105, 20, null, null, "center");

    doc.setFontSize(12);
    doc.text(`Trained Models: ${knowledgeStats.models ?? 0}`, 20, 40);
    doc.text(`Total Mappings: ${knowledgeStats.mappings ?? 0}`, 20, 50);
    doc.text(`Last Updated: ${knowledgeStats.last_updated ? new Date(knowledgeStats.last_updated).toLocaleString() : '--'}`, 20, 60);
    doc.text(`Total Validated Mappings: ${knowledgeStats.valid_mappings ?? 0}`, 20, 70);
    doc.text(`Average Accuracy: ${knowledgeStats.accuracy ? `${knowledgeStats.accuracy}%` : '--'}`, 20, 80);

    doc.text("\nFeature Tips:", 20, 100);
    featureTips.forEach((tip, idx) => {
      doc.text(`• ${tip}`, 25, 110 + idx * 10);
    });

    // Save the PDF
    doc.save("Knowledgebase_Report.pdf");
  };

  return (
    <div>
      <KnowledgeHeader exportPdfReport={exportPdfReport} setActivityLog={setActivityLog} />
      <Divider />
      <Row gutter={16} style={{ marginBottom: 18 }}>
        <Col xs={24} md={6}>
          <Card className="analytics-card">
            <Statistic title="Trained Models" value={knowledgeStats.models ?? 0} />
          </Card>
        </Col>
        <Col xs={24} md={6}>
          <Card className="analytics-card">
            <Statistic title="Total Mappings" value={knowledgeStats.mappings ?? 0} />
          </Card>
        </Col>
        <Col xs={24} md={6}>
          <Card className="analytics-card">
            <Statistic title="Last Updated"
              value={
                knowledgeStats.last_updated
                  ? new Date(knowledgeStats.last_updated).toLocaleString()
                  : "--"
              }
            />
          </Card>
        </Col>
        <Col xs={24} md={6}>
          <Card className="analytics-card">
            <Statistic
              title="Total Validated Mappings"
              value={knowledgeStats.valid_mappings ?? 0}
            />
          </Card>
        </Col>
      </Row>

      <Card style={{ borderRadius: 12, marginBottom: 18, backgroundColor: '#f0f4ff' }}>
        <div style={{ minHeight: 140, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9aa6b2' }}>
          {knowledgeStats.models === 0 ? (
            <div style={{ textAlign: 'center' }}>
              <img src="/mnt/data/WhatsApp Image 2025-09-24 at 00.23.53_cb6ba844.jpg" alt="no models"
                style={{ width: 120, opacity: 0.9 }} />
              <Title level={4}>No Trained Models</Title>
              <Text type="secondary">Train your first model using the Model Trainer to see knowledgebase entries here.</Text>
            </div>
          ) : (
            <div style={{ color: '#4a4a8c' }}>
              <List
                dataSource={featureTips}
                renderItem={tip => (
                  <List.Item>
                    <Text type="secondary">{tip}</Text>
                  </List.Item>
                )}
              />
            </div>
          )}
        </div>
      </Card>

      <Row gutter={16}>
        <Col xs={24} md={12}>
          <Card title="Model Versions" style={{ borderRadius: 12, backgroundColor: '#e8eaff' }}>
            <Text type="secondary">No versions yet.</Text>
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="Usage & Performance" style={{ borderRadius: 12, backgroundColor: '#e8eaff' }}>
            <Text type="secondary">Analytics will appear here once models are trained and used.</Text>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Knowledgebase;
