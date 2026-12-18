import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();

import farmerRoutes from './routes/farmers.js';
import callRoutes from './routes/calls.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
const connectDB = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      console.log('MONGODB_URI not found in .env, using in-memory storage');
      return;
    }
    
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.log('MongoDB connection failed:', error.message);
  }
};

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Wazobia AI Backend API' });
});

// API Routes
app.use('/api/farmers', farmerRoutes);
app.use('/api/calls', callRoutes);

// Weather route
app.get('/api/weather/:lga', async (req, res) => {
  const { lga } = req.params;
  
  // LGA coordinates mapping
  const lgaCoordinates = {
    'Ilorin East': { lat: 8.5000, lon: 4.5500 },
    'Offa': { lat: 8.1491, lon: 4.7207 },
    'Lafiagi': { lat: 8.8530, lon: 5.4167 }
  };
  
  const coordinates = lgaCoordinates[lga];
  if (!coordinates) {
    return res.status(404).json({ error: 'LGA not found' });
  }
  
  try {
    // Fetch weather data from service
    const { fetchWeatherData } = await import('./services/weatherService.js');
    const weatherData = await fetchWeatherData(coordinates.lat, coordinates.lon);
    res.json(weatherData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Initialize database connection
connectDB();

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});