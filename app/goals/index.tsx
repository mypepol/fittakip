import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  Animated,
  ActivityIndicator,
  Platform,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { useUserStore } from '../../src/stores/userStore';
import { Profile } from '../../src/types';

// ============ Hedef Tipleri ============
type GoalType = 'lose' | 'maintain' | 'gain';

const GOAL_OPTIONS: { key: GoalType; icon: string; label: string }[] = [
  { key: 'lose', icon: '🔥', label: 'Yağ Yakımı' },
  { key: 'maintain', icon: '⚖️', label: 'Kilo Koruma' },
  { key: 'gain', icon: '💪', label: 'Kas Yapımı' },
];

// ============ Hesaplama Fonksiyonu ============
const calculateTargets = (profile: Profile) => {
  const { weight, height, birth_date, gender, activity_level, goal } = profile;
  const age = new Date().getFullYear() - new Date(birth_date).getFullYear();

  // BMR (Mifflin-St Jeor)
  let bmr =
    gender === 'male'
      ? 10 * weight + 6.25 * height - 5 * age + 5
      : 10 * weight + 6.25 * height - 5 * age - 161;

  // Aktivite çarpanı
  const multipliers: Record<string, number> = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9,
  };

  let tdee = bmr * (multipliers[activity_level] || 1.55);

  // Hedefe göre ayarla
  if (goal === 'lose') tdee -= 500;
  if (goal === 'gain') tdee += 300;

  const calories = Math.round(tdee);
  const protein = Math.round(weight * 2);
  const fat = Math.round((calories * 0.25) / 9);
  const carbs = Math.round((calories - protein * 4 - fat * 9) / 4);

  return { calories, protein, carbs, fat };
};

export default function GoalsScreen() {
  const router = useRouter();
  const { profile, updateProfile, isLoading } = useUserStore();

  // Düzenlenebilir state'ler
  const [goal, setGoal] = useState<GoalType>('maintain');
  const [calories, setCalories] = useState(2000);
  const [protein, setProtein] = useState(150);
  const [carbs, setCarbs] = useState(200);
  const [fat, setFat] = useState(70);

  // Modal state'leri
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastOpacity = useRef(new Animated.Value(0)).current;

  // Profil verilerini yükle
  useEffect(() => {
    if (profile) {
      setGoal(profile.goal);
      setCalories(profile.daily_calories);
      setProtein(profile.daily_protein);
      setCarbs(profile.daily_carbs);
      setFat(profile.daily_fat);
    }
  }, [profile]);

  // Değişiklik kontrolü
  useEffect(() => {
    if (profile) {
      const changed =
        goal !== profile.goal ||
        calories !== profile.daily_calories ||
        protein !== profile.daily_protein ||
        carbs !== profile.daily_carbs ||
        fat !== profile.daily_fat;
      setHasChanges(changed);
    }
  }, [goal, calories, protein, carbs, fat, profile]);

  // Makrolardan hesaplanan kalori
  const calculatedCalories = protein * 4 + carbs * 4 + fat * 9;
  const calorieDiff = Math.abs(calculatedCalories - calories);
  const calorieMatch = calorieDiff <= 50;

  // Makro yüzdeleri
  const totalMacroCalories = protein * 4 + carbs * 4 + fat * 9;
  const proteinPercent = totalMacroCalories > 0 ? Math.round((protein * 4 / totalMacroCalories) * 100) : 0;
  const carbsPercent = totalMacroCalories > 0 ? Math.round((carbs * 4 / totalMacroCalories) * 100) : 0;
  const fatPercent = totalMacroCalories > 0 ? Math.round((fat * 9 / totalMacroCalories) * 100) : 0;

  // Toast göster
  const showToast = (message: string) => {
    setToastMessage(message);
    Animated.sequence([
      Animated.timing(toastOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.delay(1800),
      Animated.timing(toastOpacity, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start(() => setToastMessage(null));
  };

  // Hedef değiştir
  const handleGoalChange = (newGoal: GoalType) => {
    setGoal(newGoal);
    setShowGoalModal(false);

    // Hedef değişince otomatik yeniden hesapla
    if (profile) {
      const updated = calculateTargets({ ...profile, goal: newGoal });
      setCalories(updated.calories);
      setProtein(updated.protein);
      setCarbs(updated.carbs);
      setFat(updated.fat);
    }
  };

  // Sıfırla / Yeniden hesapla
  const handleReset = () => {
    if (profile) {
      const updated = calculateTargets(profile);
      setCalories(updated.calories);
      setProtein(updated.protein);
      setCarbs(updated.carbs);
      setFat(updated.fat);
      setGoal(profile.goal);
    }
    setShowResetModal(false);
    showToast('🔄 Hedefler yeniden hesaplandı');
  };

  // Kaydet
  const handleSave = async () => {
    if (!hasChanges) return;
    setIsSaving(true);
    try {
      await updateProfile({
        goal,
        daily_calories: calories,
        daily_protein: protein,
        daily_carbs: carbs,
        daily_fat: fat,
      });
      showToast('✅ Hedefler güncellendi');
      setHasChanges(false);
    } catch (e) {
      showToast('❌ Kaydedilemedi');
    } finally {
      setIsSaving(false);
    }
  };

  // Mevcut hedef bilgisi
  const currentGoalOption = GOAL_OPTIONS.find((g) => g.key === goal) || GOAL_OPTIONS[1];

  if (!profile) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Hedefler</Text>
        <TouchableOpacity onPress={() => setShowResetModal(true)} style={styles.resetButton}>
          <Text style={styles.resetButtonText}>Sıfırla</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Hedef Tipi Kartı */}
        <TouchableOpacity
          style={styles.goalCard}
          onPress={() => setShowGoalModal(true)}
          activeOpacity={0.7}
        >
          <View style={styles.goalCardLeft}>
            <Text style={styles.goalCardIcon}>{currentGoalOption.icon}</Text>
            <View>
              <Text style={styles.goalCardLabel}>Mevcut Hedefin</Text>
              <Text style={styles.goalCardValue}>{currentGoalOption.label}</Text>
            </View>
          </View>
          <Text style={styles.goalCardArrow}>›</Text>
        </TouchableOpacity>

        {/* Kalori Hedefi */}
        <View style={styles.calorieSection}>
          <Text style={styles.sectionTitle}>🔥 Günlük Kalori Hedefi</Text>
          <View style={styles.calorieCard}>
            <Text style={styles.calorieValue}>{calories.toLocaleString('tr-TR')}</Text>
            <Text style={styles.calorieUnit}>kcal</Text>
          </View>
          <Slider
            style={styles.slider}
            minimumValue={1200}
            maximumValue={4000}
            step={50}
            value={calories}
            onValueChange={(val) => setCalories(Math.round(val))}
            minimumTrackTintColor={Colors.primary}
            maximumTrackTintColor={Colors.border}
            thumbTintColor={Colors.primary}
          />
          <View style={styles.sliderLabels}>
            <Text style={styles.sliderLabel}>1200</Text>
            <Text style={styles.sliderLabel}>4000</Text>
          </View>
        </View>

        {/* Makro Hedefleri */}
        <Text style={styles.sectionTitle}>📊 Makro Hedefleri</Text>

        {/* Protein */}
        <View style={styles.macroCard}>
          <View style={styles.macroHeader}>
            <View style={[styles.macroDot, { backgroundColor: Colors.protein }]} />
            <Text style={styles.macroName}>Protein</Text>
            <Text style={[styles.macroValue, { color: Colors.protein }]}>{protein}g</Text>
          </View>
          <Slider
            style={styles.slider}
            minimumValue={50}
            maximumValue={300}
            step={5}
            value={protein}
            onValueChange={(val) => setProtein(Math.round(val))}
            minimumTrackTintColor={Colors.protein}
            maximumTrackTintColor={Colors.border}
            thumbTintColor={Colors.protein}
          />
          <View style={styles.macroFooter}>
            <Text style={styles.macroCalorie}>{protein * 4} kcal</Text>
            <Text style={styles.macroPercent}>%{proteinPercent}</Text>
          </View>
        </View>

        {/* Karbonhidrat */}
        <View style={styles.macroCard}>
          <View style={styles.macroHeader}>
            <View style={[styles.macroDot, { backgroundColor: Colors.carbs }]} />
            <Text style={styles.macroName}>Karbonhidrat</Text>
            <Text style={[styles.macroValue, { color: Colors.carbs }]}>{carbs}g</Text>
          </View>
          <Slider
            style={styles.slider}
            minimumValue={50}
            maximumValue={400}
            step={5}
            value={carbs}
            onValueChange={(val) => setCarbs(Math.round(val))}
            minimumTrackTintColor={Colors.carbs}
            maximumTrackTintColor={Colors.border}
            thumbTintColor={Colors.carbs}
          />
          <View style={styles.macroFooter}>
            <Text style={styles.macroCalorie}>{carbs * 4} kcal</Text>
            <Text style={styles.macroPercent}>%{carbsPercent}</Text>
          </View>
        </View>

        {/* Yağ */}
        <View style={styles.macroCard}>
          <View style={styles.macroHeader}>
            <View style={[styles.macroDot, { backgroundColor: Colors.fat }]} />
            <Text style={styles.macroName}>Yağ</Text>
            <Text style={[styles.macroValue, { color: Colors.fat }]}>{fat}g</Text>
          </View>
          <Slider
            style={styles.slider}
            minimumValue={20}
            maximumValue={150}
            step={5}
            value={fat}
            onValueChange={(val) => setFat(Math.round(val))}
            minimumTrackTintColor={Colors.fat}
            maximumTrackTintColor={Colors.border}
            thumbTintColor={Colors.fat}
          />
          <View style={styles.macroFooter}>
            <Text style={styles.macroCalorie}>{fat * 9} kcal</Text>
            <Text style={styles.macroPercent}>%{fatPercent}</Text>
          </View>
        </View>

        {/* Makro Dağılım Bar */}
        <View style={styles.distributionSection}>
          <Text style={styles.distributionTitle}>Makro Dağılımı</Text>
          <View style={styles.distributionBar}>
            <View
              style={[
                styles.distributionSegment,
                { flex: proteinPercent, backgroundColor: Colors.protein, borderTopLeftRadius: 8, borderBottomLeftRadius: 8 },
              ]}
            />
            <View
              style={[
                styles.distributionSegment,
                { flex: carbsPercent, backgroundColor: Colors.carbs },
              ]}
            />
            <View
              style={[
                styles.distributionSegment,
                { flex: fatPercent, backgroundColor: Colors.fat, borderTopRightRadius: 8, borderBottomRightRadius: 8 },
              ]}
            />
          </View>
          <View style={styles.distributionLegend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: Colors.protein }]} />
              <Text style={styles.legendText}>Protein %{proteinPercent}</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: Colors.carbs }]} />
              <Text style={styles.legendText}>Karb %{carbsPercent}</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: Colors.fat }]} />
              <Text style={styles.legendText}>Yağ %{fatPercent}</Text>
            </View>
          </View>
        </View>

        {/* Toplam Kalori Uyarısı */}
        <View style={[styles.totalCard, !calorieMatch && styles.totalCardWarning]}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Makrolardan toplam</Text>
            <Text style={[styles.totalValue, !calorieMatch && styles.totalValueWarning]}>
              {calculatedCalories.toLocaleString('tr-TR')} kcal
            </Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Kalori hedefi</Text>
            <Text style={styles.totalTarget}>{calories.toLocaleString('tr-TR')} kcal</Text>
          </View>
          {!calorieMatch && (
            <View style={styles.warningRow}>
              <Text style={styles.warningText}>
                ⚠️ Makro toplamı ile kalori hedefi arasında {calorieDiff} kcal fark var
              </Text>
            </View>
          )}
        </View>

        {/* Kaydet Butonu */}
        <TouchableOpacity
          style={[styles.saveButton, !hasChanges && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={!hasChanges || isSaving}
          activeOpacity={0.7}
        >
          {isSaving ? (
            <ActivityIndicator color={Colors.white} size="small" />
          ) : (
            <Text style={styles.saveButtonText}>
              {hasChanges ? '💾 Kaydet' : '✓ Güncel'}
            </Text>
          )}
        </TouchableOpacity>

        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Hedef Seçim Modal */}
      <Modal visible={showGoalModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Hedefini Seç</Text>
            <Text style={styles.modalSubtitle}>
              Hedefe göre kalori ve makrolar otomatik hesaplanır
            </Text>

            {GOAL_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option.key}
                style={[
                  styles.goalOption,
                  goal === option.key && styles.goalOptionActive,
                ]}
                onPress={() => handleGoalChange(option.key)}
                activeOpacity={0.7}
              >
                <Text style={styles.goalOptionIcon}>{option.icon}</Text>
                <Text
                  style={[
                    styles.goalOptionLabel,
                    goal === option.key && styles.goalOptionLabelActive,
                  ]}
                >
                  {option.label}
                </Text>
                {goal === option.key && <Text style={styles.goalOptionCheck}>✓</Text>}
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={styles.modalCancelButton}
              onPress={() => setShowGoalModal(false)}
            >
              <Text style={styles.modalCancelText}>İptal</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Sıfırla Modal */}
      <Modal visible={showResetModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalResetIcon}>🔄</Text>
            <Text style={styles.modalTitle}>Hedefleri Sıfırla</Text>
            <Text style={styles.modalSubtitle}>
              Hedefler mevcut bilgilerinize (kilo, boy, yaş, aktivite seviyesi) göre
              yeniden hesaplansın mı?
            </Text>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalButtonCancel}
                onPress={() => setShowResetModal(false)}
              >
                <Text style={styles.modalButtonCancelText}>İptal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalButtonConfirm} onPress={handleReset}>
                <Text style={styles.modalButtonConfirmText}>Hesapla</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Toast */}
      {toastMessage && (
        <Animated.View style={[styles.toast, { opacity: toastOpacity }]}>
          <Text style={styles.toastText}>{toastMessage}</Text>
        </Animated.View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    fontSize: 22,
    color: Colors.text,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  resetButton: {
    padding: 8,
  },
  resetButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
  },

  content: {
    flex: 1,
    padding: 16,
  },

  // Hedef Tipi Kartı
  goalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.primary + '10',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: Colors.primary + '30',
  },
  goalCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  goalCardIcon: {
    fontSize: 32,
  },
  goalCardLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  goalCardValue: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
  },
  goalCardArrow: {
    fontSize: 24,
    color: Colors.textSecondary,
  },

  // Kalori Bölümü
  calorieSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 12,
  },
  calorieCard: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    paddingVertical: 20,
    marginBottom: 8,
  },
  calorieValue: {
    fontSize: 42,
    fontWeight: '800',
    color: Colors.text,
  },
  calorieUnit: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginLeft: 6,
  },

  // Slider
  slider: {
    width: '100%',
    height: 40,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  sliderLabel: {
    fontSize: 11,
    color: Colors.textLight,
  },

  // Makro Kartları
  macroCard: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
  },
  macroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  macroDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  macroName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
  },
  macroValue: {
    fontSize: 20,
    fontWeight: '800',
  },
  macroFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    marginTop: -2,
  },
  macroCalorie: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  macroPercent: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },

  // Dağılım Bar
  distributionSection: {
    marginTop: 12,
    marginBottom: 20,
  },
  distributionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 10,
  },
  distributionBar: {
    flexDirection: 'row',
    height: 14,
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 10,
  },
  distributionSegment: {
    height: '100%',
  },
  distributionLegend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '500',
  },

  // Toplam Kalori Kartı
  totalCard: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  totalCardWarning: {
    borderColor: Colors.warning + '60',
    backgroundColor: Colors.warning + '08',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  totalLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  totalValue: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
  totalValueWarning: {
    color: Colors.warning,
  },
  totalTarget: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.primary,
  },
  warningRow: {
    marginTop: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.warning + '30',
  },
  warningText: {
    fontSize: 13,
    color: Colors.warning,
    lineHeight: 18,
  },

  // Kaydet Butonu
  saveButton: {
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 8,
  },
  saveButtonDisabled: {
    backgroundColor: Colors.textLight,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.white,
  },

  bottomSpacing: {
    height: 30,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: Colors.background,
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 340,
  },
  modalResetIcon: {
    fontSize: 36,
    textAlign: 'center',
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 6,
  },
  modalSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },

  // Hedef Seçenekleri
  goalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  goalOptionActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '10',
  },
  goalOptionIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  goalOptionLabel: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  goalOptionLabelActive: {
    color: Colors.primaryDark,
  },
  goalOptionCheck: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.primary,
  },

  modalCancelButton: {
    marginTop: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textSecondary,
  },

  // Sıfırla Modal Butonlar
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButtonCancel: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  modalButtonCancelText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
  },
  modalButtonConfirm: {
    flex: 1,
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  modalButtonConfirmText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.white,
  },

  // Toast
  toast: {
    position: 'absolute',
    bottom: 100,
    left: 20,
    right: 20,
    backgroundColor: Colors.text,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  toastText: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '600',
  },
});
