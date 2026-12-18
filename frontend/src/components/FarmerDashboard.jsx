import React, { useState, useEffect } from 'react';
import './FarmerDashboard.css';

const FarmerDashboard = ({ setSelectedFarmer, setActiveView }) => {
  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Mock farmer data
  useEffect(() => {
    // Simulate fetching data
    setTimeout(() => {
      const mockFarmers = [
        {
          id: 1,
          name: "Baba Musa",
          phone: "+2348012345678",
          language: "Yoruba",
          lga: "Ilorin East",
          crops: ["Maize", "Cassava"],
          lastWeatherSummary: "Updated: 2026-12-15",
          lastAlertStatus: "weekly_briefing",
          createdAt: "2026-12-10T08:30:00Z"
        },
        {
          id: 2,
          name: "Haji Umar",
          phone: "+2348023456789",
          language: "Hausa",
          lga: "Offa",
          crops: ["Rice", "Tomatoes"],
          lastWeatherSummary: "Updated: 2026-12-16",
          lastAlertStatus: "emergency_alert",
          createdAt: "2026-12-12T14:45:00Z"
        },
        {
          id: 3,
          name: "Chief Adaora",
          phone: "+2348034567890",
          language: "Nupe",
          lga: "Lafiagi",
          crops: ["Yam", "Beans"],
          lastWeatherSummary: "Pending check",
          lastAlertStatus: "Registered",
          createdAt: "2026-12-15T09:15:00Z"
        }
      ];
      setFarmers(mockFarmers);
      setLoading(false);
    }, 1000);
  }, []);

  const handleCallFarmer = (farmer) => {
    setSelectedFarmer(farmer);
    setActiveView('simulate-alert');
  };

  if (loading) {
    return (
      <div className="farmer-dashboard">
        <div className="dashboard-header">
          <h2>Live Farmer Records Dashboard</h2>
        </div>
        <div className="loading">Loading farmer data...</div>
      </div>
    );
  }

  // Calculate KPIs
  const totalFarmers = farmers.length;
  const activeLanguages = [...new Set(farmers.map(f => f.language))].length;
  const totalCalls = farmers.reduce((sum, f) => 
    f.lastAlertStatus !== 'Registered' ? sum + 1 : sum, 0);

  return (
    <div className="farmer-dashboard">
      <div className="dashboard-header">
        <h2>Live Farmer Records Dashboard</h2>
      </div>
      
      {/* KPI Cards */}
      <div className="kpi-cards">
        <div className="kpi-card">
          <div className="kpi-value">{totalFarmers}</div>
          <div className="kpi-label">Total Farmers</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-value">{activeLanguages}</div>
          <div className="kpi-label">Active Languages</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-value">{totalCalls}</div>
          <div className="kpi-label">Calls / Alerts Logged</div>
        </div>
      </div>
      
      {/* Farmers Table */}
      <div className="farmers-table-container">
        <table className="farmers-table">
          <thead>
            <tr>
              <th>Farmer Name</th>
              <th>Farm Location</th>
              <th>Crop Type</th>
              <th>Language</th>
              <th>Last Weather Check</th>
              <th>Alert Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {farmers.map((farmer) => (
              <tr key={farmer._id || farmer.id}>
                <td>{farmer.name}</td>
                <td>{farmer.lga}</td>
                <td>{farmer.crops?.join(', ') || 'Not specified'}</td>
                <td>{farmer.language}</td>
                <td>{farmer.lastWeatherSummary}</td>
                <td>
                  <span className={`status-badge ${farmer.lastAlertStatus}`}>
                    {farmer.lastAlertStatus.replace('_', ' ')}
                  </span>
                </td>
                <td>
                  <button 
                    className="call-button"
                    onClick={() => handleCallFarmer(farmer)}
                  >
                    Call Farmer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default FarmerDashboard;