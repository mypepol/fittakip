import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Linking,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '../../src/theme/colors';

// ─── Storage Keys ───
const STORAGE_KEYS = {
  BREAKFAST: '@notifications/meals_breakfast',
  LUNCH: '@notifications/meals_lunch',
  DINNER: '@notifications/meals_dinner',
  SUPPLEMENT_TIME: '@notifications/supplements_time',
  SUPPLEMENT_STOCK: '@notifications/supplements_stock',
  WEEKLY_SUMMARY: '@notifications/weekly',
  WEIGHT: '@notifications/weight',
} as const;

// ─── Default Values ───
const DEFAULTS: Record<string, boolean> = {
  [STORAGE_KEYS.BREAKFAST]: true,
  [STORAGE_KEYS.LUNCH]: true,
  [STORAGE_KEYS.DINNER]: true,
  [STORAGE_KEYS.SUPPLEMENT_TIME]: true,
  [STORAGE_KEYS.SUPPLEMENT_STOCK]: true,
  [STORAGE_KEYS.WEEKLY_SUMMARY]: true,
  [STORAGE_KEYS.WEIGHT]: true,
};

export default function NotificationsScreen() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [checkingPermission, setCheckingPermission] = useState(false);

  // Switch durumları
  const [breakfast, setBreakfast] = useState(true);
  const [lunch, setLunch] = useState(true);
  const [dinner, setDinner] = useState(true);
  const [supplementTime, setSupplementTime] = useState(true);
  const [supplementStock, setSupplementStock] = useState(true);
  const [weeklySummary, setWeeklySummary] = useState(true);
  const [weight, setWeight] = useState(true);

  // ─── Izin Kontrolu ───
  const checkPermission = useCallback(async () => {
    try {
      const { status } = await Notifications.getPermissionsAsync();
      setPermissionGranted(status === 'granted');
    } catch (error) {
      console.error('Permission check error:', error);
    }
  }, []);

  // ─── Izin Iste ───
  const requestPermission = async () => {
    setCheckingPermission(true);
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status === 'granted') {
        setPermissionGranted(true);
      } else {
        // Ayarlara yonlendir
        if (Platform.OS === 'ios') {
          Linking.openURL('app-settings:');
        } else {
          Linking.openSettings();
        }
      }
    } catch (error) {
      console.error('Permission request error:', error);
    } finally {
      setCheckingPermission(false);
    }
  };

  // ─── AsyncStorage'dan Oku ───
  const loadSettings = async () => {
    try {
      const keys = Object.values(STORAGE_KEYS);
      const results = await AsyncStorage.multiGet(keys);

      const settings: Record<string, boolean> = {};
      results.forEach(([key, value]) => {
        settings[key] = value !== null ? JSON.parse(value) : DEFAULTS[key];
      });

      setBreakfast(settings[STORAGE_KEYS.BREAKFAST]);
      setLunch(settings[STORAGE_KEYS.LUNCH]);
      setDinner(settings[STORAGE_KEYS.DINNER]);
      setSupplementTime(settings[STORAGE_KEYS.SUPPLEMENT_TIME]);
      setSupplementStock(settings[STORAGE_KEYS.SUPPLEMENT_STOCK]);
      setWeeklySummary(settings[STORAGE_KEYS.WEEKLY_SUMMARY]);
      setWeight(settings[STORAGE_KEYS.WEIGHT]);
    } catch (error) {
      console.error('Load settings error:', error);
    }
  };

  // ─── AsyncStorage'a Kaydet ───
  const saveSetting = async (key: string, value: boolean) => {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Save setting error:', error);
    }
  };

  // ─── Toggle Handler ───
  const handleToggle = (
    key: string,
    setter: React.Dispatch<React.SetStateAction<boolean>>,
    newValue: boolean,
  ) => {
    setter(newValue);
    saveSetting(key, newValue);
  };

  // ─── Ilk Yukleme ───
  useEffect(() => {
    const init = async () => {
      await checkPermission();
      await loadSettings();
      setLoading(false);
    };
    init();
  }, [checkPermission]);

  const handleBack = () => {
    router.back();
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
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
        <Text style={styles.headerTitle}>Bildirimler</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* ─── Izin Durumu ─── */}
        <View style={[
          styles.permissionCard,
          permissionGranted ? styles.permissionGranted : styles.permissionDenied,
        ]}>
          <View style={styles.permissionInfo}>
            <Text style={styles.permissionIcon}>
              {permissionGranted ? '\u2705' : '\u274C'}
            </Text>
            <Text style={[
              styles.permissionText,
              permissionGranted ? styles.permissionTextGranted : styles.permissionTextDenied,
            ]}>
              {permissionGranted ? 'Bildirimler acik' : 'Bildirimler kapali'}
            </Text>
          </View>
          {!permissionGranted && (
            <TouchableOpacity
              style={styles.permissionButton}
              onPress={requestPermission}
              disabled={checkingPermission}
            >
              {checkingPermission ? (
                <ActivityIndicator color={Colors.white} size="small" />
              ) : (
                <Text style={styles.permissionButtonText}>Izin Ver</Text>
              )}
            </TouchableOpacity>
          )}
        </View>

        {/* ─── Gunluk Hatirlatmalar ─── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{'\uD83D\uDCCA'} Gunluk Hatirlatmalar</Text>
          <View style={styles.sectionCard}>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>Kahvalti hatirlatmasi</Text>
                <Text style={styles.settingTime}>{'\u23F0'} 08:00</Text>
              </View>
              <Switch
                value={breakfast}
                onValueChange={(v) => handleToggle(STORAGE_KEYS.BREAKFAST, setBreakfast, v)}
                trackColor={{ false: Colors.border, true: Colors.primary + '60' }}
                thumbColor={breakfast ? Colors.primary : Colors.textLight}
              />
            </View>

            <View style={styles.settingDivider} />

            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>Ogle hatirlatmasi</Text>
                <Text style={styles.settingTime}>{'\u23F0'} 12:00</Text>
              </View>
              <Switch
                value={lunch}
                onValueChange={(v) => handleToggle(STORAGE_KEYS.LUNCH, setLunch, v)}
                trackColor={{ false: Colors.border, true: Colors.primary + '60' }}
                thumbColor={lunch ? Colors.primary : Colors.textLight}
              />
            </View>

            <View style={styles.settingDivider} />

            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>Aksam hatirlatmasi</Text>
                <Text style={styles.settingTime}>{'\u23F0'} 19:00</Text>
              </View>
              <Switch
                value={dinner}
                onValueChange={(v) => handleToggle(STORAGE_KEYS.DINNER, setDinner, v)}
                trackColor={{ false: Colors.border, true: Colors.primary + '60' }}
                thumbColor={dinner ? Colors.primary : Colors.textLight}
              />
            </View>
          </View>
        </View>

        {/* ─── Supplement Hatirlatmalari ─── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{'\uD83D\uDC8A'} Supplement Hatirlatmalari</Text>
          <View style={styles.sectionCard}>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>Supplement saatlerinde bildir</Text>
                <Text style={styles.settingDesc}>Her supplementin hatirlatma saatinde bildirim gonder</Text>
              </View>
              <Switch
                value={supplementTime}
                onValueChange={(v) => handleToggle(STORAGE_KEYS.SUPPLEMENT_TIME, setSupplementTime, v)}
                trackColor={{ false: Colors.border, true: Colors.primary + '60' }}
                thumbColor={supplementTime ? Colors.primary : Colors.textLight}
              />
            </View>

            <View style={styles.settingDivider} />

            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>Stok azalinca bildir</Text>
                <Text style={styles.settingDesc}>Stok uyari seviyesine dusunce hatirlatma gonder</Text>
              </View>
              <Switch
                value={supplementStock}
                onValueChange={(v) => handleToggle(STORAGE_KEYS.SUPPLEMENT_STOCK, setSupplementStock, v)}
                trackColor={{ false: Colors.border, true: Colors.primary + '60' }}
                thumbColor={supplementStock ? Colors.primary : Colors.textLight}
              />
            </View>
          </View>
        </View>

        {/* ─── Haftalik Ozet ─── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{'\uD83D\uDCC8'} Haftalik Ozet</Text>
          <View style={styles.sectionCard}>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>Pazar gunu ozet gonder</Text>
                <Text style={styles.settingTime}>{'\u23F0'} 20:00</Text>
              </View>
              <Switch
                value={weeklySummary}
                onValueChange={(v) => handleToggle(STORAGE_KEYS.WEEKLY_SUMMARY, setWeeklySummary, v)}
                trackColor={{ false: Colors.border, true: Colors.primary + '60' }}
                thumbColor={weeklySummary ? Colors.primary : Colors.textLight}
              />
            </View>
          </View>
        </View>

        {/* ─── Kilo Takibi ─── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{'\u2696\uFE0F'} Kilo Takibi</Text>
          <View style={styles.sectionCard}>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>Pazartesi kilo hatirlatmasi</Text>
                <Text style={styles.settingTime}>{'\u23F0'} 09:00</Text>
              </View>
              <Switch
                value={weight}
                onValueChange={(v) => handleToggle(STORAGE_KEYS.WEIGHT, setWeight, v)}
                trackColor={{ false: Colors.border, true: Colors.primary + '60' }}
                thumbColor={weight ? Colors.primary : Colors.textLight}
              />
            </View>
          </View>
        </View>

        {/* ─── Alt Bilgi ─── */}
        <Text style={styles.footerText}>
          Bildirimleri tamamen kapatmak icin telefon ayarlarina git.
        </Text>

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
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  placeholder: {
    width: 44,
  },
  content: {
    flex: 1,
  },
  // ── Izin Karti ──
  permissionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    borderRadius: 16,
  },
  permissionGranted: {
    backgroundColor: Colors.success + '15',
  },
  permissionDenied: {
    backgroundColor: Colors.error + '15',
  },
  permissionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  permissionIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  permissionText: {
    fontSize: 15,
    fontWeight: '600',
  },
  permissionTextGranted: {
    color: Colors.success,
  },
  permissionTextDenied: {
    color: Colors.error,
  },
  permissionButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    minWidth: 80,
    alignItems: 'center',
  },
  permissionButtonText: {
    color: Colors.white,
    fontWeight: '600',
    fontSize: 14,
  },
  // ── Section ──
  section: {
    marginHorizontal: 16,
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  sectionCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    overflow: 'hidden',
  },
  // ── Setting Row ──
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  settingInfo: {
    flex: 1,
    marginRight: 12,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: Colors.text,
  },
  settingTime: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  settingDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
    lineHeight: 16,
  },
  settingDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginLeft: 16,
  },
  // ── Footer ──
  footerText: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginHorizontal: 32,
    marginTop: 32,
    lineHeight: 18,
  },
  bottomSpacer: {
    height: 40,
  },
});
