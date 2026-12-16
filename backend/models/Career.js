const mongoose = require('mongoose');

const subtaskSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    text: { type: String, required: true, trim: true },
    completed: { type: Boolean, default: false },
  },
  { _id: false }
);

const careerSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    targetDate: { type: String, required: true }, // YYYY-MM-DD
    progress: { type: Number, default: 0, min: 0, max: 100 },
    category: { type: String, default: 'Project' },
    priority: { type: String, default: 'High' },
    streak: { type: Number, default: 0 },
    lastUpdatedDate: { type: String, default: null },
    subtasks: { type: [subtaskSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Career', careerSchema);