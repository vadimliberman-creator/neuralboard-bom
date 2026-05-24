import { useState } from 'react';
import Layout from './components/Layout';

import ResultsGrid from './components/Results/ResultsGrid';
import ComponentStatusSearch from './components/Status/ComponentStatusSearch';
import GeopoliticalStatus from './components/Status/GeopoliticalStatus';
import PDNAnalyzer from './components/Status/PDNAnalyzer';

import ComponentCompareTool from './components/Comparison/ComponentCompareTool';

import HomePage from './components/Home/HomePage';
import AnalyticsDashboard from './components/Analytics/AnalyticsDashboard';
import { API_BASE } from './config';

const ComponentComparison = () => <div className="h-full"><ComponentCompareTool /></div>;
const ComponentStatus = () => <div className="h-full"><ComponentStatusSearch /></div>;

function App() {
  const [activeTab, setActiveTab] = useState('infographics');
  // One-shot flag: when set true, PDNAnalyzer auto-triggers the bundled sample
  // PCN analysis on mount, then clears the flag via onAutoLoadConsumed.
  const [pdnAutoSample, setPdnAutoSample] = useState(false);

  const triggerPdnSample = () => {
    setPdnAutoSample(true);
    setActiveTab('pdn_analyze');
  };

  const triggerBomSample = async () => {
    // Create the demo BOM on the backend; AnalyticsDashboard will pick it up
    // on mount via its fetchBOMList → setActiveBomId flow.
    try {
      await fetch(`${API_BASE}/engineering/bom/demo`, { method: 'POST' });
    } catch (e) {
      console.error('Demo BOM creation failed:', e);
    }
    setActiveTab('ai-obs');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'infographics':
        return <HomePage onNavigate={setActiveTab} onTriggerPdnSample={triggerPdnSample} onTriggerBomSample={triggerBomSample} />;
      case 'ai-obs':
        return <AnalyticsDashboard />;
      case 'comparison':
        return <ComponentComparison />;
      case 'status':
        return <ComponentStatus />;
      case 'geopolitics':
        return <div className="h-full"><GeopoliticalStatus /></div>;
      case 'pdn_analyze':
        return (
          <PDNAnalyzer
            autoLoadSample={pdnAutoSample}
            onAutoLoadConsumed={() => setPdnAutoSample(false)}
          />
        );
      default:
        return <HomePage onNavigate={setActiveTab} onTriggerPdnSample={triggerPdnSample} onTriggerBomSample={triggerBomSample} />;
    }
  };

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      <div className="animate-fade-in h-full">
        {renderContent()}
      </div>
    </Layout>
  );
}

export default App;
