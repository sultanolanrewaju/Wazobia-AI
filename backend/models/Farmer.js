import mongoose from 'mongoose';

const farmerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { 
    type: String, 
    default: () => '+23480' + Math.floor(10000000 + Math.random() * 90000000) 
  },
  language: { 
    type: String, 
    enum: ['Yoruba', 'Hausa', 'English'], 
    default: 'Yoruba' 
  },
  lga: { type: String, required: true }, // "Ilorin East", "Offa", "Lafiagi"
  coordinates: {
    lat: { type: Number, required: true },
    lon: { type: Number, required: true }
  },
  crops: [{ type: String }], // e.g. ["Maize", "Cassava"]
  lastWeatherSummary: { type: String, default: 'Pending check' },
  lastAlertStatus: { type: String, default: 'Registered' },
  createdAt: { type: Date, default: Date.now }
});

// Method to update crops
farmerSchema.methods.updateCrops = function(cropsArray) {
  this.crops = cropsArray;
  return this.save();
};

export default mongoose.model('Farmer', farmerSchema);