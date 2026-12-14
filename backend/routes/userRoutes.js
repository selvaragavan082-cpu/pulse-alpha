const express = require('express');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/profile', protect, (req, res) => {
  res.json(req.user);
});

router.put('/sleep-settings', protect, async (req, res) => {
  try {
    const { bedtime, wakeTime, screenOffEnabled } = req.body;
    const user = await User.findById(req.user._id);

    user.sleepSettings = {
      bedtime: bedtime ?? user.sleepSettings.bedtime,
      wakeTime: wakeTime ?? user.sleepSettings.wakeTime,
      screenOffEnabled: screenOffEnabled ?? user.sleepSettings.screenOffEnabled,
    };

    await user.save();
    res.json(user.sleepSettings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;