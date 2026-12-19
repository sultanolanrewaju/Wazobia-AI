// API service for communicating with the backend

const API_BASE_URL = import.meta.env.VITE_API_URL || ' https://wazobia-ai-07fe.onrender.com/api';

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

export const updateFarmer = async (farmerId, updateData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/farmers/${farmerId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updateData),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error updating farmer:', error);
    throw error;
  }
};

// Calls API
export const getCallLogs = async (params = {}) => {
  try {
    const query = new URLSearchParams(params).toString();
    const url = query ? `${API_BASE_URL}/calls?${query}` : `${API_BASE_URL}/calls`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching call logs:', error);
    throw error;
  }
};

export const getVoices = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/calls/voices`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching voices:', error);
    throw error;
  }
};

export const initiateOutboundCall = async (farmerId, callType, voice = undefined) => {
  try {
    const body = { farmerId, type: callType };
    if (voice) body.voice = voice;

    const response = await fetch(`${API_BASE_URL}/calls/outbound`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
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

export const processInboundCall = async (farmerId, questionText, voice = undefined) => {
  try {
    const body = { farmerId, questionText };
    if (voice) body.voice = voice;

    const response = await fetch(`${API_BASE_URL}/calls/inbound`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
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
  updateFarmer,
  getCallLogs,
  getVoices,
  initiateOutboundCall,
  processInboundCall,
  getWeatherForLGA,
};