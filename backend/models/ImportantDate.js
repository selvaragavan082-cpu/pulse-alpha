const mongoose = require('mongoose');

const importantDateSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ImportantDate', importantDateSchema);