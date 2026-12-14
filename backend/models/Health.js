const mongoose = require('mongoose');

const healthSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true },
    issueText: { type: String, required: true },
    dietPlan: { type: String, default: '' },
    waterTarget: { type: String, default: '3 Liters / day' },
    voiceNoteUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Health', healthSchema);