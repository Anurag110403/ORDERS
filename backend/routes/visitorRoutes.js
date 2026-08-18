const express = require('express');
const router = express.Router();
const store = require('../dataStore');

// Track a visitor visit
router.post('/', async (req, res) => {
  try {
    const visitor = await store.incrementVisitor();
    res.status(200).json({ message: 'Visit recorded successfully', visitor });
  } catch (err) {
    res.status(500).json({ message: 'Failed to record visitor stats', error: err.message });
  }
});

// Get aggregated visitor statistics
router.get('/', async (req, res) => {
  try {
    const stats = await store.getVisitorStats();
    res.json(stats || { today: 0, week: 0, month: 0 });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch visitor stats', error: err.message });
  }
});

module.exports = router;