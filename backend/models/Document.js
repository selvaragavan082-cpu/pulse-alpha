const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    expiryDate: { type: String, required: true }, // YYYY-MM-DD
    notes: { type: String, default: '' },
    photoUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Document', documentSchema);