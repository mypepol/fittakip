import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '../../theme/colors';

interface Supplement {
  id: string;
  name: string;
  reminder_time: string;
  taken: boolean | null;
  days_left: number;
  stock_warning: boolean;
}

interface SupplementsListProps {
  supplements: Supplement[];
  onSupplementPress?: (supplement: Supplement) => void;
}

const formatTime = (time: string) => {
  if (!time) return '';
  return time.slice(0, 5); // HH:MM
};

export const SupplementsList: React.FC<SupplementsListProps> = ({
  supplements,
  onSupplementPress
}) => {
  if (supplements.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.sectionTitle}>💊 Supplementler</Text>
        <Text style={styles.emptyText}>Henüz supplement eklenmedi</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>💊 Supplementler</Text>

      {supplements.map(supplement => (
        <TouchableOpacity
          key={supplement.id}
          style={styles.supplementRow}
          onPress={() => onSupplementPress && onSupplementPress(supplement)}
        >
          <View style={styles.supplementLeft}>
            <Text style={styles.statusIcon}>
              {supplement.taken === true ? '✅' :
               supplement.taken === false ? '❌' : '⏰'}
            </Text>
            <View>
              <Text style={styles.supplementName}>{supplement.name}</Text>
              {supplement.stock_warning && (
                <Text style={styles.warningText}>
                  ⚠️ {supplement.days_left} gün kaldı
                </Text>
              )}
            </View>
          </View>
          <Text style={styles.reminderTime}>
            {formatTime(supplement.reminder_time)}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 100, // Alt navigasyon için boşluk
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    paddingVertical: 20,
  },
  supplementRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  supplementLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIcon: {
    fontSize: 18,
    marginRight: 12,
  },
  supplementName: {
    fontSize: 15,
    fontWeight: '500',
    color: Colors.text,
  },
  warningText: {
    fontSize: 12,
    color: Colors.warning,
    marginTop: 2,
  },
  reminderTime: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
});
