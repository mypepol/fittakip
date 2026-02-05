import { create } from 'zustand';
import { supabase } from '../services/supabase';

interface User {
  id: string;
  email: string;
}

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;

  // Actions
  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, name: string) => Promise<boolean>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<boolean>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  error: null,

  initialize: async () => {
    try {
      set({ isLoading: true });

      const { data: { session } } = await supabase.auth.getSession();

      if (session?.user) {
        set({
          user: {
            id: session.user.id,
            email: session.user.email || '',
          },
          isAuthenticated: true,
          isLoading: false,
        });
      } else {
        set({
          user: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }

      // Auth state değişikliklerini dinle
      supabase.auth.onAuthStateChange((event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          set({
            user: {
              id: session.user.id,
              email: session.user.email || '',
            },
            isAuthenticated: true,
          });
        } else if (event === 'SIGNED_OUT') {
          set({
            user: null,
            isAuthenticated: false,
          });
        }
      });
    } catch (error: any) {
      set({
        error: error.message,
        isLoading: false,
        isAuthenticated: false,
      });
    }
  },

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) throw error;

      if (data.user) {
        set({
          user: {
            id: data.user.id,
            email: data.user.email || '',
          },
          isAuthenticated: true,
          isLoading: false,
        });
        return true;
      }

      return false;
    } catch (error: any) {
      let errorMessage = 'Giriş yapılamadı';

      if (error.message.includes('Invalid login credentials')) {
        errorMessage = 'E-posta veya şifre hatalı';
      } else if (error.message.includes('Email not confirmed')) {
        errorMessage = 'E-posta adresinizi doğrulayın';
      }

      set({ error: errorMessage, isLoading: false });
      return false;
    }
  },

  register: async (email: string, password: string, name: string) => {
    set({ isLoading: true, error: null });
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: {
            name,
          },
        },
      });

      if (error) throw error;

      if (data.user) {
        // Profil tablosuna isim ekle
        await supabase
          .from('profiles')
          .update({ name })
          .eq('user_id', data.user.id);

        set({
          user: {
            id: data.user.id,
            email: data.user.email || '',
          },
          isAuthenticated: true,
          isLoading: false,
        });
        return true;
      }

      return false;
    } catch (error: any) {
      let errorMessage = 'Kayıt oluşturulamadı';

      if (error.message.includes('already registered')) {
        errorMessage = 'Bu e-posta zaten kayıtlı';
      } else if (error.message.includes('valid email')) {
        errorMessage = 'Geçerli bir e-posta adresi girin';
      } else if (error.message.includes('at least 6 characters')) {
        errorMessage = 'Şifre en az 6 karakter olmalı';
      }

      set({ error: errorMessage, isLoading: false });
      return false;
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await supabase.auth.signOut();
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  resetPassword: async (email: string) => {
    set({ isLoading: true, error: null });
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim().toLowerCase()
      );

      if (error) throw error;

      set({ isLoading: false });
      return true;
    } catch (error: any) {
      set({ error: 'Şifre sıfırlama e-postası gönderilemedi', isLoading: false });
      return false;
    }
  },

  clearError: () => set({ error: null }),
}));
