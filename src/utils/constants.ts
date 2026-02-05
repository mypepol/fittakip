export const APP_NAME = 'FitTakip';

// API
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';

// Meal time ranges (24h format)
export const MEAL_TIMES = {
  breakfast: { start: 6, end: 10 },
  lunch: { start: 11, end: 14 },
  dinner: { start: 17, end: 21 },
  snack: { start: 0, end: 24 },
} as const;

// Meal labels (Turkce gorunum)
export const MEAL_LABELS: Record<string, string> = {
  breakfast: 'Kahvalti',
  lunch: 'Ogle Yemegi',
  dinner: 'Aksam Yemegi',
  snack: 'Ara Ogun',
};

// Default goals
export const DEFAULT_GOALS = {
  calories: 2000,
  protein: 150,
  carbs: 200,
  fat: 65,
};

// Subscription pricing (TL)
export const PRICING = {
  monthly: 189.90,
  semi_annual: 949,
  annual: 1699,
  store_discount_annual: 0.05,
};

// Low stock threshold
export const DEFAULT_LOW_STOCK = 5;
