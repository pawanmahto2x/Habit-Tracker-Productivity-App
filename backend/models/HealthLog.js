const mongoose = require('mongoose');

const healthSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true },
  steps: { type: Number, default: 0 },
  stepGoal: { type: Number, default: 10000 },
  exercises: [{
    name: String,
    duration: Number,
    unit: { type: String, default: 'mins' }
  }],
  diet: {
    breakfast: { type: String, default: '' },
    lunch: { type: String, default: '' },
    dinner: { type: String, default: '' },
    water: { type: Number, default: 0 }
  },
  calories: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('HealthLog', healthSchema);