// ============ Kullanici ============
export interface User {
  id: string;
  email: string;
  created_at: string;
}

// ============ Profil ============
export interface Profile {
  id: string;
  user_id: string;
  name: string;
  gender: 'male' | 'female' | 'other';
  birth_date: string;
  height: number;
  weight: number;
  target_weight: number;
  activity_level: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  goal: 'lose' | 'maintain' | 'gain';
  daily_calories: number;
  daily_protein: number;
  daily_carbs: number;
  daily_fat: number;
  created_at: string;
  updated_at: string;
}

// ============ Ogun ============
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface Meal {
  id: string;
  user_id: string;
  date: string;
  meal_type: MealType;
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  image_url?: string;
  created_at: string;
}

// ============ Supplement ============
export interface Supplement {
  id: string;
  user_id: string;
  name: string;
  stock: number;
  daily_amount: number;
  reminder_time: string;
  stock_warning_days: number;
  created_at: string;
  updated_at: string;
}

export interface SupplementLog {
  id: string;
  user_id: string;
  supplement_id: string;
  date: string;
  taken: boolean;
  taken_at?: string;
}

export interface SupplementWithStatus extends Supplement {
  taken_today: boolean;
  today_dose_count: number;
}

// ============ Kilo Kaydi ============
export interface WeightLog {
  id: string;
  user_id: string;
  weight: number;
  date: string;
  created_at: string;
}

// ============ Gunluk Ozet ============
export interface DailySummary {
  date: string;
  total_calories: number;
  total_protein: number;
  total_carbs: number;
  total_fat: number;
  meals: Meal[];
  supplements_taken: number;
  supplements_total: number;
  goal_met: boolean;
}

// ============ Abonelik ============
export type PlanType = 'free' | 'monthly' | 'six_month' | 'yearly';
export type SubscriptionStatus = 'active' | 'cancelled' | 'expired';

export interface Subscription {
  id: string;
  user_id: string;
  plan: PlanType;
  status: SubscriptionStatus;
  started_at: string | null;
  expires_at: string | null;
}

export interface PlanInfo {
  name: string;
  price: number;
  period: string | null;
  discount?: number;
}

// ============ Magaza ============
export interface StoreProduct {
  id: string;
  name: string;
  description: string;
  image_url: string;
  price: number;
  affiliate_url: string;
  category: string;
  is_active: boolean;
}

// ============ Sık Yenenler ============
export interface FrequentMeal {
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  meal_type: MealType;
  count: number;
}

// ============ AI ============
export interface AIAnalysisResult {
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  confidence: number;
}
