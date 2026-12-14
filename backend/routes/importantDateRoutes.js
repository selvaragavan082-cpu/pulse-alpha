const express = require('express');
const ImportantDate = require('../models/ImportantDate');
const { protect } = require('../middleware/authMiddleware');
const { getStatusLight } = require('../utils/colorStatus');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const items = await ImportantDate.find({ user: req.user._id }).sort({ date: 1 });
    const enriched = items.map((i) => ({ ...i.toObject(), status: getStatusLight(i.date) }));
    res.json(enriched);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { title, date, notes } = req.body;
    const item = await ImportantDate.create({ user: req.user._id, title, date, notes });
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    await ImportantDate.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ message: 'Important date deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;