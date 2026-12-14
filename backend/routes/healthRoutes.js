const express = require('express');
const Health = require('../models/Health');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const logs = await Health.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { date, issueText, dietPlan, waterTarget, voiceNoteUrl } = req.body;
    const log = await Health.create({
      user: req.user._id,
      date,
      issueText,
      dietPlan,
      waterTarget,
      voiceNoteUrl,
    });
    res.status(201).json(log);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.delete('/:id', protect, async (req, res) => {
  try {
    await Health.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ message: 'Health log deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;