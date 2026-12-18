import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

// Import models
import Farmer from './models/Farmer.js';

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/wazobia-ai')
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Demo farmers data
const demoFarmers = [
  {
    name: "Baba Musa",
    phone: "+2348012345678",
    language: "Yoruba",
    lga: "Ilorin East",
    coordinates: {
      lat: 8.5000,
      lon: 4.5500
    },
    crops: ["Maize", "Cassava"],
    lastWeatherSummary: "Updated: 2026-12-15",
    lastAlertStatus: "weekly_briefing"
  },
  {
    name: "Haji Umar",
    phone: "+2348023456789",
    language: "Hausa",
    lga: "Offa",
    coordinates: {
      lat: 8.1491,
      lon: 4.7207
    },
    crops: ["Rice", "Tomatoes"],
    lastWeatherSummary: "Updated: 2026-12-16",
    lastAlertStatus: "emergency_alert"
  }
];

// Seed the database
const seedFarmers = async () => {
  try {
    // Clear existing farmers
    await Farmer.deleteMany({});
    console.log('Cleared existing farmers');
    
    // Insert demo farmers
    const insertedFarmers = await Farmer.insertMany(demoFarmers);
    console.log(`Inserted ${insertedFarmers.length} demo farmers`);
    
    console.log('Database seeding completed!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run the seed function
seedFarmers();