const express = require('express');
const router = express.Router();
const { seedQuestions, getQuestions } = require('../controllers/questionController');
const authMiddleware = require('../middleware/auth');

router.get('/seed', seedQuestions);
router.get('/', authMiddleware, getQuestions);

module.exports = router;