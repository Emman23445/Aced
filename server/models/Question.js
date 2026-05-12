const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  examType: { type: String, enum: ['jamb', 'waec'], required: true },
  subject: { type: String, required: true },
  year: { type: String },
  question: { type: String, required: true },
  options: {
    a: String,
    b: String,
    c: String,
    d: String,
  },
  answer: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model('Question', questionSchema);