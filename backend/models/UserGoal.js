const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  interest: { type: String, required: true },
  habits: [{ text: String, frequency: String, category: String }],
  active: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('UserGoal', goalSchema);