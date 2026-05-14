
const mongoose = require('mongoose');

const todoSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true },
  completed: { type: Boolean, default: false },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  date: { type: String, required: true }
}, { timestamps: true });

module.exports =mongoose.models.Todo || mongoose.model('Todo', todoSchema);