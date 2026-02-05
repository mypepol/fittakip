import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { mealsService } from '../../src/services/mealsService';
import { useUserStore } from '../../src/stores/userStore';

const DAYS_SHORT = ['Pzt', 'Sal', 'Car', 'Per', 'Cum', 'Cmt', 'Paz'];

interface DayData {
  date: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  goalMet: boolean;
  mealCount: number;
}

interface WeeklySummaryData {
  days: DayData[];
  average: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  targets: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  daysOnGoal: number;
}

export default function WeeklySummaryScreen() {
  const router = useRouter();
  const { profile } = useUserStore();

  const [isLoading, setIsLoading] = useState(true);
  const [summaryData, setSummaryData] = useState<WeeklySummaryData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadWeeklySummary();
  }, []);

  const loadWeeklySummary = async () => {
    try {
      setIsLoading(true);
      const data = await mealsService.getWeeklySummary();
      setSummaryData(data);
    } catch (err) {
      setError('Veriler yuklenemedi');
      console.error('Weekly summary error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  // Tarih araligini hesapla
  const getDateRange = () => {
    const today = new Date();
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - 6);

    const formatDate = (date: Date) => {
      const day = date.getDate();
      const months = ['Oca', 'Sub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Agu', 'Eyl', 'Eki', 'Kas', 'Ara'];
      return `${day} ${months[date.getMonth()]}`;
    };

    return `${formatDate(startDate)} - ${formatDate(today)}`;
  };

  // Motivasyon mesaji
  const getMotivationMessage = () => {
    if (!summaryData) return '';

    const daysOnGoal = summaryData.daysOnGoal;

    if (daysOnGoal >= 6) {
      return '\uD83C\uDFC6 Mukemmel bir hafta! Hedeflerine sadik kaldin, boyle devam!';
    } else if (daysOnGoal >= 4) {
      return '\uD83D\uDCAA Harika gidiyorsun! Biraz daha tutarlilik ile zirveye ulasirsin.';
    } else if (daysOnGoal >= 2) {
      return '\uD83D\uDCC8 Iyi bir baslangic! Gelecek hafta daha fazla gun hedefini tuttur.';
    } else {
      return '\uD83C\uDFAF Yeni haftada daha iyi olacak! Hedeflerine odaklan.';
    }
  };

  // Performans yuzdesi
  const getPerformancePercent = () => {
    if (!summaryData) return 0;
    return Math.round((summaryData.daysOnGoal / 7) * 100);
  };

  // Gun durumu ikonu
  const getDayIcon = (day: DayData) => {
    if (day.mealCount === 0) return '\u25CB';
    if (day.goalMet) return '\u25CF';
    return '\u25D0';
  };

  // Gun durumu rengi
  const getDayColor = (day: DayData) => {
    if (day.mealCount === 0) return Colors.textSecondary;
    if (day.goalMet) return Colors.success;
    return Colors.warning;
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Ozet hazirlaniyor...</Text>
      </SafeAreaView>
    );
  }

  if (error || !summaryData) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <Text style={styles.errorIcon}>{'\uD83D\uDE15'}</Text>
        <Text style={styles.errorText}>{error || 'Bir hata olustu'}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadWeeklySummary}>
          <Text style={styles.retryButtonText}>Tekrar Dene</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>{'\u2039'}</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Haftalik Ozet</Text>
          <Text style={styles.headerDate}>{getDateRange()}</Text>
        </View>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Streak */}
        <View style={styles.streakCard}>
          <Text style={styles.streakIcon}>{'\uD83D\uDD25'}</Text>
          <Text style={styles.streakValue}>{profile?.streak || 0} Gun</Text>
          <Text style={styles.streakLabel}>Mevcut Seri</Text>
        </View>

        {/* Performans Yuzdesi */}
        <View style={styles.performanceCard}>
          <View style={styles.performanceCircle}>
            <Text style={styles.performancePercent}>{getPerformancePercent()}%</Text>
            <Text style={styles.performanceLabel}>Basari</Text>
          </View>
          <View style={styles.performanceInfo}>
            <Text style={styles.performanceTitle}>
              {summaryData.daysOnGoal} / 7 Gun
            </Text>
            <Text style={styles.performanceSubtitle}>
              Hedefine ulastigin gunler
            </Text>
          </View>
        </View>

        {/* Gunluk Dagilim */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{'\uD83D\uDCC5'} Gunluk Dagilim</Text>
          <View style={styles.daysGrid}>
            {summaryData.days.map((day, index) => (
              <View key={day.date} style={styles.dayItem}>
                <Text style={styles.dayName}>{DAYS_SHORT[index]}</Text>
                <Text style={[styles.dayIcon, { color: getDayColor(day) }]}>
                  {getDayIcon(day)}
                </Text>
                <Text style={styles.dayCalories}>
                  {day.mealCount > 0 ? day.calories : '-'}
                </Text>
              </View>
            ))}
          </View>
          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <Text style={[styles.legendIcon, { color: Colors.success }]}>{'\u25CF'}</Text>
              <Text style={styles.legendText}>Hedef tuttu</Text>
            </View>
            <View style={styles.legendItem}>
              <Text style={[styles.legendIcon, { color: Colors.warning }]}>{'\u25D0'}</Text>
              <Text style={styles.legendText}>Kismen</Text>
            </View>
            <View style={styles.legendItem}>
              <Text style={[styles.legendIcon, { color: Colors.textSecondary }]}>{'\u25CB'}</Text>
              <Text style={styles.legendText}>Veri yok</Text>
            </View>
          </View>
        </View>

        {/* Kalori Ortalamasi */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{'\uD83D\uDCC8'} Kalori Ortalamasi</Text>
          <View style={styles.averageCard}>
            <View style={styles.averageMain}>
              <Text style={styles.averageValue}>{summaryData.average.calories}</Text>
              <Text style={styles.averageUnit}>kcal / gun</Text>
            </View>
            <View style={styles.averageTarget}>
              <Text style={styles.averageTargetLabel}>Hedef:</Text>
              <Text style={styles.averageTargetValue}>{summaryData.targets.calories} kcal</Text>
            </View>
            <View style={styles.averageProgress}>
              <View
                style={[
                  styles.averageProgressFill,
                  {
                    width: `${Math.min((summaryData.average.calories / summaryData.targets.calories) * 100, 100)}%`,
                    backgroundColor:
                      summaryData.average.calories >= summaryData.targets.calories * 0.8 &&
                      summaryData.average.calories <= summaryData.targets.calories * 1.2
                        ? Colors.success
                        : Colors.warning,
                  },
                ]}
              />
            </View>
          </View>
        </View>

        {/* Makro Ortalamalari */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{'\uD83E\uDD57'} Makro Ortalamalari</Text>
          <View style={styles.macrosCard}>
            {/* Protein */}
            <View style={styles.macroItem}>
              <View style={styles.macroHeader}>
                <View style={[styles.macroDot, { backgroundColor: Colors.protein }]} />
                <Text style={styles.macroName}>Protein</Text>
              </View>
              <Text style={styles.macroValue}>{summaryData.average.protein}g</Text>
              <Text style={styles.macroTarget}>/ {summaryData.targets.protein}g</Text>
              <View style={styles.macroProgress}>
                <View
                  style={[
                    styles.macroProgressFill,
                    {
                      width: `${Math.min((summaryData.average.protein / summaryData.targets.protein) * 100, 100)}%`,
                      backgroundColor: Colors.protein,
                    },
                  ]}
                />
              </View>
            </View>

            {/* Karbonhidrat */}
            <View style={styles.macroItem}>
              <View style={styles.macroHeader}>
                <View style={[styles.macroDot, { backgroundColor: Colors.carbs }]} />
                <Text style={styles.macroName}>Karbonhidrat</Text>
              </View>
              <Text style={styles.macroValue}>{summaryData.average.carbs}g</Text>
              <Text style={styles.macroTarget}>/ {summaryData.targets.carbs}g</Text>
              <View style={styles.macroProgress}>
                <View
                  style={[
                    styles.macroProgressFill,
                    {
                      width: `${Math.min((summaryData.average.carbs / summaryData.targets.carbs) * 100, 100)}%`,
                      backgroundColor: Colors.carbs,
                    },
                  ]}
                />
              </View>
            </View>

            {/* Yag */}
            <View style={[styles.macroItem, { marginBottom: 0 }]}>
              <View style={styles.macroHeader}>
                <View style={[styles.macroDot, { backgroundColor: Colors.fat }]} />
                <Text style={styles.macroName}>Yag</Text>
              </View>
              <Text style={styles.macroValue}>{summaryData.average.fat}g</Text>
              <Text style={styles.macroTarget}>/ {summaryData.targets.fat}g</Text>
              <View style={styles.macroProgress}>
                <View
                  style={[
                    styles.macroProgressFill,
                    {
                      width: `${Math.min((summaryData.average.fat / summaryData.targets.fat) * 100, 100)}%`,
                      backgroundColor: Colors.fat,
                    },
                  ]}
                />
              </View>
            </View>
          </View>
        </View>

        {/* Motivasyon Mesaji */}
        <View style={styles.motivationCard}>
          <Text style={styles.motivationText}>{getMotivationMessage()}</Text>
        </View>

        {/* Paylas Butonu */}
        <TouchableOpacity style={styles.shareButton}>
          <Text style={styles.shareButtonIcon}>{'\uD83D\uDCE4'}</Text>
          <Text style={styles.shareButtonText}>Ozeti Paylas</Text>
        </TouchableOpacity>

        <View style={styles.bottomSpacer} />
      </ScrollView>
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
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
    padding: 24,
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryButtonText: {
    color: Colors.white,
    fontWeight: '600',
  },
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
    fontSize: 28,
    color: Colors.text,
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  headerDate: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  placeholder: {
    width: 44,
  },
  content: {
    flex: 1,
  },
  streakCard: {
    alignItems: 'center',
    paddingVertical: 24,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  streakIcon: {
    fontSize: 40,
    marginBottom: 8,
  },
  streakValue: {
    fontSize: 32,
    fontWeight: '800',
    color: Colors.text,
  },
  streakLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  performanceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    margin: 16,
    padding: 20,
    borderRadius: 20,
  },
  performanceCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primary + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 20,
  },
  performancePercent: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.primary,
  },
  performanceLabel: {
    fontSize: 11,
    color: Colors.primary,
  },
  performanceInfo: {
    flex: 1,
  },
  performanceTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.text,
  },
  performanceSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  daysGrid: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
  },
  dayItem: {
    flex: 1,
    alignItems: 'center',
  },
  dayName: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  dayIcon: {
    fontSize: 24,
    marginBottom: 6,
  },
  dayCalories: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 12,
    gap: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  legendText: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  averageCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
  },
  averageMain: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  averageValue: {
    fontSize: 36,
    fontWeight: '800',
    color: Colors.text,
  },
  averageUnit: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginLeft: 8,
  },
  averageTarget: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  averageTargetLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginRight: 4,
  },
  averageTargetValue: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  averageProgress: {
    height: 8,
    backgroundColor: Colors.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  averageProgressFill: {
    height: '100%',
    borderRadius: 4,
  },
  macrosCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
  },
  macroItem: {
    marginBottom: 16,
  },
  macroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  macroDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  macroName: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.text,
  },
  macroValue: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
  },
  macroTarget: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  macroProgress: {
    height: 6,
    backgroundColor: Colors.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  macroProgressFill: {
    height: '100%',
    borderRadius: 3,
  },
  motivationCard: {
    backgroundColor: Colors.primary + '15',
    marginHorizontal: 16,
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
  },
  motivationText: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.text,
    textAlign: 'center',
    lineHeight: 24,
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 14,
  },
  shareButtonIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  shareButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
  },
  bottomSpacer: {
    height: 40,
  },
});
