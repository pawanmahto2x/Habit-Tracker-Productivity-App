const express = require('express');
const DiaryEntry = require('../models/DiaryEntry');
const protect = require('../middleware/authMiddleware');
const router = express.Router();

router.use(protect);

router.get('/', async (req, res) => {
  try {
    const entries = await DiaryEntry.find({ user: req.userId }).sort({ date: -1 }).limit(30);
    res.json(entries);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

router.get('/:date', async (req, res) => {
  try {
    const entry = await DiaryEntry.findOne({ user: req.userId, date: req.params.date });
    res.json(entry || null);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

router.post('/', async (req, res) => {
  try {
    const { date, content, mood } = req.body;
    let entry = await DiaryEntry.findOne({ user: req.userId, date });
    if (entry) {
      entry.content = content;
      entry.mood = mood || entry.mood;
      await entry.save();
    } else {
      entry = await DiaryEntry.create({ user: req.userId, date, content, mood });
    }
    res.status(201).json(entry);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

router.delete('/:date', async (req, res) => {
  try {
    await DiaryEntry.findOneAndDelete({ user: req.userId, date: req.params.date });
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

module.exports = router;