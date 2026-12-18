import React from 'react';
import AIBrainPanel from './AIBrainPanel';
import FarmerDashboard from './FarmerDashboard';
import './DashboardPage.css';

const DashboardPage = ({ setSelectedFarmer, setActiveView }) => {
  return (
    <div className="dashboard-page">
      {/* Demo Buttons */}
      <div className="demo-buttons">
        <button onClick={() => setActiveView('signup')} className="btn-primary">
          New Farmer Signup
        </button>
        <button onClick={() => setActiveView('ask-ai')} className="btn-secondary">
          Farmer Asks AI
        </button>
        <button onClick={() => setActiveView('simulate-alert')} className="btn-warning">
          Simulate Storm Alert
        </button>
      </div>

      <div className="split-layout">
        {/* AI Brain Panel */}
        <div className="brain-panel-column">
          <AIBrainPanel 
            activeView="dashboard"
            selectedFarmer={null}
          />
        </div>
      </div>
      
      {/* Farmer Dashboard */}
      <div className="dashboard-section">
        <FarmerDashboard 
          setSelectedFarmer={setSelectedFarmer}
          setActiveView={setActiveView}
        />
      </div>
    </div>
  );
};

export default DashboardPage;