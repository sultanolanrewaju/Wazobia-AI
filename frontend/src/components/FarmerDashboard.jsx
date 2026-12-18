import React, { useState, useEffect } from 'react';
import './FarmerDashboard.css';

const FarmerDashboard = ({ setSelectedFarmer, setActiveView }) => {
  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch real farmer data from backend
  useEffect(() => {
    const fetchFarmers = async () => {
      try {
        const response = await fetch('/api/farmers');
        if (response.ok) {
          const farmersData = await response.json();
          setFarmers(farmersData);
        } else {
          console.error('Failed to fetch farmers data');
        }
      } catch (error) {
        console.error('Error fetching farmers:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFarmers();
    
    // Poll for updates every 30 seconds
    const interval = setInterval(fetchFarmers, 30000);
    return () => clearInterval(interval);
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