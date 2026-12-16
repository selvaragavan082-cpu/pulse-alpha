const mongoose = require('mongoose');

const securityQuestionSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    answerHash: { type: String, required: true },
  },
  { _id: false }
);

const documentLockSchema = new mongoose.Schema(
  {
    ownerKey: { type: String, required: true, unique: true, index: true },
    lockType: { type: String, enum: ['PIN', 'PATTERN'], required: true },
    secretHash: { type: String, required: true },
    securityQuestions: {
      type: [securityQuestionSchema],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('DocumentLock', documentLockSchema);