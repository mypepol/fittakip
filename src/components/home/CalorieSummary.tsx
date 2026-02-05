import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../theme/colors';

interface CalorieSummaryProps {
  consumed: number;
  target: number;
  protein: { consumed: number; target: number };
  carbs: { consumed: number; target: number };
  fat: { consumed: number; target: number };
}

export const CalorieSummary: React.FC<CalorieSummaryProps> = ({
  consumed,
  target,
  protein,
  carbs,
  fat,
}) => {
  const remaining = target - consumed;
  const percentage = Math.min((consumed / target) * 100, 100);

  return (
    <View style={styles.container}>
      {/* Ana kalori gösterimi */}
      <View style={styles.calorieMain}>
        <Text style={styles.consumedText}>{consumed}</Text>
        <View style={styles.divider} />
        <Text style={styles.targetText}>{target}</Text>
      </View>

      {/* Progress bar */}
      <View style={styles.progressContainer}>
        <View style={[styles.progressBar, { width: `${percentage}%` }]} />
      </View>

      {/* Kalan kalori */}
      <Text style={styles.remainingText}>
        {remaining > 0 ? `${remaining} kcal kaldı` : `${Math.abs(remaining)} kcal fazla`}
      </Text>

      {/* Makrolar */}
      <View style={styles.macrosContainer}>
        <View style={styles.macroItem}>
          <View style={[styles.macroDot, { backgroundColor: Colors.protein }]} />
          <Text style={styles.macroValue}>{protein.consumed}g</Text>
          <Text style={styles.macroLabel}>P</Text>
        </View>

        <View style={styles.macroItem}>
          <View style={[styles.macroDot, { backgroundColor: Colors.carbs }]} />
          <Text style={styles.macroValue}>{carbs.consumed}g</Text>
          <Text style={styles.macroLabel}>K</Text>
        </View>

        <View style={styles.macroItem}>
          <View style={[styles.macroDot, { backgroundColor: Colors.fat }]} />
          <Text style={styles.macroValue}>{fat.consumed}g</Text>
          <Text style={styles.macroLabel}>Y</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 16,
    marginTop: 16,
    alignItems: 'center',
  },
  calorieMain: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  consumedText: {
    fontSize: 42,
    fontWeight: '700',
    color: Colors.text,
  },
  divider: {
    width: 2,
    height: 30,
    backgroundColor: Colors.border,
    marginHorizontal: 12,
    transform: [{ rotate: '15deg' }],
  },
  targetText: {
    fontSize: 24,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  progressContainer: {
    width: '100%',
    height: 8,
    backgroundColor: Colors.border,
    borderRadius: 4,
    marginBottom: 8,
  },
  progressBar: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 4,
  },
  remainingText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 16,
  },
  macrosContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  macroItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  macroDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  macroValue: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginRight: 4,
  },
  macroLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
});
