import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Colors } from '../../theme/colors';

const { width } = Dimensions.get('window');

interface Supplement {
  id: string;
  name: string;
  reminder_time?: string;
  current_stock?: number;
  daily_amount?: number;
}

interface SupplementPopupProps {
  visible: boolean;
  supplement: Supplement | null;
  currentIndex: number;
  totalCount: number;
  onTake: () => void;
  onSkip: () => void;
  onClose: () => void;
}

export const SupplementPopup: React.FC<SupplementPopupProps> = ({
  visible,
  supplement,
  currentIndex,
  totalCount,
  onTake,
  onSkip,
  onClose,
}) => {
  if (!supplement) return null;

  const progress = ((currentIndex + 1) / totalCount) * 100;

  const formatTime = (time?: string) => {
    if (!time) return '';
    return time.substring(0, 5); // HH:MM
  };

  const getStockStatus = () => {
    if (!supplement.current_stock || !supplement.daily_amount) return null;
    const daysLeft = Math.floor(supplement.current_stock / supplement.daily_amount);

    if (daysLeft <= 3) {
      return { text: `⚠️ Son ${daysLeft} gün!`, color: Colors.error };
    }
    if (daysLeft <= 7) {
      return { text: `📦 ${daysLeft} günlük stok`, color: Colors.warning };
    }
    return { text: `📦 ${daysLeft} günlük stok`, color: Colors.textSecondary };
  };

  const stockStatus = getStockStatus();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Progress Bar */}
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${progress}%` }]} />
            </View>
            <Text style={styles.progressText}>
              {currentIndex + 1} / {totalCount}
            </Text>
          </View>

          {/* Supplement Bilgisi */}
          <View style={styles.content}>
            <Text style={styles.emoji}>💊</Text>
            <Text style={styles.title}>{supplement.name}</Text>

            {supplement.reminder_time && (
              <Text style={styles.time}>
                ⏰ {formatTime(supplement.reminder_time)}
              </Text>
            )}

            {supplement.daily_amount && (
              <Text style={styles.amount}>
                Günlük: {supplement.daily_amount} adet
              </Text>
            )}

            {stockStatus && (
              <Text style={[styles.stock, { color: stockStatus.color }]}>
                {stockStatus.text}
              </Text>
            )}
          </View>

          {/* Butonlar */}
          <View style={styles.buttons}>
            <TouchableOpacity
              style={[styles.button, styles.takeButton]}
              onPress={onTake}
            >
              <Text style={styles.takeButtonText}>✅ Aldım</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.skipButton]}
              onPress={onSkip}
            >
              <Text style={styles.skipButtonText}>❌ Almadım</Text>
            </TouchableOpacity>
          </View>

          {/* Sonra hatırlat */}
          <TouchableOpacity style={styles.laterButton} onPress={onClose}>
            <Text style={styles.laterButtonText}>Sonra hatırlat</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    backgroundColor: Colors.background,
    borderRadius: 20,
    padding: 24,
    width: width - 40,
    maxWidth: 400,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: Colors.surface,
    borderRadius: 3,
    overflow: 'hidden',
    marginRight: 10,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  content: {
    alignItems: 'center',
    marginBottom: 24,
  },
  emoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  time: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  amount: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  stock: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  takeButton: {
    backgroundColor: Colors.primary,
  },
  takeButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  skipButton: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  skipButtonText: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  laterButton: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  laterButtonText: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
});
