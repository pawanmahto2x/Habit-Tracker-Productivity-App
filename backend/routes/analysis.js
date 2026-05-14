const express = require('express');
const Todo = require('../models/Todo');
const protect = require('../middleware/authMiddleware');
const router = express.Router();

router.use(protect);

router.get('/', async (req, res) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const startDate = thirtyDaysAgo.toISOString().split('T')[0];

    const todos = await Todo.find({ user: req.userId, date: { $gte: startDate } });

    if (todos.length === 0) {
      return res.json({ hasData: false, message: 'No data yet. Use the app for a few days to see your analysis.' });
    }

    const byDate = {};
    todos.forEach(t => {
      if (!byDate[t.date]) byDate[t.date] = { total: 0, completed: 0, high: 0, highDone: 0 };
      byDate[t.date].total++;
      if (t.completed) byDate[t.date].completed++;
      if (t.priority === 'high') { byDate[t.date].high++; if (t.completed) byDate[t.date].highDone++; }
    });

    const dates = Object.keys(byDate).sort();
    const activeDays = dates.length;
    const totalTasks = todos.length;
    const completedTasks = todos.filter(t => t.completed).length;
    const overallRate = Math.round((completedTasks / totalTasks) * 100);

    const dailyRates = dates.map(d => ({
      date: d,
      rate: Math.round((byDate[d].completed / byDate[d].total) * 100)
    }));

    const bestDay = dailyRates.reduce((a, b) => b.rate > a.rate ? b : a);
    const worstDay = dailyRates.reduce((a, b) => b.rate < a.rate ? b : a);

    const avgTasksPerDay = Math.round(totalTasks / activeDays);

    const highPriority = todos.filter(t => t.priority === 'high');
    const highDone = highPriority.filter(t => t.completed).length;
    const highRate = highPriority.length ? Math.round((highDone / highPriority.length) * 100) : 100;

    let streakCount = 0;
    let maxStreak = 0;
    dates.forEach(d => {
      if (byDate[d].completed > 0) { streakCount++; maxStreak = Math.max(maxStreak, streakCount); }
      else streakCount = 0;
    });

    const feedback = generateFeedback({ overallRate, highRate, activeDays, maxStreak, avgTasksPerDay, worstDay, bestDay });

    res.json({
      hasData: true,
      overallRate,
      totalTasks,
      completedTasks,
      activeDays,
      avgTasksPerDay,
      highRate,
      maxStreak,
      bestDay,
      worstDay,
      dailyRates,
      feedback
    });

  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

function generateFeedback({ overallRate, highRate, activeDays, maxStreak, avgTasksPerDay, worstDay, bestDay }) {
  const lines = [];

  if (overallRate >= 85) {
    lines.push('Your overall completion rate is excellent at ' + overallRate + '%. You are consistently following through on your commitments.');
  } else if (overallRate >= 60) {
    lines.push('You completed ' + overallRate + '% of your tasks this month — a solid start. Focus on reducing the gap between tasks added and tasks finished.');
  } else {
    lines.push('Your completion rate of ' + overallRate + '% suggests you may be adding more tasks than you can realistically finish. Try setting fewer, more focused tasks each day.');
  }

  if (highRate < 60) {
    lines.push('High-priority tasks were only completed ' + highRate + '% of the time. These matter most — try tackling them first thing in the morning before lower-priority items.');
  } else if (highRate >= 80) {
    lines.push('You handled high-priority tasks well (' + highRate + '% completion). This shows strong prioritisation.');
  }

  if (maxStreak >= 7) {
    lines.push('Your best streak was ' + maxStreak + ' consecutive days — that level of consistency builds real habits over time.');
  } else if (maxStreak <= 3) {
    lines.push('Your longest streak was only ' + maxStreak + ' days. Try to protect your momentum by doing at least one task every single day, even on busy days.');
  }

  if (avgTasksPerDay > 8) {
    lines.push('You averaged ' + avgTasksPerDay + ' tasks per day. That is quite high — consider limiting yourself to 3–5 meaningful tasks per day for better focus.');
  }

  if (worstDay) {
    lines.push('Your weakest day was ' + worstDay.date + ' with only ' + worstDay.rate + '% completion. Review what happened that day and see if there is a pattern.');
  }

  if (bestDay) {
    lines.push('Your best day was ' + bestDay.date + ' at ' + bestDay.rate + '% completion. Identify what made that day productive and try to replicate those conditions.');
  }

  lines.push('Overall you were active for ' + activeDays + ' out of the last 30 days. Aim for 25+ active days next month.');

  return lines;
}

module.exports = router;