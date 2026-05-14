const express = require('express');
const UserGoal = require('../models/UserGoal');
const protect = require('../middleware/authMiddleware');
const router = express.Router();

router.use(protect);

router.get('/', async (req, res) => {
  try {
    const goals = await UserGoal.find({ user: req.userId, active: true });
    res.json(goals);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

router.post('/generate', async (req, res) => {
  try {
    const { interest } = req.body;
    const habits = generateHabits(interest);
    const goal = await UserGoal.create({ user: req.userId, interest, habits });
    res.status(201).json(goal);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

router.delete('/:id', async (req, res) => {
  try {
    await UserGoal.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { active: false }
    );
    res.json({ message: 'Goal removed' });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

function generateHabits(interest) {
  const lower = interest.toLowerCase();
  const base = [
    { text: 'Spend 30 minutes learning about ' + interest, frequency: 'Daily', category: 'Learning' },
    { text: 'Review your progress toward ' + interest + ' goals', frequency: 'Daily', category: 'Reflection' },
    { text: 'Read one article or chapter related to ' + interest, frequency: 'Daily', category: 'Learning' }
  ];

  if (lower.includes('code') || lower.includes('developer') || lower.includes('programming') || lower.includes('software')) {
    return [...base,
      { text: 'Write at least 20 lines of code', frequency: 'Daily', category: 'Practice' },
      { text: 'Solve one coding problem on LeetCode or HackerRank', frequency: 'Daily', category: 'Practice' },
      { text: 'Work on a personal project for 1 hour', frequency: 'Daily', category: 'Building' },
      { text: 'Watch one tech tutorial or YouTube lesson', frequency: 'Daily', category: 'Learning' },
      { text: 'Document what you built this week on GitHub', frequency: 'Weekly', category: 'Portfolio' },
      { text: 'Read one tech blog or article', frequency: 'Daily', category: 'Learning' }
    ];
  }

  if (lower.includes('fitness') || lower.includes('gym') || lower.includes('health') || lower.includes('workout')) {
    return [...base,
      { text: 'Complete a 30-minute workout session', frequency: 'Daily', category: 'Exercise' },
      { text: 'Drink at least 8 glasses of water', frequency: 'Daily', category: 'Health' },
      { text: 'Walk 10,000 steps', frequency: 'Daily', category: 'Activity' },
      { text: 'Sleep by 10:30 PM', frequency: 'Daily', category: 'Recovery' },
      { text: 'Eat a protein-rich meal', frequency: 'Daily', category: 'Nutrition' },
      { text: 'Log your workout and progress', frequency: 'Daily', category: 'Tracking' }
    ];
  }

  if (lower.includes('music') || lower.includes('guitar') || lower.includes('piano') || lower.includes('sing')) {
    return [...base,
      { text: 'Practice your instrument for 30 minutes', frequency: 'Daily', category: 'Practice' },
      { text: 'Learn one new chord or scale', frequency: 'Daily', category: 'Learning' },
      { text: 'Listen critically to a professional recording', frequency: 'Daily', category: 'Ear Training' },
      { text: 'Record yourself playing and review it', frequency: 'Weekly', category: 'Reflection' },
      { text: 'Learn the theory behind one song you love', frequency: 'Weekly', category: 'Theory' }
    ];
  }

  if (lower.includes('data') || lower.includes('analyst') || lower.includes('machine learning') || lower.includes('ai')) {
    return [...base,
      { text: 'Work through one Python or SQL exercise', frequency: 'Daily', category: 'Practice' },
      { text: 'Explore a Kaggle dataset for 30 minutes', frequency: 'Daily', category: 'Practice' },
      { text: 'Read one data science blog post', frequency: 'Daily', category: 'Learning' },
      { text: 'Add one project or analysis to your portfolio', frequency: 'Weekly', category: 'Portfolio' },
      { text: 'Watch one statistics or ML concept video', frequency: 'Daily', category: 'Learning' }
    ];
  }

  if (lower.includes('read') || lower.includes('book') || lower.includes('write') || lower.includes('writing')) {
    return [...base,
      { text: 'Read for at least 20 minutes', frequency: 'Daily', category: 'Reading' },
      { text: 'Write 200 words in a journal or draft', frequency: 'Daily', category: 'Writing' },
      { text: 'Note one key takeaway from what you read', frequency: 'Daily', category: 'Reflection' },
      { text: 'Finish one chapter or section of your current book', frequency: 'Daily', category: 'Progress' }
    ];
  }

  return [...base,
    { text: 'Dedicate 1 focused hour to ' + interest, frequency: 'Daily', category: 'Practice' },
    { text: 'Connect with one person who shares your interest in ' + interest, frequency: 'Weekly', category: 'Community' },
    { text: 'Set a measurable weekly target for ' + interest, frequency: 'Weekly', category: 'Goals' },
    { text: 'Watch or read something that deepens your ' + interest + ' knowledge', frequency: 'Daily', category: 'Learning' }
  ];
}

module.exports = router;