import React, { useState, useEffect } from 'react';
import { getFarmers } from '../services/api';
import './FarmersTable.css';

const FarmersTable = () => {
  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchFarmers();
  }, []);

  const fetchFarmers = async () => {
    try {
      setLoading(true);
      const farmersData = await getFarmers();
      setFarmers(farmersData);
      setLoading(false);
    } catch (err) {
      setError('Failed to load farmers data');
      setLoading(false);
    }
  };

  const filteredFarmers = farmers.filter(farmer =>
    farmer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    farmer.lga.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (farmer.crops && farmer.crops.some(crop => crop.toLowerCase().includes(searchTerm.toLowerCase()))) ||
    farmer.language.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <div className="loading">Loading farmers data...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="farmers-table-container">
      <div className="table-header">
        <h2>Registered Farmers</h2>
        <p>List of all farmers registered through the USSD system</p>
        
        <div className="search-box">
          <input
            type="text"
            placeholder="Search farmers by name, location, crops, or language..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      </div>
      
      <div className="table-wrapper">
        <table className="farmers-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Farm Location</th>
              <th>Crops</th>
              <th>Language</th>
            </tr>
          </thead>
          <tbody>
            {filteredFarmers.length === 0 ? (
              <tr>
                <td colSpan="4" className="no-data">
                  No farmers found
                </td>
              </tr>
            ) : (
              filteredFarmers.map((farmer) => (
                <tr key={farmer._id}>
                  <td>{farmer.name}</td>
                  <td>{farmer.lga}</td>
                  <td>
                    {farmer.crops && farmer.crops.length > 0 
                      ? farmer.crops.join(', ') 
                      : 'Not specified'}
                  </td>
                  <td>{farmer.language}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      
      <div className="table-footer">
        <p>Showing {filteredFarmers.length} of {farmers.length} farmers</p>
      </div>
    </div>
  );
};

export default FarmersTable;