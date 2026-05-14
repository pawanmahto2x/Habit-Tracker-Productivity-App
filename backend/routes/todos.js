const express = require('express');
const Todo = require('../models/Todo');
const protect = require('../middleware/authMiddleware');
const router = express.Router();

router.use(protect);

router.get('/streak', async (req, res) => {
  try {
    const completedTodos = await Todo.find({ user: req.userId, completed: true }, 'date');
    const dateSet = new Set(completedTodos.map(t => t.date));

    const todayStr = new Date().toISOString().split('T')[0];
    let streak = 0;
    let checkDay = new Date();

    if (!dateSet.has(todayStr)) {
      checkDay.setDate(checkDay.getDate() - 1);
    }

    while (true) {
      const dateStr = checkDay.toISOString().split('T')[0];
      if (dateSet.has(dateStr)) {
        streak++;
        checkDay.setDate(checkDay.getDate() - 1);
      } else {
        break;
      }
    }

    res.json({ streak });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/history', async (req, res) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const startDate = thirtyDaysAgo.toISOString().split('T')[0];

    const todos = await Todo.find({ user: req.userId, date: { $gte: startDate } });

    const byDate = {};
    todos.forEach(t => {
      if (!byDate[t.date]) byDate[t.date] = { total: 0, completed: 0 };
      byDate[t.date].total++;
      if (t.completed) byDate[t.date].completed++;
    });

    res.json(byDate);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/', async (req, res) => {
  try {
    const date = req.query.date || new Date().toISOString().split('T')[0];
    const todos = await Todo.find({ user: req.userId, date }).sort({ createdAt: -1 });
    res.json(todos);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { text, priority, date } = req.body;
    const todo = await Todo.create({ user: req.userId, text, priority: priority || 'medium', date });
    res.status(201).json(todo);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const todo = await Todo.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { completed: req.body.completed },
      { new: true }
    );
    res.json(todo);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await Todo.findOneAndDelete({ _id: req.params.id, user: req.userId });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;