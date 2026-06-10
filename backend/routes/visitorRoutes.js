const express = require('express');
const router = express.Router();
const Visitor = require('../models/Visitor');

// Track a visit
router.post('/', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    await Visitor.findOneAndUpdate(
      { date: today },
      { $inc: { count: 1 } },
      { upsert: true, new: true }
    );
    res.json({ message: 'Visit recorded' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get visitor stats
router.get('/', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const now = new Date();

    // Today
    const todayDoc = await Visitor.findOne({ date: today });
    const todayCount = todayDoc ? todayDoc.count : 0;

    // This week
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - 6);
    const weekDocs = await Visitor.find({
      date: { $gte: weekStart.toISOString().split('T')[0] }
    });
    const weekCount = weekDocs.reduce((sum, d) => sum + d.count, 0);

    // This month
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
      .toISOString().split('T')[0];
    const monthDocs = await Visitor.find({ date: { $gte: monthStart } });
    const monthCount = monthDocs.reduce((sum, d) => sum + d.count, 0);

    res.json({ today: todayCount, week: weekCount, month: monthCount });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;