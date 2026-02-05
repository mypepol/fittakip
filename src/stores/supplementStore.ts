import { create } from 'zustand';
import { supplementsService, SupplementWithStatus, SupplementSummary } from '../services/supplementsService';
import { Supplement } from '../types';

interface SupplementState {
  supplements: SupplementWithStatus[];
  pendingSupplements: Supplement[];
  summary: SupplementSummary | null;
  stockWarnings: SupplementWithStatus[];
  isLoading: boolean;
  error: string | null;
  showPendingPopup: boolean;
  currentPendingIndex: number;

  // Actions
  fetchSupplements: () => Promise<void>;
  fetchPending: () => Promise<void>;
  fetchSummary: () => Promise<void>;
  fetchStockWarnings: () => Promise<void>;
  addSupplement: (data: any) => Promise<void>;
  updateSupplement: (id: string, data: any) => Promise<void>;
  deleteSupplement: (id: string) => Promise<void>;
  takeSupplement: (id: string) => Promise<void>;
  skipSupplement: (id: string) => Promise<void>;
  nextPending: () => void;
  closePendingPopup: () => void;
  clearError: () => void;
}

export const useSupplementStore = create<SupplementState>((set, get) => ({
  supplements: [],
  pendingSupplements: [],
  summary: null,
  stockWarnings: [],
  isLoading: false,
  error: null,
  showPendingPopup: false,
  currentPendingIndex: 0,

  fetchSupplements: async () => {
    set({ isLoading: true, error: null });
    try {
      const supplements = await supplementsService.getAll();
      set({ supplements: supplements as SupplementWithStatus[], isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  fetchPending: async () => {
    try {
      const pending = await supplementsService.getPending();
      set({
        pendingSupplements: pending,
        showPendingPopup: pending.length > 0,
        currentPendingIndex: 0
      });
    } catch (error: any) {
      set({ error: error.message });
    }
  },

  fetchSummary: async () => {
    set({ isLoading: true, error: null });
    try {
      const summary = await supplementsService.getTodaySummary();
      set({ summary, supplements: summary.supplements, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  fetchStockWarnings: async () => {
    try {
      const warnings = await supplementsService.getStockWarnings();
      set({ stockWarnings: warnings });
    } catch (error: any) {
      set({ error: error.message });
    }
  },

  addSupplement: async (data) => {
    set({ isLoading: true, error: null });
    try {
      await supplementsService.add(data);
      await get().fetchSummary();
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  updateSupplement: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      await supplementsService.update(id, data);
      await get().fetchSummary();
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  deleteSupplement: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await supplementsService.delete(id);
      await get().fetchSummary();
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  takeSupplement: async (id) => {
    try {
      await supplementsService.take(id);
      // Pop-up'ta bir sonrakine geç veya kapat
      get().nextPending();
      // Özeti güncelle
      await get().fetchSummary();
      await get().fetchStockWarnings();
    } catch (error: any) {
      set({ error: error.message });
    }
  },

  skipSupplement: async (id) => {
    try {
      await supplementsService.skip(id);
      // Pop-up'ta bir sonrakine geç veya kapat
      get().nextPending();
    } catch (error: any) {
      set({ error: error.message });
    }
  },

  nextPending: () => {
    const { currentPendingIndex, pendingSupplements } = get();
    if (currentPendingIndex < pendingSupplements.length - 1) {
      set({ currentPendingIndex: currentPendingIndex + 1 });
    } else {
      set({ showPendingPopup: false, currentPendingIndex: 0 });
    }
  },

  closePendingPopup: () => {
    set({ showPendingPopup: false, currentPendingIndex: 0 });
  },

  clearError: () => set({ error: null }),
}));
