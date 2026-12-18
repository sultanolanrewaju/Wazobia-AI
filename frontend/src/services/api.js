// API service for communicating with the backend

const API_BASE_URL = 'http://localhost:5000/api';

// Farmers API
export const getFarmers = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/farmers`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching farmers:', error);
    throw error;
  }
};

export const createFarmer = async (farmerData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/farmers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(farmerData),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error creating farmer:', error);
    throw error;
  }
};

// Calls API
export const initiateOutboundCall = async (farmerId, callType) => {
  try {
    const response = await fetch(`${API_BASE_URL}/calls/outbound`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ farmerId, type: callType }),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error initiating outbound call:', error);
    throw error;
  }
};

export const processInboundCall = async (farmerId, questionText) => {
  try {
    const response = await fetch(`${API_BASE_URL}/calls/inbound`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ farmerId, questionText }),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error processing inbound call:', error);
    throw error;
  }
};

// Weather API
export const getWeatherForLGA = async (lga) => {
  try {
    const response = await fetch(`${API_BASE_URL}/weather/${encodeURIComponent(lga)}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching weather data:', error);
    throw error;
  }
};

export default {
  getFarmers,
  createFarmer,
  initiateOutboundCall,
  processInboundCall,
  getWeatherForLGA,
};