import express from 'express';
const router = express.Router();
import Farmer from '../models/Farmer.js';

const LGA_COORDINATES = {
  'Ilorin East': { lat: 8.5000, lon: 4.5500 },
  'Offa': { lat: 8.1491, lon: 4.7207 },
  'Lafiagi': { lat: 8.8530, lon: 5.4167 }
};

// Get all farmers
router.get('/', async (req, res) => {
  try {
    const farmers = await Farmer.find().sort({ createdAt: -1 });
    res.json(farmers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create a new farmer
router.post('/', async (req, res) => {
  try {
    const payload = { ...req.body };
    if (!payload.coordinates && payload.lga && LGA_COORDINATES[payload.lga]) {
      payload.coordinates = LGA_COORDINATES[payload.lga];
    }
    const farmer = new Farmer(payload);
    const savedFarmer = await farmer.save();
    res.status(201).json(savedFarmer);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Update a farmer
router.put('/:id', async (req, res) => {
  try {
    const payload = { ...req.body };
    if (!payload.coordinates && payload.lga && LGA_COORDINATES[payload.lga]) {
      payload.coordinates = LGA_COORDINATES[payload.lga];
    }
    const farmer = await Farmer.findByIdAndUpdate(
      req.params.id,
      payload,
      { new: true, runValidators: true }
    );
    if (!farmer) {
      return res.status(404).json({ error: 'Farmer not found' });
    }
    res.json(farmer);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;