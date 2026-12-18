import mongoose from 'mongoose';

const callLogSchema = new mongoose.Schema({
  farmerId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Farmer', 
    required: true 
  },
  direction: { 
    type: String, 
    enum: ['AI_TO_FARMER', 'FARMER_TO_AI'], 
    required: true 
  },
  type: { 
    type: String, 
    enum: ['onboarding', 'weekly_briefing', 'emergency_alert', 'on_demand'], 
    required: true 
  },
  questionText: { type: String },
  adviceEn: { type: String, required: true },
  transcriptLocal: { type: String, required: true },
  audioUrl: { type: String },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('CallLog', callLogSchema);