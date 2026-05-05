const express = require('express');
const router = express.Router();
const { chatWithAI } = require('../controllers/aiController');

// Public route - no authentication required
router.post('/chat', chatWithAI);

module.exports = router;
