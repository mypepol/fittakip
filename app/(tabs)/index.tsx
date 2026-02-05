import React, { useEffect, useState, useCallback } from 'react';
import { View, ScrollView, StyleSheet, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { Header } from '../../src/components/common/Header';
import { LoadingSpinner } from '../../src/components/common/LoadingSpinner';
import { HomeScreenSkeleton } from '../../src/components/home/HomeScreenSkeleton';
import { Toast } from '../../src/components/common/Toast';
import { DrawerMenu } from '../../src/components/common/DrawerMenu';
import { WeightCheckPopup } from '../../src/components/common/WeightCheckPopup';
import { CalorieSummary } from '../../src/components/home/CalorieSummary';
import { MealsList } from '../../src/components/home/MealsList';
import { SupplementsList } from '../../src/components/home/SupplementsList';
import { SupplementPopup } from '../../src/components/supplements/SupplementPopup';

import { useFoodStore } from '../../src/stores/foodStore';
import { useSupplementStore } from '../../src/stores/supplementStore';
import { useUserStore } from '../../src/stores/userStore';
import { useSubscriptionStore } from '../../src/stores/subscriptionStore';
import { Colors } from '../../src/theme/colors';
import { widgetService } from '../../src/services/widgetService';

const WEIGHT_POPUP_KEY = '@weight_popup_last_shown';

export default function HomeScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' as const });

  // Weight pop-up state
  const [showWeightPopup, setShowWeightPopup] = useState(false);
  const [weightPopupReady, setWeightPopupReady] = useState(false);

  // Stores
  const { summary, isLoading: foodLoading, fetchTodaySummary } = useFoodStore();
  const {
    supplements,
    pendingSupplements,
    showPendingPopup,
    currentPendingIndex,
    fetchSummary: fetchSupplements,
    fetchPending,
    fetchStockWarnings,
    takeSupplement,
    skipSupplement,
    closePendingPopup,
  } = useSupplementStore();
  const { profile, weightHistory, fetchProfile, fetchWeightHistory, addWeightLog } = useUserStore();
  const { fetchSubscription } = useSubscriptionStore();

  // Ilk yukleme
  useEffect(() => {
    loadData();
  }, []);

  // Supplement pop-up kapandiktan sonra weight pop-up kontrolu
  useEffect(() => {
    if (!showPendingPopup && weightPopupReady) {
      setShowWeightPopup(true);
      setWeightPopupReady(false);
    }
  }, [showPendingPopup, weightPopupReady]);

  // Widget verisini güncelle
  useEffect(() => {
    if (summary && profile) {
      widgetService.updateWidgetData({
        consumedCalories: summary.consumed.calories,
        targetCalories: summary.targets.calories,
        remainingCalories: summary.remaining.calories,
        protein: {
          consumed: summary.consumed.protein,
          target: summary.targets.protein,
        },
        carbs: {
          consumed: summary.consumed.carbs,
          target: summary.targets.carbs,
        },
        fat: {
          consumed: summary.consumed.fat,
          target: summary.targets.fat,
        },
        streak: profile.streak || 0,
        supplementsTaken: supplements.filter((s) => s.taken_today).length,
        supplementsTotal: supplements.length,
      });
    }
  }, [summary, profile, supplements]);

  const loadData = async () => {
    try {
      await Promise.all([
        fetchProfile(),
        fetchTodaySummary(),
        fetchSupplements(),
        fetchStockWarnings(),
        fetchSubscription(),
        fetchWeightHistory(),
      ]);
      await fetchPending();

      // Supplement pop-up bittikten sonra weight pop-up kontrolu
      await checkWeightPopup();
    } catch (error) {
      showToast('Veriler yuklenemedi', 'error');
    }
  };

  // ─── Weight Pop-up Kontrol Mantigi ───
  const checkWeightPopup = useCallback(async () => {
    try {
      const today = new Date();
      const isMonday = today.getDay() === 1;

      if (!isMonday) return;

      const lastShown = await AsyncStorage.getItem(WEIGHT_POPUP_KEY);
      const lastShownDate = lastShown ? new Date(lastShown) : null;

      // Bu haftanin Pazartesi gunu
      const startOfWeek = new Date(today);
      startOfWeek.setHours(0, 0, 0, 0);

      if (!lastShownDate || lastShownDate < startOfWeek) {
        // Supplement pop-up aciksa, kapanmasini bekle
        const { showPendingPopup: supplementPopupOpen } = useSupplementStore.getState();
        if (supplementPopupOpen) {
          setWeightPopupReady(true);
        } else {
          setShowWeightPopup(true);
        }
      }
    } catch (error) {
      console.error('Weight popup check error:', error);
    }
  }, []);

  // ─── Weight Kaydet ───
  const handleWeightSave = async (weight: number) => {
    await addWeightLog(weight);
    await AsyncStorage.setItem(WEIGHT_POPUP_KEY, new Date().toISOString());
  };

  // ─── Weight Pop-up Atla ───
  const handleWeightSkip = async () => {
    await AsyncStorage.setItem(WEIGHT_POPUP_KEY, new Date().toISOString());
    setShowWeightPopup(false);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ visible: true, message, type });
  };

  const handleTakeSupplement = async () => {
    const currentSupplement = pendingSupplements[currentPendingIndex];
    if (currentSupplement) {
      await takeSupplement(currentSupplement.id);
      showToast(`${currentSupplement.name} alindi`, 'success');
    }
  };

  const handleSkipSupplement = async () => {
    const currentSupplement = pendingSupplements[currentPendingIndex];
    if (currentSupplement) {
      await skipSupplement(currentSupplement.id);
    }
  };

  const handleMenuPress = () => {
    setDrawerVisible(true);
  };

  const handleProfilePress = () => {
    router.push('/profile');
  };

  if (foodLoading && !summary) {
    return <HomeScreenSkeleton />;
  }

  const currentPendingSupplement = pendingSupplements[currentPendingIndex] || null;

  // Son kilo bilgisi
  const lastWeightEntry = weightHistory.length > 0 ? weightHistory[0] : null;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header
        streak={profile?.streak || 0}
        onMenuPress={handleMenuPress}
        onProfilePress={handleProfilePress}
      />

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[Colors.primary]}
            tintColor={Colors.primary}
          />
        }
      >
        <CalorieSummary
          consumed={summary?.consumed.calories || 0}
          target={summary?.targets.calories || 2000}
          protein={{
            consumed: summary?.consumed.protein || 0,
            target: summary?.targets.protein || 150,
          }}
          carbs={{
            consumed: summary?.consumed.carbs || 0,
            target: summary?.targets.carbs || 200,
          }}
          fat={{
            consumed: summary?.consumed.fat || 0,
            target: summary?.targets.fat || 65,
          }}
        />

        <MealsList
          meals={summary?.meals || []}
          onMealPress={(meal) => console.log('Meal pressed:', meal)}
        />

        <SupplementsList
          supplements={supplements}
          onSupplementPress={(supplement) => console.log('Supplement pressed:', supplement)}
        />
      </ScrollView>

      {/* Drawer Menu */}
      <DrawerMenu
        visible={drawerVisible}
        onClose={() => setDrawerVisible(false)}
      />

      {/* Supplement Pop-up */}
      <SupplementPopup
        visible={showPendingPopup}
        supplement={currentPendingSupplement}
        currentIndex={currentPendingIndex}
        totalCount={pendingSupplements.length}
        onTake={handleTakeSupplement}
        onSkip={handleSkipSupplement}
        onClose={closePendingPopup}
      />

      {/* Weight Check Pop-up (supplement pop-up'indan sonra) */}
      <WeightCheckPopup
        visible={showWeightPopup && !showPendingPopup}
        currentWeight={profile?.weight || null}
        lastWeight={lastWeightEntry?.weight || null}
        lastWeightDate={lastWeightEntry?.date || null}
        onSave={handleWeightSave}
        onSkip={handleWeightSkip}
      />

      {/* Toast */}
      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={() => setToast({ ...toast, visible: false })}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
});
