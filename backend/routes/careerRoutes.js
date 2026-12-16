const express = require('express');
const Career = require('../models/Career');
const { protect } = require('../middleware/authMiddleware');
const { getStatusLight } = require('../utils/colorStatus');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const goals = await Career.find({ user: req.user._id }).sort({ createdAt: -1 });
    const enriched = goals.map((g) => ({
      ...g.toObject(),
      status:
        g.progress >= 100
          ? { color: 'grey', rawHex: '#6b7280', label: '100% Achieved', priority: 1 }
          : getStatusLight(g.targetDate),
    }));
    res.json(enriched);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { title, targetDate } = req.body;
    const goal = await Career.create({ user: req.user._id, title, targetDate, progress: 0 });
    res.status(201).json(goal);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/:id/progress', protect, async (req, res) => {
  try {
    const goal = await Career.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { progress: req.body.progress },
      { new: true }
    );
    if (!goal) return res.status(404).json({ message: 'Goal not found' });
    res.json(goal);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    await Career.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ message: 'Career goal deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;