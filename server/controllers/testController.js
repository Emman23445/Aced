const Question = require('../models/Question');
const MockTest = require('../models/MockTest');

exports.submitTest = async (req, res) => {
  try {
    const { subject, examType, answers, timeTaken } = req.body;
    const userId = req.user.id;

    // answers = [{ questionId, selectedAnswer }]
    const questionIds = answers.map(a => a.questionId);
    const questions = await Question.find({ _id: { $in: questionIds } });

    let score = 0;
    const detailed = answers.map(a => {
      const question = questions.find(q => q._id.toString() === a.questionId);
      const isCorrect = question && question.answer === a.selectedAnswer;
      if (isCorrect) score++;
      return {
        questionId: a.questionId,
        selectedAnswer: a.selectedAnswer,
        correctAnswer: question?.answer,
        isCorrect,
      };
    });

    const mockTest = await MockTest.create({
      userId,
      subject,
      examType,
      score,
      total: answers.length,
      timeTaken,
      answers: detailed,
    });

    res.status(201).json({
      message: 'Test submitted ✅',
      score,
      total: answers.length,
      percentage: Math.round((score / answers.length) * 100),
      mockTest,
    });
  } catch (err) {
    res.status(500).json({ message: 'Error submitting test', error: err.message });
  }
};

exports.getMyTests = async (req, res) => {
  try {
    const tests = await MockTest.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(10);

    res.json(tests);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching tests', error: err.message });
  }
};