const mongoose = require('mongoose');

const mockTestSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subject: { type: String, required: true },
  examType: { type: String, required: true },
  score: { type: Number, required: true },
  total: { type: Number, required: true },
  timeTaken: { type: Number },
  answers: [
    {
      questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
      selectedAnswer: String,
      correctAnswer: String,
      isCorrect: Boolean,
    }
  ],
}, { timestamps: true });

module.exports = mongoose.model('MockTest', mockTestSchema);