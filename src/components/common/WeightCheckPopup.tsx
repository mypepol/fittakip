import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { Colors } from '../../theme/colors';

interface WeightCheckPopupProps {
  visible: boolean;
  currentWeight: number | null;
  lastWeight: number | null;
  lastWeightDate: string | null;
  onSave: (weight: number) => void;
  onSkip: () => void;
}

export function WeightCheckPopup({
  visible,
  currentWeight,
  lastWeight,
  lastWeightDate,
  onSave,
  onSkip,
}: WeightCheckPopupProps) {
  const [weight, setWeight] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [changeInfo, setChangeInfo] = useState<{ value: string; isLoss: boolean; isGain: boolean } | null>(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Goruntuleme durumunda weight'i resetle
  useEffect(() => {
    if (visible) {
      setWeight(currentWeight ? String(currentWeight) : '');
      setSaving(false);
      setSaved(false);
      setChangeInfo(null);
      fadeAnim.setValue(0);
    }
  }, [visible, currentWeight]);

  // Kayit sonrasi otomatik kapat
  useEffect(() => {
    if (saved) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();

      const timer = setTimeout(() => {
        onSkip(); // popup'i kapat
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [saved]);

  // Son tartinin kac gun once oldugunu hesapla
  const getDaysAgo = () => {
    if (!lastWeightDate) return null;
    const last = new Date(lastWeightDate);
    const now = new Date();
    const diffMs = now.getTime() - last.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'Bugun';
    if (diffDays === 1) return '1 gun once';
    return `${diffDays} gun once`;
  };

  const handleSave = async () => {
    const numWeight = parseFloat(weight);
    if (isNaN(numWeight) || numWeight <= 0) return;

    setSaving(true);

    try {
      await onSave(numWeight);

      // Degisimi hesapla
      if (lastWeight) {
        const change = numWeight - lastWeight;
        setChangeInfo({
          value: Math.abs(change).toFixed(1),
          isLoss: change < 0,
          isGain: change > 0,
        });
      }

      setSaved(true);
    } catch (error) {
      console.error('Weight save error:', error);
    } finally {
      setSaving(false);
    }
  };

  const daysAgo = getDaysAgo();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onSkip}
    >
      <View style={styles.overlay}>
        <View style={styles.card}>
          {!saved ? (
            <>
              {/* Baslik */}
              <Text style={styles.icon}>{'\u2696\uFE0F'}</Text>
              <Text style={styles.title}>Haftalik Tarti</Text>
              <Text style={styles.subtitle}>Bu haftaki kilonuz?</Text>

              {/* Input */}
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.input}
                  value={weight}
                  onChangeText={setWeight}
                  keyboardType="decimal-pad"
                  placeholder={currentWeight ? String(currentWeight) : '75.0'}
                  placeholderTextColor={Colors.textLight}
                  autoFocus
                />
                <Text style={styles.unit}>kg</Text>
              </View>

              {/* Son kilo bilgisi */}
              {lastWeight && (
                <Text style={styles.lastWeight}>
                  Son: {lastWeight} kg{daysAgo ? ` (${daysAgo})` : ''}
                </Text>
              )}

              {/* Butonlar */}
              <View style={styles.buttons}>
                <TouchableOpacity style={styles.skipButton} onPress={onSkip}>
                  <Text style={styles.skipButtonText}>Atla</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.saveButton,
                    (!weight || saving) && styles.saveButtonDisabled,
                  ]}
                  onPress={handleSave}
                  disabled={!weight || saving}
                >
                  {saving ? (
                    <ActivityIndicator color={Colors.white} size="small" />
                  ) : (
                    <Text style={styles.saveButtonText}>Kaydet</Text>
                  )}
                </TouchableOpacity>
              </View>
            </>
          ) : (
            /* Kayit sonrasi geri bildirim */
            <Animated.View style={[styles.savedContainer, { opacity: fadeAnim }]}>
              {changeInfo ? (
                <>
                  <Text style={styles.savedIcon}>
                    {changeInfo.isLoss ? '\u2705' : changeInfo.isGain ? '\uD83D\uDCC8' : '\u2705'}
                  </Text>
                  <Text style={styles.savedText}>
                    {changeInfo.isLoss
                      ? `-${changeInfo.value} kg bu hafta!`
                      : changeInfo.isGain
                        ? `+${changeInfo.value} kg bu hafta`
                        : 'Kilo degismedi!'}
                  </Text>
                  <Text style={styles.savedSubtext}>
                    {changeInfo.isLoss
                      ? 'Harika gidiyorsun!'
                      : changeInfo.isGain
                        ? 'Hedefine odaklan!'
                        : 'Istikrarin devam ediyor!'}
                  </Text>
                </>
              ) : (
                <>
                  <Text style={styles.savedIcon}>{'\u2705'}</Text>
                  <Text style={styles.savedText}>Kaydedildi!</Text>
                  <Text style={styles.savedSubtext}>{weight} kg olarak guncellendi</Text>
                </>
              )}
            </Animated.View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: Colors.background,
    borderRadius: 24,
    padding: 28,
    width: '100%',
    maxWidth: 320,
    alignItems: 'center',
  },
  // ── Baslik ──
  icon: {
    fontSize: 48,
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 24,
  },
  // ── Input ──
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  input: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    fontSize: 32,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
    width: 140,
  },
  unit: {
    fontSize: 24,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginLeft: 12,
  },
  // ── Son kilo ──
  lastWeight: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 24,
  },
  // ── Butonlar ──
  buttons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  skipButton: {
    flex: 1,
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    backgroundColor: Colors.surface,
  },
  skipButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  saveButton: {
    flex: 1,
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    backgroundColor: Colors.primary,
  },
  saveButtonDisabled: {
    backgroundColor: Colors.textLight,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.white,
  },
  // ── Kayit Sonrasi ──
  savedContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  savedIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  savedText: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
  },
  savedSubtext: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
});
