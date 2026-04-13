import { Typography, Spin, Alert } from 'antd';
import LabelComponent from './LabelComponent';
import TableComponent from './TableComponent';
import FormComponent from './FormComponent';
import GraphComponent from './GraphComponent';
import LiveTableComponent from './LiveTableComponent';

const { Paragraph } = Typography;

// Component map for dynamic rendering based on element type
const COMPONENT_MAP = {
  Label: ({ element }) => (
    <LabelComponent
      key={element.element}
      text={element.text}
      type={element.labelType}
      level={element.level}
    />
  ),
  Table: ({ element, apiEndpoints }) => (
    <TableComponent
      key={element.element}
      table={element.element}
      title={element.title}
      bm={element.bm}
      columns={element.columnMetadata || []}
      parameters={apiEndpoints?.parameters}
      endpointPaths={apiEndpoints?.endpointPaths}
      apiBaseUrl={apiEndpoints?.apiBaseUrl}
    />
  ),
  Form: ({ element, apiEndpoints }) => (
    <FormComponent
      key={element.element}
      form={element.element}
      title={element.title}
      bm={element.bm}
      parameters={apiEndpoints?.parameters}
      outputSchema={apiEndpoints?.outputSchema}
      endpointPaths={apiEndpoints?.endpointPaths}
      apiBaseUrl={apiEndpoints?.apiBaseUrl}
    />
  ),
  Graph: ({ element, apiEndpoints }) => (
    <GraphComponent
      key={element.element}
      graph={element.element}
      title={element.title}
      graphType={element.graphType}
      bm={element.bm}
      xAxis={element.independentMetadata}
      yAxes={element.dependentMetadata}
      seriesAliases={element.seriesAliases}
      xAxisLabel={element.xAxisLabel}
      yAxisLabel={element.yAxisLabel}
      legendPosition={element.legendPosition}
      parameters={apiEndpoints?.parameters}
      endpointPaths={apiEndpoints?.endpointPaths}
      apiBaseUrl={apiEndpoints?.apiBaseUrl}
    />
  ),
  LiveTable: ({ element }) => (
    <LiveTableComponent
      key={element.element}
      title={element.title}
      wsUrl={element.wsUrl}
      topicFilter={element.topicFilter}
    />
  ),
  // Add new element types here following the pattern:
  // TypeName: ({ element, apiEndpoints }) => <TypeComponent {...props} />
};

function renderElement(element, apiEndpoints) {
  const Component = COMPONENT_MAP[element.elementType];
  if (!Component) {
    console.warn(`Unknown element type: ${element.elementType}`);
    return null;
  }
  return <Component key={element.element} element={element} apiEndpoints={apiEndpoints} />;
}

export default function UIRenderer({ uiElements, apiEndpoints, loading, error }) {
  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 50 }}>
        <Spin size="large" />
        <Paragraph style={{ marginTop: 16 }}>Loading view...</Paragraph>
      </div>
    );
  }

  if (error) {
    return (
      <Alert
        title="Error loading view"
        description={error}
        type="error"
        showIcon
        style={{ margin: 24 }}
      />
    );
  }

  if (!uiElements) {
    return null;
  }

  const { elements = [] } = uiElements;

  if (elements.length === 0) {
    return null;
  }

  return (
    <div style={{
      background: 'white',
      padding: 24,
      borderRadius: 8,
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
    }}>
      {elements.map((element) => renderElement(element, apiEndpoints))}
    </div>
  );
}
