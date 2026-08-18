const express = require('express');
const router = express.Router();
const store = require('../dataStore');

// Track a visit
router.post('/', async (req, res) => {
  try {
    await store.incrementVisitor();
    res.json({ message: 'Visit recorded' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get visitor stats
router.get('/', async (req, res) => {
  try {
    const stats = await store.getVisitorStats();
    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
