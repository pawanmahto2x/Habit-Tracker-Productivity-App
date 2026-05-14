const express = require('express');
const HealthLog = require('../models/HealthLog');
const protect = require('../middleware/authMiddleware');
const router = express.Router();

router.use(protect);

router.get('/today', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    let log = await HealthLog.findOne({ user: req.userId, date: today });
    if (!log) log = await HealthLog.create({ user: req.userId, date: today });
    res.json(log);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

router.get('/week', async (req, res) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const startDate = sevenDaysAgo.toISOString().split('T')[0];
    const logs = await HealthLog.find({ user: req.userId, date: { $gte: startDate } }).sort({ date: 1 });
    res.json(logs);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

router.put('/today', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const log = await HealthLog.findOneAndUpdate(
      { user: req.userId, date: today },
      { $set: req.body },
      { new: true, upsert: true }
    );
    res.json(log);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

router.post('/exercise', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const log = await HealthLog.findOneAndUpdate(
      { user: req.userId, date: today },
      { $push: { exercises: req.body } },
      { new: true, upsert: true }
    );
    res.json(log);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

router.delete('/exercise/:index', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const log = await HealthLog.findOne({ user: req.userId, date: today });
    if (!log) return res.status(404).json({ message: 'Not found' });
    log.exercises.splice(parseInt(req.params.index), 1);
    await log.save();
    res.json(log);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

module.exports = router;