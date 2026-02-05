const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const authMiddleware = require('../middleware/auth');

// Yemek analizi endpoint'i
router.post('/analyze-meal', authMiddleware, aiController.analyzeMeal);

module.exports = router;
