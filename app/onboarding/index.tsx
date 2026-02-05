import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { useUserStore } from '../../src/stores/userStore';

// Toplam adım sayısı
const TOTAL_STEPS = 4;

// Hedef seçenekleri
const GOALS = [
  { id: 'lose', icon: '🔥', title: 'Yağ Yakımı', subtitle: 'Kilo vermek istiyorum' },
  { id: 'gain', icon: '💪', title: 'Kas Yapımı', subtitle: 'Kilo almak istiyorum' },
  { id: 'maintain', icon: '⚖️', title: 'Kilo Koruma', subtitle: 'Kilomu korumak istiyorum' },
];

// Aktivite seviyeleri
const ACTIVITY_LEVELS = [
  { id: 'sedentary', icon: '🪑', title: 'Hareketsiz', subtitle: 'Masa başı iş, egzersiz yok', multiplier: 1.2 },
  { id: 'light', icon: '🚶', title: 'Az Hareketli', subtitle: 'Hafif egzersiz, haftada 1-3 gün', multiplier: 1.375 },
  { id: 'moderate', icon: '🏃', title: 'Orta Aktif', subtitle: 'Orta egzersiz, haftada 3-5 gün', multiplier: 1.55 },
  { id: 'active', icon: '🏋️', title: 'Aktif', subtitle: 'Yoğun egzersiz, haftada 6-7 gün', multiplier: 1.725 },
  { id: 'very_active', icon: '🔥', title: 'Çok Aktif', subtitle: 'Çok yoğun egzersiz veya fiziksel iş', multiplier: 1.9 },
];

// Cinsiyet seçenekleri
const GENDERS = [
  { id: 'male', icon: '👨', title: 'Erkek' },
  { id: 'female', icon: '👩', title: 'Kadın' },
  { id: 'other', icon: '👤', title: 'Diğer' },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { updateProfile } = useUserStore();

  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  // Form state
  const [goal, setGoal] = useState<string>('');
  const [gender, setGender] = useState<string>('');
  const [birthYear, setBirthYear] = useState<string>('');
  const [height, setHeight] = useState<string>('');
  const [weight, setWeight] = useState<string>('');
  const [targetWeight, setTargetWeight] = useState<string>('');
  const [activityLevel, setActivityLevel] = useState<string>('');

  // Kalori hesapla (Mifflin-St Jeor formülü)
  const calculateCalories = () => {
    const age = new Date().getFullYear() - parseInt(birthYear);
    const h = parseInt(height);
    const w = parseInt(weight);
    const tw = parseInt(targetWeight) || w;

    // BMR hesapla
    let bmr = 0;
    if (gender === 'male') {
      bmr = 10 * w + 6.25 * h - 5 * age + 5;
    } else {
      bmr = 10 * w + 6.25 * h - 5 * age - 161;
    }

    // Aktivite çarpanı
    const activity = ACTIVITY_LEVELS.find(a => a.id === activityLevel);
    const tdee = bmr * (activity?.multiplier || 1.55);

    // Hedefe göre kalori ayarla
    let dailyCalories = tdee;
    if (goal === 'lose') {
      dailyCalories = tdee - 500; // 500 kalori açık
    } else if (goal === 'gain') {
      dailyCalories = tdee + 300; // 300 kalori fazla
    }

    // Makro hesapla
    const protein = Math.round(w * 2); // kg başına 2g protein
    const fat = Math.round((dailyCalories * 0.25) / 9); // %25 yağdan
    const carbs = Math.round((dailyCalories - (protein * 4) - (fat * 9)) / 4);

    return {
      dailyCalories: Math.round(dailyCalories),
      protein,
      carbs,
      fat,
    };
  };

  // İleri git
  const handleNext = () => {
    if (currentStep < TOTAL_STEPS) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  // Geri git
  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Tamamla
  const handleComplete = async () => {
    setIsLoading(true);

    const { dailyCalories, protein, carbs, fat } = calculateCalories();
    const age = new Date().getFullYear() - parseInt(birthYear);

    try {
      await updateProfile({
        gender,
        birth_date: `${birthYear}-01-01`,
        height: parseInt(height),
        weight: parseFloat(weight),
        target_weight: parseFloat(targetWeight) || parseFloat(weight),
        activity_level: activityLevel,
        goal,
        daily_calories: dailyCalories,
        daily_protein: protein,
        daily_carbs: carbs,
        daily_fat: fat,
      });

      router.replace('/(tabs)');
    } catch (error) {
      console.error('Profile update error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Adım geçerli mi?
  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return !!goal;
      case 2:
        return !!gender && !!birthYear && !!height && !!weight;
      case 3:
        return !!activityLevel;
      case 4:
        return true; // Hedef kilo opsiyonel
      default:
        return false;
    }
  };

  // Adım içeriği render
  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>🎯 Hedefin Ne?</Text>
            <Text style={styles.stepSubtitle}>
              Sana özel kalori ve makro hedefleri belirleyelim
            </Text>

            <View style={styles.optionsContainer}>
              {GOALS.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.optionCard,
                    goal === item.id && styles.optionCardSelected
                  ]}
                  onPress={() => setGoal(item.id)}
                >
                  <Text style={styles.optionIcon}>{item.icon}</Text>
                  <View style={styles.optionTextContainer}>
                    <Text style={[
                      styles.optionTitle,
                      goal === item.id && styles.optionTitleSelected
                    ]}>
                      {item.title}
                    </Text>
                    <Text style={styles.optionSubtitle}>{item.subtitle}</Text>
                  </View>
                  {goal === item.id && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      case 2:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>📋 Kişisel Bilgiler</Text>
            <Text style={styles.stepSubtitle}>
              Kalori ihtiyacını hesaplamak için bilgilerine ihtiyacımız var
            </Text>

            {/* Cinsiyet */}
            <Text style={styles.inputLabel}>Cinsiyet</Text>
            <View style={styles.genderContainer}>
              {GENDERS.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.genderOption,
                    gender === item.id && styles.genderOptionSelected
                  ]}
                  onPress={() => setGender(item.id)}
                >
                  <Text style={styles.genderIcon}>{item.icon}</Text>
                  <Text style={[
                    styles.genderText,
                    gender === item.id && styles.genderTextSelected
                  ]}>
                    {item.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Doğum Yılı */}
            <Text style={styles.inputLabel}>Doğum Yılı</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Örn: 1995"
              placeholderTextColor={Colors.textSecondary}
              value={birthYear}
              onChangeText={setBirthYear}
              keyboardType="number-pad"
              maxLength={4}
            />

            {/* Boy */}
            <Text style={styles.inputLabel}>Boy (cm)</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Örn: 175"
              placeholderTextColor={Colors.textSecondary}
              value={height}
              onChangeText={setHeight}
              keyboardType="number-pad"
              maxLength={3}
            />

            {/* Kilo */}
            <Text style={styles.inputLabel}>Kilo (kg)</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Örn: 75"
              placeholderTextColor={Colors.textSecondary}
              value={weight}
              onChangeText={setWeight}
              keyboardType="decimal-pad"
              maxLength={5}
            />
          </View>
        );

      case 3:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>🏃 Aktivite Seviyesi</Text>
            <Text style={styles.stepSubtitle}>
              Günlük aktivite düzeyini seç
            </Text>

            <ScrollView style={styles.activityList} showsVerticalScrollIndicator={false}>
              {ACTIVITY_LEVELS.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.activityCard,
                    activityLevel === item.id && styles.activityCardSelected
                  ]}
                  onPress={() => setActivityLevel(item.id)}
                >
                  <Text style={styles.activityIcon}>{item.icon}</Text>
                  <View style={styles.activityTextContainer}>
                    <Text style={[
                      styles.activityTitle,
                      activityLevel === item.id && styles.activityTitleSelected
                    ]}>
                      {item.title}
                    </Text>
                    <Text style={styles.activitySubtitle}>{item.subtitle}</Text>
                  </View>
                  {activityLevel === item.id && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        );

      case 4:
        const { dailyCalories, protein, carbs, fat } = calculateCalories();
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>🎉 Hazırsın!</Text>
            <Text style={styles.stepSubtitle}>
              İşte sana özel günlük hedeflerin
            </Text>

            {/* Hedef Kilo (opsiyonel) */}
            <Text style={styles.inputLabel}>Hedef Kilo (opsiyonel)</Text>
            <TextInput
              style={styles.textInput}
              placeholder={`Şu anki: ${weight} kg`}
              placeholderTextColor={Colors.textSecondary}
              value={targetWeight}
              onChangeText={setTargetWeight}
              keyboardType="decimal-pad"
              maxLength={5}
            />

            {/* Hesaplanan Değerler */}
            <View style={styles.summaryCard}>
              <View style={styles.summaryMain}>
                <Text style={styles.summaryCalories}>{dailyCalories}</Text>
                <Text style={styles.summaryCaloriesLabel}>kcal / gün</Text>
              </View>

              <View style={styles.summaryMacros}>
                <View style={styles.summaryMacroItem}>
                  <View style={[styles.macroDot, { backgroundColor: Colors.protein }]} />
                  <Text style={styles.macroValue}>{protein}g</Text>
                  <Text style={styles.macroLabel}>Protein</Text>
                </View>
                <View style={styles.summaryMacroItem}>
                  <View style={[styles.macroDot, { backgroundColor: Colors.carbs }]} />
                  <Text style={styles.macroValue}>{carbs}g</Text>
                  <Text style={styles.macroLabel}>Karb</Text>
                </View>
                <View style={styles.summaryMacroItem}>
                  <View style={[styles.macroDot, { backgroundColor: Colors.fat }]} />
                  <Text style={styles.macroValue}>{fat}g</Text>
                  <Text style={styles.macroLabel}>Yağ</Text>
                </View>
              </View>
            </View>

            <Text style={styles.summaryNote}>
              💡 Bu değerleri daha sonra ayarlardan değiştirebilirsin
            </Text>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${(currentStep / TOTAL_STEPS) * 100}%` }
            ]}
          />
        </View>
        <Text style={styles.progressText}>
          {currentStep} / {TOTAL_STEPS}
        </Text>
      </View>

      {/* Content */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {renderStepContent()}
      </ScrollView>

      {/* Buttons */}
      <View style={styles.buttonContainer}>
        {currentStep > 1 && (
          <TouchableOpacity
            style={styles.backButton}
            onPress={handleBack}
          >
            <Text style={styles.backButtonText}>‹ Geri</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[
            styles.nextButton,
            !isStepValid() && styles.nextButtonDisabled,
            currentStep === 1 && styles.nextButtonFull
          ]}
          onPress={handleNext}
          disabled={!isStepValid() || isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color={Colors.white} />
          ) : (
            <Text style={styles.nextButtonText}>
              {currentStep === TOTAL_STEPS ? 'Başla!' : 'Devam'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: Colors.border,
    borderRadius: 3,
    marginRight: 12,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 3,
  },
  progressText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: 8,
  },
  stepSubtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: 32,
  },
  optionsContainer: {
    gap: 12,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '10',
  },
  optionIcon: {
    fontSize: 36,
    marginRight: 16,
  },
  optionTextContainer: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
  },
  optionTitleSelected: {
    color: Colors.primary,
  },
  optionSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  checkmark: {
    fontSize: 24,
    color: Colors.primary,
    fontWeight: '700',
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
    marginTop: 16,
  },
  textInput: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: Colors.text,
  },
  genderContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  genderOption: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  genderOptionSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '10',
  },
  genderIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  genderText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  genderTextSelected: {
    color: Colors.primary,
  },
  activityList: {
    flex: 1,
  },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  activityCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '10',
  },
  activityIcon: {
    fontSize: 28,
    marginRight: 14,
  },
  activityTextContainer: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 2,
  },
  activityTitleSelected: {
    color: Colors.primary,
  },
  activitySubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  summaryCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 24,
    marginTop: 24,
    alignItems: 'center',
  },
  summaryMain: {
    alignItems: 'center',
    marginBottom: 24,
  },
  summaryCalories: {
    fontSize: 56,
    fontWeight: '800',
    color: Colors.primary,
  },
  summaryCaloriesLabel: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  summaryMacros: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  summaryMacroItem: {
    alignItems: 'center',
  },
  macroDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginBottom: 6,
  },
  macroValue: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
  },
  macroLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  summaryNote: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingVertical: 16,
    gap: 12,
  },
  backButton: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    justifyContent: 'center',
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
  },
  nextButton: {
    flex: 1,
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextButtonFull: {
    flex: 1,
  },
  nextButtonDisabled: {
    backgroundColor: Colors.textSecondary,
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.white,
  },
});
