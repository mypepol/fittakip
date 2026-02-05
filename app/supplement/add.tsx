import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { useSupplementStore } from '../../src/stores/supplementStore';

// Saat seçenekleri oluştur
const generateTimeOptions = () => {
  const times: string[] = [];
  for (let h = 0; h < 24; h++) {
    for (let m = 0; m < 60; m += 30) {
      const hour = h.toString().padStart(2, '0');
      const minute = m.toString().padStart(2, '0');
      times.push(`${hour}:${minute}`);
    }
  }
  return times;
};

const TIME_OPTIONS = generateTimeOptions();

export default function AddSupplementScreen() {
  const router = useRouter();
  const { addSupplement, isLoading } = useSupplementStore();

  const [name, setName] = useState('');
  const [stock, setStock] = useState('');
  const [dailyAmount, setDailyAmount] = useState('1');
  const [reminderTime, setReminderTime] = useState('09:00');
  const [stockWarningDays, setStockWarningDays] = useState('7');
  const [error, setError] = useState<string | null>(null);
  const [showTimePicker, setShowTimePicker] = useState(false);

  // Popüler supplementler
  const popularSupplements = [
    'Whey Protein',
    'Kreatin',
    'BCAA',
    'Omega-3',
    'Multivitamin',
    'D Vitamini',
    'Çinko',
    'Magnezyum',
    'Pre-Workout',
    'Glutamin',
  ];

  // Hızlı seçim
  const handleQuickSelect = (supplementName: string) => {
    setName(supplementName);
  };

  // Kaydet
  const handleSave = async () => {
    // Validasyon
    if (!name.trim()) {
      setError('Supplement adı gerekli');
      return;
    }

    if (!stock || parseInt(stock) < 0) {
      setError('Geçerli bir stok miktarı girin');
      return;
    }

    setError(null);

    try {
      await addSupplement({
        name: name.trim(),
        stock: parseInt(stock) || 0,
        daily_amount: parseInt(dailyAmount) || 1,
        reminder_time: reminderTime,
        stock_warning_days: parseInt(stockWarningDays) || 7,
      });

      router.back();
    } catch (e) {
      setError('Kaydedilemedi. Tekrar deneyin.');
    }
  };

  // Geri dön
  const handleClose = () => {
    router.back();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Supplement Ekle</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Popüler Supplementler */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>⚡ Hızlı Seçim</Text>
            <View style={styles.quickSelectGrid}>
              {popularSupplements.map((supp, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.quickSelectItem,
                    name === supp && styles.quickSelectItemActive
                  ]}
                  onPress={() => handleQuickSelect(supp)}
                >
                  <Text style={[
                    styles.quickSelectText,
                    name === supp && styles.quickSelectTextActive
                  ]}>
                    {supp}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* İsim */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Supplement Adı *</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Örn: Whey Protein"
              placeholderTextColor={Colors.textSecondary}
              value={name}
              onChangeText={setName}
            />
          </View>

          {/* Stok */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Mevcut Stok (adet/ölçek) *</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Örn: 30"
              placeholderTextColor={Colors.textSecondary}
              value={stock}
              onChangeText={setStock}
              keyboardType="number-pad"
            />
            <Text style={styles.inputHint}>
              Kaç porsiyon/tablet/ölçek kaldığını girin
            </Text>
          </View>

          {/* Günlük Kullanım */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Günlük Kullanım</Text>
            <View style={styles.counterContainer}>
              <TouchableOpacity
                style={styles.counterButton}
                onPress={() => {
                  const val = parseInt(dailyAmount) || 1;
                  if (val > 1) setDailyAmount(String(val - 1));
                }}
              >
                <Text style={styles.counterButtonText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.counterValue}>{dailyAmount}</Text>
              <TouchableOpacity
                style={styles.counterButton}
                onPress={() => {
                  const val = parseInt(dailyAmount) || 1;
                  setDailyAmount(String(val + 1));
                }}
              >
                <Text style={styles.counterButtonText}>+</Text>
              </TouchableOpacity>
              <Text style={styles.counterUnit}>adet/gün</Text>
            </View>
          </View>

          {/* Hatırlatma Saati */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Hatırlatma Saati</Text>
            <TouchableOpacity
              style={styles.timePickerButton}
              onPress={() => setShowTimePicker(true)}
            >
              <Text style={styles.timePickerIcon}>⏰</Text>
              <Text style={styles.timePickerText}>{reminderTime}</Text>
              <Text style={styles.timePickerArrow}>›</Text>
            </TouchableOpacity>
          </View>

          {/* Stok Uyarısı */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Stok Uyarısı</Text>
            <View style={styles.warningOptions}>
              {['3', '5', '7', '14'].map((days) => (
                <TouchableOpacity
                  key={days}
                  style={[
                    styles.warningOption,
                    stockWarningDays === days && styles.warningOptionActive
                  ]}
                  onPress={() => setStockWarningDays(days)}
                >
                  <Text style={[
                    styles.warningOptionText,
                    stockWarningDays === days && styles.warningOptionTextActive
                  ]}>
                    {days} gün
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.inputHint}>
              Stok bu kadar güne düşünce uyarı alırsın
            </Text>
          </View>

          {/* Hata Mesajı */}
          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>❌ {error}</Text>
            </View>
          )}

          {/* Kaydet Butonu */}
          <TouchableOpacity
            style={[
              styles.saveButton,
              (!name.trim() || !stock) && styles.saveButtonDisabled
            ]}
            onPress={handleSave}
            disabled={isLoading || !name.trim() || !stock}
          >
            {isLoading ? (
              <ActivityIndicator color={Colors.white} />
            ) : (
              <>
                <Text style={styles.saveButtonIcon}>💊</Text>
                <Text style={styles.saveButtonText}>Supplement Ekle</Text>
              </>
            )}
          </TouchableOpacity>

          <View style={styles.bottomSpacer} />
        </ScrollView>

        {/* Time Picker Modal */}
        <Modal
          visible={showTimePicker}
          transparent
          animationType="slide"
          onRequestClose={() => setShowTimePicker(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Saat Seç</Text>
                <TouchableOpacity onPress={() => setShowTimePicker(false)}>
                  <Text style={styles.modalClose}>Tamam</Text>
                </TouchableOpacity>
              </View>
              <ScrollView style={styles.timeList}>
                {TIME_OPTIONS.map((time) => (
                  <TouchableOpacity
                    key={time}
                    style={[
                      styles.timeOption,
                      reminderTime === time && styles.timeOptionActive
                    ]}
                    onPress={() => {
                      setReminderTime(time);
                      setShowTimePicker(false);
                    }}
                  >
                    <Text style={[
                      styles.timeOptionText,
                      reminderTime === time && styles.timeOptionTextActive
                    ]}>
                      {time}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        </Modal>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  keyboardView: {
    flex: 1,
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
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    fontSize: 20,
    color: Colors.text,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  placeholder: {
    width: 36,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  quickSelectGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  quickSelectItem: {
    backgroundColor: Colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    margin: 4,
  },
  quickSelectItemActive: {
    backgroundColor: Colors.primary,
  },
  quickSelectText: {
    fontSize: 14,
    color: Colors.text,
  },
  quickSelectTextActive: {
    color: Colors.white,
    fontWeight: '600',
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: Colors.text,
  },
  inputHint: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 6,
  },
  counterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  counterButton: {
    width: 44,
    height: 44,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterButtonText: {
    fontSize: 24,
    color: Colors.text,
    fontWeight: '300',
  },
  counterValue: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
    marginHorizontal: 20,
    minWidth: 30,
    textAlign: 'center',
  },
  counterUnit: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginLeft: 8,
  },
  timePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
  },
  timePickerIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  timePickerText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  timePickerArrow: {
    fontSize: 20,
    color: Colors.textSecondary,
  },
  warningOptions: {
    flexDirection: 'row',
    gap: 10,
  },
  warningOption: {
    flex: 1,
    backgroundColor: Colors.surface,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  warningOptionActive: {
    backgroundColor: Colors.primary,
  },
  warningOptionText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.text,
  },
  warningOptionTextActive: {
    color: Colors.white,
  },
  errorContainer: {
    backgroundColor: Colors.error + '20',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  errorText: {
    color: Colors.error,
    fontSize: 14,
  },
  saveButton: {
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    marginTop: 10,
  },
  saveButtonDisabled: {
    backgroundColor: Colors.textSecondary,
  },
  saveButtonIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  saveButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  bottomSpacer: {
    height: 40,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '60%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  modalClose: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
  },
  timeList: {
    padding: 8,
  },
  timeOption: {
    padding: 16,
    borderRadius: 10,
    marginVertical: 2,
  },
  timeOptionActive: {
    backgroundColor: Colors.primary + '20',
  },
  timeOptionText: {
    fontSize: 18,
    color: Colors.text,
    textAlign: 'center',
  },
  timeOptionTextActive: {
    color: Colors.primary,
    fontWeight: '600',
  },
});
