const axios = require('axios');
const Question = require('../models/Question');

exports.seedQuestions = async (req, res) => {
  try {
    const { subject, examType } = req.query;
    const years = ['2016', '2017', '2018', '2019', '2020', '2021', '2022'];

    // ALOC uses 'utme' for JAMB and 'wassce' for WAEC
    const alocType = examType === 'waec' ? 'wassce' : 'utme';

    let allFormatted = [];

    for (const year of years) {
      for (let i = 0; i < 5; i++) {
        try {
          const response = await axios.get('https://questions.aloc.com.ng/api/v2/q', {
            params: { subject, type: alocType, year },
            headers: {
              'Accept': 'application/json',
              'AccessToken': process.env.ALOC_TOKEN
            }
          });

          const q = response.data.data;
          if (!q || !q.question) continue;

          allFormatted.push({
            examType,
            subject,
            year: String(q.examyear || year),
            question: q.question,
            options: {
              a: q.option?.a || '',
              b: q.option?.b || '',
              c: q.option?.c || '',
              d: q.option?.d || '',
            },
            answer: q.answer,
          });
        } catch (err) {
          console.log(`Skipped year ${year} iteration ${i}`);
        }
      }
    }

    if (allFormatted.length === 0) {
      return res.status(404).json({ message: 'No questions found' });
    }

    await Question.insertMany(allFormatted, { ordered: false });

    res.json({ message: `${allFormatted.length} questions saved ✅` });
  } catch (err) {
    res.status(500).json({ message: 'Error seeding questions', error: err.message });
  }
};

exports.getQuestions = async (req, res) => {
  try {
    const { subject, examType, limit = 10 } = req.query;

    const query = {};
    if (subject) query.subject = subject;
    if (examType) query.examType = examType;

    const questions = await Question.aggregate([
      { $match: query },
      { $sample: { size: parseInt(limit) } }
    ]);

    res.json({ total: questions.length, questions });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching questions', error: err.message });
  }
};