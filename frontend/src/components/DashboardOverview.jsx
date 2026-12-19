import React, { useState, useEffect } from 'react';
import { getFarmers, getCallLogs } from '../services/api';
import './DashboardOverview.css';

const CROP_COLORS = ['#3498db', '#2ecc71', '#e74c3c', '#f59e0b', '#8b5cf6', '#14b8a6'];

const DashboardOverview = () => {
  const [kpiData, setKpiData] = useState({
    totalFarmers: 0,
    activeCrops: 0,
    callsMade: 0
  });
  const [quarterlyCounts, setQuarterlyCounts] = useState([
    { label: 'Q1', count: 0, percent: 0 },
    { label: 'Q2', count: 0, percent: 0 },
    { label: 'Q3', count: 0, percent: 0 },
    { label: 'Q4', count: 0, percent: 0 }
  ]);
  const [cropDistribution, setCropDistribution] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [farmers, callLogs] = await Promise.all([
        getFarmers(),
        getCallLogs()
      ]);

      const totalFarmers = farmers.length;
      const cropCounts = {};
      let totalCropEntries = 0;

      farmers.forEach((farmer) => {
        (farmer.crops || []).forEach((crop) => {
          const normalized = crop.trim();
          if (!normalized) return;
          cropCounts[normalized] = (cropCounts[normalized] || 0) + 1;
          totalCropEntries += 1;
        });
      });

      const distribution = Object.entries(cropCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([name, count], idx) => ({
          name,
          count,
          percent: totalCropEntries > 0 ? Math.round((count / totalCropEntries) * 100) : 0,
          color: CROP_COLORS[idx % CROP_COLORS.length]
        }));

      const qCounts = [0, 0, 0, 0];
      farmers.forEach((farmer) => {
        const d = farmer.createdAt ? new Date(farmer.createdAt) : null;
        if (d && !Number.isNaN(d.getTime())) {
          const q = Math.floor(d.getMonth() / 3);
          qCounts[q] += 1;
        }
      });
      const maxQ = Math.max(...qCounts, 1);

      setKpiData({
        totalFarmers,
        activeCrops: Object.keys(cropCounts).length,
        callsMade: callLogs.length
      });
      setCropDistribution(distribution);
      setQuarterlyCounts(
        qCounts.map((count, i) => ({
          label: `Q${i + 1}`,
          count,
          percent: Math.round((count / maxQ) * 100)
        }))
      );

      setLoading(false);
    } catch (err) {
      setError('Failed to load dashboard data');
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard data...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="dashboard-overview">
      <div className="dashboard-header">
        <h1>Agricultural Insights Dashboard</h1>
        <p>High-level overview of farming activities and AI advisory impact</p>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-value">{kpiData.totalFarmers}</div>
          <div className="kpi-label">Total Registered Farmers</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-value">{kpiData.activeCrops}</div>
          <div className="kpi-label">Active Crops Tracked</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-value">{kpiData.callsMade}</div>
          <div className="kpi-label">AI Calls Logged</div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="charts-section">
        <div className="chart-container">
          <h3>Quarterly Farmer Registrations</h3>
          <div className="chart-placeholder">
            <p>Registered farmers by quarter</p>
            <div className="chart-demo">
              {quarterlyCounts.map((q) => (
                <div
                  key={q.label}
                  className="chart-bar"
                  style={{ height: `${Math.max(q.percent, 8)}%` }}
                  title={`${q.count} farmers`}
                >
                  {q.label} ({q.count})
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="chart-container">
          <h3>Crop Distribution</h3>
          <div className="chart-placeholder">
            <p>Share of crops reported by registered farmers</p>
            {cropDistribution.length === 0 ? (
              <p>No crops recorded yet.</p>
            ) : (
              <div className="pie-chart-demo">
                {cropDistribution.map((crop) => (
                  <div
                    key={crop.name}
                    className="pie-segment"
                    style={{ backgroundColor: crop.color }}
                  >
                    {crop.name} {crop.percent}%
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;
