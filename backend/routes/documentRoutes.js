const express = require('express');
const Document = require('../models/Document');
const { protect } = require('../middleware/authMiddleware');
const { getStatusLight } = require('../utils/colorStatus');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const docs = await Document.find({ user: req.user._id }).sort({ createdAt: -1 });
    const enriched = docs.map((d) => ({ ...d.toObject(), status: getStatusLight(d.expiryDate) }));
    res.json(enriched);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { title, expiryDate, notes, photoUrl } = req.body;
    const doc = await Document.create({
      user: req.user._id,
      title,
      expiryDate,
      notes,
      photoUrl,
    });
    res.status(201).json(doc);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    await Document.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ message: 'Document deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;