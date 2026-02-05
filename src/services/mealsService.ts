import api from './api';
import { Meal, DailySummary, FrequentMeal } from '../types';

export interface MealInput {
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  image_url?: string;
}

export const mealsService = {
  // Bugünün öğünlerini getir
  getTodayMeals: async (): Promise<Meal[]> => {
    const response = await api.get('/api/meals/today');
    return response.data.data;
  },

  // Belirli tarihin öğünlerini getir
  getMealsByDate: async (date: string): Promise<Meal[]> => {
    const response = await api.get(`/api/meals/date/${date}`);
    return response.data.data;
  },

  // Yeni öğün ekle
  addMeal: async (meal: MealInput): Promise<Meal> => {
    const response = await api.post('/api/meals', meal);
    return response.data.data;
  },

  // Öğün sil
  deleteMeal: async (id: string): Promise<void> => {
    await api.delete(`/api/meals/${id}`);
  },

  // Günlük özet
  getTodaySummary: async (): Promise<DailySummary> => {
    const response = await api.get('/api/meals/summary/today');
    return response.data.data;
  },

  // Haftalık özet
  getWeeklySummary: async () => {
    const response = await api.get('/api/meals/summary/weekly');
    return response.data.data;
  },

  // Sık yenenleri getir
  getFrequentMeals: async (limit = 10): Promise<FrequentMeal[]> => {
    const response = await api.get(`/api/meals/frequent?limit=${limit}`);
    return response.data.data;
  },
};
