import { create } from 'zustand';
import { supabase } from '../services/supabase';
import { Profile, WeightLog } from '../types';

interface UserState {
  profile: Profile | null;
  weightHistory: WeightLog[];
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchProfile: () => Promise<void>;
  updateProfile: (data: Partial<Profile>) => Promise<void>;
  fetchWeightHistory: () => Promise<void>;
  addWeightLog: (weight: number) => Promise<void>;
  clearError: () => void;
}

export const useUserStore = create<UserState>((set, get) => ({
  profile: null,
  weightHistory: [],
  isLoading: false,
  error: null,

  fetchProfile: async () => {
    set({ isLoading: true, error: null });
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Kullanıcı bulunamadı');

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error) throw error;
      set({ profile: data, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  updateProfile: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Kullanıcı bulunamadı');

      const { error } = await supabase
        .from('profiles')
        .update({ ...data, updated_at: new Date().toISOString() })
        .eq('user_id', user.id);

      if (error) throw error;

      // Profili yeniden yükle
      await get().fetchProfile();
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  fetchWeightHistory: async () => {
    set({ isLoading: true, error: null });
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Kullanıcı bulunamadı');

      const { data, error } = await supabase
        .from('weight_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: false })
        .limit(30);

      if (error) throw error;
      set({ weightHistory: data || [], isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  addWeightLog: async (weight) => {
    set({ isLoading: true, error: null });
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Kullanıcı bulunamadı');

      const today = new Date().toISOString().split('T')[0];

      // Bugün zaten kayıt var mı?
      const { data: existing } = await supabase
        .from('weight_logs')
        .select('id')
        .eq('user_id', user.id)
        .eq('date', today)
        .single();

      if (existing) {
        // Güncelle
        await supabase
          .from('weight_logs')
          .update({ weight })
          .eq('id', existing.id);
      } else {
        // Yeni ekle
        await supabase
          .from('weight_logs')
          .insert({ user_id: user.id, weight, date: today });
      }

      // Profildeki kiloyu da güncelle
      await supabase
        .from('profiles')
        .update({ weight, updated_at: new Date().toISOString() })
        .eq('user_id', user.id);

      // Verileri yeniden yükle
      await get().fetchWeightHistory();
      await get().fetchProfile();
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));
