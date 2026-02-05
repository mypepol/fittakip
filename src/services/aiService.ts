import api from './api';
import { AxiosError } from 'axios';

export interface MealAnalysis {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  portion: string;
  confidence: number;
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
}

export interface AnalyzeResponse {
  success: boolean;
  data?: MealAnalysis;
  error?: string;
  isOffline?: boolean;
}

export const aiService = {
  // Yemek analizi (fotoğraf + metin)
  analyzeMeal: async (description?: string, imageBase64?: string): Promise<AnalyzeResponse> => {
    try {
      const response = await api.post('/api/ai/analyze-meal', {
        description,
        imageBase64,
      });
      return response.data;
    } catch (error) {
      console.error('AI Analysis Error:', error);

      const axiosError = error as AxiosError;

      // İnternet bağlantısı yok veya sunucuya ulaşılamıyor
      if (axiosError.code === 'ERR_NETWORK' || !axiosError.response) {
        return {
          success: false,
          error: 'Sunucuya ulaşılamıyor. İnternet bağlantınızı kontrol edin.',
          isOffline: true
        };
      }

      // Zaman aşımı
      if (axiosError.code === 'ECONNABORTED') {
        return {
          success: false,
          error: 'İstek zaman aşımına uğradı. Lütfen tekrar deneyin.',
        };
      }

      // Sunucu hatası (500)
      if (axiosError.response?.status === 500) {
        return {
          success: false,
          error: 'Sunucu hatası oluştu. Lütfen daha sonra tekrar deneyin.',
        };
      }

      // Diğer hatalar
      return {
        success: false,
        error: 'Bir hata oluştu. Lütfen tekrar deneyin.',
      };
    }
  },
};
