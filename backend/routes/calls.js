import express from 'express';
const router = express.Router();
import Farmer from '../models/Farmer.js';
import CallLog from '../models/CallLog.js';
import { fetchWeatherData } from '../services/weatherService.js';
import { generateAdvice } from '../services/aiAdvisor.js';
import { generateSpeechWithFallbacks } from '../services/speechService.js';

// Outbound call - AI calls farmer (autonomous flow)
router.post('/outbound', async (req, res) => {
  try {
    const { farmerId, type } = req.body;
    
    // Find the farmer
    const farmer = await Farmer.findById(farmerId);
    if (!farmer) {
      return res.status(404).json({ error: 'Farmer not found' });
    }
    
    // Fetch weather data for farmer's location
    const weatherData = await fetchWeatherData(farmer.coordinates.lat, farmer.coordinates.lon);
    
    // Generate crop-specific spoken script using LLM
    const advice = await generateAdvice(
      weatherData, 
      farmer.crops, 
      type, 
      farmer.language,
      null, // no question text for outbound calls
      farmer.name,
      farmer.lga
    );
    
    // Generate speech with fallbacks (YarnGPT -> Browser API -> Transcript)
    const speechResult = await generateSpeechWithFallbacks(advice, farmer.language);
    
    // Create call log
    const callLog = new CallLog({
      farmerId: farmer._id,
      direction: 'AI_TO_FARMER',
      type: type,
      adviceEn: advice.english,
      transcriptLocal: advice.local,
      audioUrl: speechResult.englishAudio // Store the audio URL if available
    });
    
    await callLog.save();
    
    // Update farmer's last weather summary and alert status
    farmer.lastWeatherSummary = `Updated: ${new Date().toLocaleDateString()}`;
    farmer.lastAlertStatus = type;
    await farmer.save();
    
    res.json({
      message: 'Outbound call initiated',
      callLog,
      weatherData,
      advice,
      speech: speechResult
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Inbound call - Farmer calls AI
router.post('/inbound', async (req, res) => {
  try {
    const { farmerId, questionText } = req.body;
    
    // Find the farmer
    const farmer = await Farmer.findById(farmerId);
    if (!farmer) {
      return res.status(404).json({ error: 'Farmer not found' });
    }
    
    // Fetch weather data for farmer's location
    const weatherData = await fetchWeatherData(farmer.coordinates.lat, farmer.coordinates.lon);
    
    // Generate advice based on question, weather and crops
    const advice = await generateAdvice(
      weatherData, 
      farmer.crops, 
      'on_demand', 
      farmer.language, 
      questionText
    );
    
    // Generate speech with fallbacks (YarnGPT -> Browser API -> Transcript)
    const speechResult = await generateSpeechWithFallbacks(advice, farmer.language);
    
    // Create call log
    const callLog = new CallLog({
      farmerId: farmer._id,
      direction: 'FARMER_TO_AI',
      type: 'on_demand',
      questionText,
      adviceEn: advice.english,
      transcriptLocal: advice.local,
      audioUrl: speechResult.englishAudio // Store the audio URL if available
    });
    
    await callLog.save();
    
    res.json({
      message: 'Inbound call processed',
      callLog,
      weatherData,
      advice,
      speech: speechResult
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;