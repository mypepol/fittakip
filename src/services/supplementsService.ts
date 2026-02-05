import api from './api';
import { Supplement, SupplementLog } from '../types';

export interface SupplementInput {
  name: string;
  stock: number;
  daily_amount: number;
  reminder_time: string;
  stock_warning_days?: number;
}

export interface SupplementWithStatus extends Supplement {
  taken: boolean | null;
  taken_at: string | null;
  days_left: number;
  stock_warning: boolean;
}

export interface SupplementSummary {
  supplements: SupplementWithStatus[];
  taken: number;
  total: number;
  percentage: number;
}

export const supplementsService = {
  // Tüm supplementleri getir
  getAll: async (): Promise<Supplement[]> => {
    const response = await api.get('/api/supplements');
    return response.data.data;
  },

  // Bugün alınmamış supplementleri getir (pop-up için)
  getPending: async (): Promise<Supplement[]> => {
    const response = await api.get('/api/supplements/pending');
    return response.data.data;
  },

  // Yeni supplement ekle
  add: async (supplement: SupplementInput): Promise<Supplement> => {
    const response = await api.post('/api/supplements', supplement);
    return response.data.data;
  },

  // Supplement güncelle
  update: async (id: string, data: Partial<SupplementInput>): Promise<Supplement> => {
    const response = await api.put(`/api/supplements/${id}`, data);
    return response.data.data;
  },

  // Supplement sil
  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/supplements/${id}`);
  },

  // "Aldım" olarak işaretle
  take: async (id: string): Promise<Supplement> => {
    const response = await api.post(`/api/supplements/${id}/take`);
    return response.data.data;
  },

  // "Almadım" olarak işaretle
  skip: async (id: string): Promise<void> => {
    await api.post(`/api/supplements/${id}/skip`);
  },

  // Stok uyarıları
  getStockWarnings: async (): Promise<SupplementWithStatus[]> => {
    const response = await api.get('/api/supplements/warnings');
    return response.data.data;
  },

  // Günlük özet
  getTodaySummary: async (): Promise<SupplementSummary> => {
    const response = await api.get('/api/supplements/summary/today');
    return response.data.data;
  },
};
