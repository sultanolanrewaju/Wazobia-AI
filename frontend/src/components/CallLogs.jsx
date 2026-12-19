import React, { useState, useEffect } from 'react';
import { getCallLogs } from '../services/api';
import './CallLogs.css';

const CALL_TYPE_LABELS = {
  onboarding: 'Onboarding',
  weekly_briefing: 'Weather Briefing',
  emergency_alert: 'Weather Alert',
  on_demand: 'Inbound Question'
};

const CallLogs = () => {
  const [callLogs, setCallLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchCallLogs();
  }, []);

  const fetchCallLogs = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getCallLogs();

      const formattedLogs = data.map((log) => ({
        id: log._id,
        farmerName: log.farmerId?.name || 'Unknown Farmer',
        direction: log.direction,
        rawType: log.type,
        callType: CALL_TYPE_LABELS[log.type] || log.type,
        timestamp: log.createdAt,
        advisorySummary: log.questionText
          ? `Q: ${log.questionText} — A: ${log.adviceEn}`
          : log.adviceEn
      }));

      setCallLogs(formattedLogs);
      setLoading(false);
    } catch (err) {
      setError('Failed to load call logs');
      setLoading(false);
    }
  };

  const filteredLogs = callLogs.filter((log) => {
    if (filter === 'all') return true;
    if (filter === 'weather') {
      return log.rawType === 'weekly_briefing' || log.rawType === 'emergency_alert';
    }
    if (filter === 'inbound') {
      return log.direction === 'FARMER_TO_AI' || log.rawType === 'on_demand';
    }
    return log.rawType === filter;
  });

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  if (loading) {
    return <div className="loading">Loading call logs...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="call-logs-container">
      <div className="logs-header">
        <h2>Call Logs & Advisory History</h2>
        <p>History of all AI interactions with farmers through autonomous and on-demand calls</p>

        <div className="filters">
          <button
            className={filter === 'all' ? 'filter-button active' : 'filter-button'}
            onClick={() => setFilter('all')}
          >
            All Calls
          </button>
          <button
            className={filter === 'onboarding' ? 'filter-button active' : 'filter-button'}
            onClick={() => setFilter('onboarding')}
          >
            Onboarding
          </button>
          <button
            className={filter === 'weather' ? 'filter-button active' : 'filter-button'}
            onClick={() => setFilter('weather')}
          >
            Weather Alerts
          </button>
          <button
            className={filter === 'inbound' ? 'filter-button active' : 'filter-button'}
            onClick={() => setFilter('inbound')}
          >
            Inbound Questions
          </button>
        </div>
      </div>

      <div className="logs-table-wrapper">
        <table className="logs-table">
          <thead>
            <tr>
              <th>Farmer Name</th>
              <th>Call Type</th>
              <th>Timestamp</th>
              <th>Advisory Summary</th>
            </tr>
          </thead>
          <tbody>
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan="4" className="no-data">
                  No call logs found
                </td>
              </tr>
            ) : (
              filteredLogs.map((log) => (
                <tr key={log.id}>
                  <td>{log.farmerName}</td>
                  <td>
                    <span className={`call-type ${log.callType.toLowerCase().replace(/\s+/g, '-')}`}>
                      {log.callType}
                    </span>
                  </td>
                  <td>{formatTimestamp(log.timestamp)}</td>
                  <td>{log.advisorySummary}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="logs-footer">
        <p>Showing {filteredLogs.length} of {callLogs.length} call logs</p>
      </div>
    </div>
  );
};

export default CallLogs;
