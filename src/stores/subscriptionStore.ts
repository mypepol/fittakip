import { create } from 'zustand';
import { supabase } from '../services/supabase';
import { Subscription, PlanType, PlanInfo } from '../types';

// ─── Plan Detaylari ───
export const PLANS: Record<PlanType, PlanInfo> = {
  free: { name: 'Ucretsiz', price: 0, period: null },
  monthly: { name: 'Aylik', price: 189.90, period: 'ay' },
  six_month: { name: '6 Aylik', price: 949, period: '6 ay', discount: 17 },
  yearly: { name: 'Yillik', price: 1699, period: 'yil', discount: 25 },
};

// ─── State Interface ───
interface SubscriptionState {
  subscription: Subscription | null;
  isLoading: boolean;
  error: string | null;

  // Computed
  isPro: boolean;
  daysRemaining: number | null;

  // Actions
  fetchSubscription: () => Promise<void>;
  upgradePlan: (plan: PlanType) => Promise<boolean>;
  cancelSubscription: () => Promise<boolean>;
  checkExpiry: () => void;
  clearError: () => void;
}

// ─── Helpers ───
const calculateIsPro = (sub: Subscription | null): boolean => {
  if (!sub) return false;
  return sub.plan !== 'free' && sub.status === 'active';
};

const calculateDaysRemaining = (sub: Subscription | null): number | null => {
  if (!sub?.expires_at) return null;
  const now = new Date();
  const expiry = new Date(sub.expires_at);
  const diffMs = expiry.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 0;
};

const getExpiryDate = (plan: PlanType): string => {
  const now = new Date();
  switch (plan) {
    case 'monthly':
      now.setMonth(now.getMonth() + 1);
      break;
    case 'six_month':
      now.setMonth(now.getMonth() + 6);
      break;
    case 'yearly':
      now.setFullYear(now.getFullYear() + 1);
      break;
    default:
      break;
  }
  return now.toISOString();
};

// ─── Store ───
export const useSubscriptionStore = create<SubscriptionState>((set, get) => ({
  subscription: null,
  isLoading: false,
  error: null,
  isPro: false,
  daysRemaining: null,

  fetchSubscription: async () => {
    set({ isLoading: true, error: null });
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Kullanici bulunamadi');

      const { data, error } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (error && error.code !== 'PGRST116') {
        // PGRST116 = no rows found -> ucretsiz kullanici
        throw error;
      }

      const subscription = data as Subscription | null;

      // Suresi dolmus mu kontrol et
      if (subscription?.expires_at) {
        const expiry = new Date(subscription.expires_at);
        if (expiry < new Date() && subscription.status === 'active') {
          await supabase
            .from('subscriptions')
            .update({ status: 'expired' })
            .eq('id', subscription.id);
          subscription.status = 'expired';
        }
      }

      set({
        subscription,
        isPro: calculateIsPro(subscription),
        daysRemaining: calculateDaysRemaining(subscription),
        isLoading: false,
      });
    } catch (error: any) {
      set({
        subscription: null,
        isPro: false,
        daysRemaining: null,
        isLoading: false,
        error: error.code === 'PGRST116' ? null : error.message,
      });
    }
  },

  upgradePlan: async (plan: PlanType) => {
    set({ isLoading: true, error: null });
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Kullanici bulunamadi');

      if (plan === 'free') {
        set({ isLoading: false, error: 'Ucretsiz plana gecis yapilamaz' });
        return false;
      }

      const existingSub = get().subscription;
      const expiresAt = getExpiryDate(plan);

      if (existingSub) {
        // Mevcut aboneligi guncelle
        const { error } = await supabase
          .from('subscriptions')
          .update({
            plan,
            status: 'active',
            started_at: new Date().toISOString(),
            expires_at: expiresAt,
          })
          .eq('id', existingSub.id);

        if (error) throw error;

        const updated: Subscription = {
          ...existingSub,
          plan,
          status: 'active',
          started_at: new Date().toISOString(),
          expires_at: expiresAt,
        };

        set({
          subscription: updated,
          isPro: true,
          daysRemaining: calculateDaysRemaining(updated),
          isLoading: false,
        });
      } else {
        // Yeni abonelik olustur
        const { data, error } = await supabase
          .from('subscriptions')
          .insert({
            user_id: user.id,
            plan,
            status: 'active',
            started_at: new Date().toISOString(),
            expires_at: expiresAt,
          })
          .select()
          .single();

        if (error) throw error;

        set({
          subscription: data as Subscription,
          isPro: true,
          daysRemaining: calculateDaysRemaining(data as Subscription),
          isLoading: false,
        });
      }

      return true;
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      return false;
    }
  },

  cancelSubscription: async () => {
    set({ isLoading: true, error: null });
    try {
      const subscription = get().subscription;
      if (!subscription) {
        set({ isLoading: false });
        return false;
      }

      const { error } = await supabase
        .from('subscriptions')
        .update({ status: 'cancelled' })
        .eq('id', subscription.id);

      if (error) throw error;

      const updated: Subscription = {
        ...subscription,
        status: 'cancelled',
      };

      set({
        subscription: updated,
        isPro: false,
        isLoading: false,
      });

      return true;
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      return false;
    }
  },

  checkExpiry: () => {
    const { subscription } = get();
    if (!subscription?.expires_at) return;

    const expiry = new Date(subscription.expires_at);
    if (expiry < new Date() && subscription.status === 'active') {
      set({
        subscription: { ...subscription, status: 'expired' },
        isPro: false,
        daysRemaining: 0,
      });
    } else {
      set({ daysRemaining: calculateDaysRemaining(subscription) });
    }
  },

  clearError: () => set({ error: null }),
}));
