const mongoose = require('mongoose');

const diarySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true },
  content: { type: String, required: true },
  mood: { type: String, enum: ['great','good','okay','bad','terrible'], default: 'okay' }
}, { timestamps: true });

module.exports = mongoose.model('DiaryEntry', diarySchema);