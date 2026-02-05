import { create } from 'zustand';
import { mealsService, aiService } from '../services';
import { Meal } from '../types';

interface DailySummary {
  consumed: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  targets: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  remaining: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  meals: Meal[];
  streak: number;
}

interface FoodState {
  meals: Meal[];
  summary: DailySummary | null;
  isLoading: boolean;
  isAnalyzing: boolean;
  error: string | null;

  // Actions
  fetchTodayMeals: () => Promise<void>;
  fetchTodaySummary: () => Promise<void>;
  fetchMealsByDate: (date: string) => Promise<Meal[]>;
  analyzeMeal: (description?: string, imageBase64?: string) => Promise<any>;
  addMeal: (meal: any) => Promise<void>;
  deleteMeal: (id: string) => Promise<void>;
  clearError: () => void;
}

export const useFoodStore = create<FoodState>((set, get) => ({
  meals: [],
  summary: null,
  isLoading: false,
  isAnalyzing: false,
  error: null,

  fetchTodayMeals: async () => {
    set({ isLoading: true, error: null });
    try {
      const meals = await mealsService.getTodayMeals();
      set({ meals, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  fetchTodaySummary: async () => {
    set({ isLoading: true, error: null });
    try {
      const summary = await mealsService.getTodaySummary();
      set({
        summary,
        meals: summary.meals,
        isLoading: false
      });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  fetchMealsByDate: async (date: string) => {
    set({ isLoading: true, error: null });
    try {
      const meals = await mealsService.getMealsByDate(date);
      set({ isLoading: false });
      return meals;
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      return [];
    }
  },

  analyzeMeal: async (description?: string, imageBase64?: string) => {
    set({ isAnalyzing: true, error: null });
    try {
      const result = await aiService.analyzeMeal(description, imageBase64);
      set({ isAnalyzing: false });

      if (!result.success) {
        return { success: false, error: result.error };
      }

      return { success: true, data: result.data };
    } catch (error: any) {
      set({ error: error.message, isAnalyzing: false });
      return { success: false, error: error.message };
    }
  },

  addMeal: async (meal) => {
    set({ isLoading: true, error: null });
    try {
      await mealsService.addMeal(meal);
      // Günlük özeti yeniden yükle
      await get().fetchTodaySummary();
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  deleteMeal: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await mealsService.deleteMeal(id);
      // Günlük özeti yeniden yükle
      await get().fetchTodaySummary();
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));
