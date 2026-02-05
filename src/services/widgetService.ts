import AsyncStorage from '@react-native-async-storage/async-storage';

// ============ Widget Veri Yapısı ============
export interface WidgetData {
  // Kalori
  consumedCalories: number;
  targetCalories: number;
  remainingCalories: number;

  // Makrolar
  protein: { consumed: number; target: number };
  carbs: { consumed: number; target: number };
  fat: { consumed: number; target: number };

  // Streak
  streak: number;

  // Supplement
  supplementsTaken: number;
  supplementsTotal: number;

  // Son güncelleme
  lastUpdated: string;
}

const WIDGET_DATA_KEY = '@widget_data';

export const widgetService = {
  /**
   * Widget verisini güncelle
   * Mevcut veriyle merge eder, lastUpdated otomatik eklenir
   */
  updateWidgetData: async (data: Partial<WidgetData>): Promise<boolean> => {
    try {
      const existing = await AsyncStorage.getItem(WIDGET_DATA_KEY);
      const current: Partial<WidgetData> = existing ? JSON.parse(existing) : {};

      const updated: WidgetData = {
        consumedCalories: 0,
        targetCalories: 2000,
        remainingCalories: 2000,
        protein: { consumed: 0, target: 150 },
        carbs: { consumed: 0, target: 200 },
        fat: { consumed: 0, target: 65 },
        streak: 0,
        supplementsTaken: 0,
        supplementsTotal: 0,
        lastUpdated: new Date().toISOString(),
        ...current,
        ...data,
        lastUpdated: new Date().toISOString(),
      };

      await AsyncStorage.setItem(WIDGET_DATA_KEY, JSON.stringify(updated));

      // Native widget'ı güncelle (expo-dev-client ile native modül eklendiğinde aktif edilecek)
      // try {
      //   const { NativeModules } = require('react-native');
      //   NativeModules.WidgetModule?.updateWidget(JSON.stringify(updated));
      // } catch (e) {
      //   // Native modül henüz yok, sessizce devam et
      // }

      // iOS: SharedGroupPreferences ile widget'a veri aktar (native modül eklendiğinde)
      // try {
      //   const SharedGroupPreferences = require('react-native-shared-group-preferences');
      //   await SharedGroupPreferences.default.setItem(
      //     'widgetData',
      //     updated,
      //     'group.com.fittakip.widget'
      //   );
      // } catch (e) {
      //   // Modül henüz yok
      // }

      return true;
    } catch (error) {
      console.error('Widget update error:', error);
      return false;
    }
  },

  /**
   * Widget verisini oku
   */
  getWidgetData: async (): Promise<WidgetData | null> => {
    try {
      const data = await AsyncStorage.getItem(WIDGET_DATA_KEY);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Widget read error:', error);
      return null;
    }
  },

  /**
   * Widget verisini temizle (logout veya hesap silme durumunda)
   */
  clearWidgetData: async (): Promise<boolean> => {
    try {
      await AsyncStorage.removeItem(WIDGET_DATA_KEY);

      // Native widget'ı da temizle (native modül eklendiğinde)
      // try {
      //   const { NativeModules } = require('react-native');
      //   NativeModules.WidgetModule?.clearWidget();
      // } catch (e) {}

      return true;
    } catch (error) {
      console.error('Widget clear error:', error);
      return false;
    }
  },

  /**
   * Verinin güncel olup olmadığını kontrol et
   * 1 saatten eski ise stale kabul edilir
   */
  isDataStale: async (): Promise<boolean> => {
    try {
      const data = await AsyncStorage.getItem(WIDGET_DATA_KEY);
      if (!data) return true;

      const parsed: WidgetData = JSON.parse(data);
      const lastUpdated = new Date(parsed.lastUpdated);
      const now = new Date();
      const diffMs = now.getTime() - lastUpdated.getTime();
      const oneHour = 60 * 60 * 1000;

      return diffMs > oneHour;
    } catch (error) {
      return true;
    }
  },
};
