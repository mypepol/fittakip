const express = require('express');
const router = express.Router();
const mealsController = require('../controllers/mealsController');
const authMiddleware = require('../middleware/auth');

// Tüm route'lar auth gerektirir
router.use(authMiddleware);

// Sık yenenleri getir
router.get('/frequent', mealsController.getFrequentMeals);

// Günün öğünlerini getir
router.get('/today', mealsController.getTodayMeals);

// Belirli tarihin öğünlerini getir
router.get('/date/:date', mealsController.getMealsByDate);

// Yeni öğün ekle
router.post('/', mealsController.addMeal);

// Öğün sil
router.delete('/:id', mealsController.deleteMeal);

// Günlük özet
router.get('/summary/today', mealsController.getTodaySummary);

// Haftalık özet
router.get('/summary/weekly', mealsController.getWeeklySummary);

module.exports = router;
