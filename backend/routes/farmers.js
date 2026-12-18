import express from 'express';
const router = express.Router();
import Farmer from '../models/Farmer.js';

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
    const farmer = new Farmer(req.body);
    const savedFarmer = await farmer.save();
    res.status(201).json(savedFarmer);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;