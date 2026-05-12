const express = require('express');
const router = express.Router();
const { submitTest, getMyTests } = require('../controllers/testController');
const authMiddleware = require('../middleware/auth');

router.post('/submit', authMiddleware, submitTest);
router.get('/my-tests', authMiddleware, getMyTests);

module.exports = router;