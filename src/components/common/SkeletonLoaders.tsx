import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Skeleton } from './Skeleton';
import { Colors } from '../../theme/colors';

// ============ Ana Sayfa - Kalori Özeti ============
export const CalorieSummarySkeleton: React.FC = () => (
  <View style={styles.calorieCard}>
    {/* Kalori sayısı */}
    <View style={styles.calorieTop}>
      <Skeleton width={130} height={48} borderRadius={8} />
      <Skeleton width={60} height={16} borderRadius={4} style={{ marginTop: 6 }} />
    </View>

    {/* Progress bar */}
    <Skeleton width="100%" height={10} borderRadius={5} style={{ marginVertical: 16 }} />

    {/* Makro satırı */}
    <View style={styles.macroRow}>
      <View style={styles.macroItem}>
        <Skeleton width={12} height={12} borderRadius={6} />
        <Skeleton width={50} height={14} borderRadius={4} />
        <Skeleton width={30} height={18} borderRadius={4} />
      </View>
      <View style={styles.macroItem}>
        <Skeleton width={12} height={12} borderRadius={6} />
        <Skeleton width={50} height={14} borderRadius={4} />
        <Skeleton width={30} height={18} borderRadius={4} />
      </View>
      <View style={styles.macroItem}>
        <Skeleton width={12} height={12} borderRadius={6} />
        <Skeleton width={50} height={14} borderRadius={4} />
        <Skeleton width={30} height={18} borderRadius={4} />
      </View>
    </View>
  </View>
);

// ============ Öğün Listesi ============
export const MealsListSkeleton: React.FC = () => (
  <View style={styles.mealsList}>
    <Skeleton width={100} height={20} borderRadius={4} style={{ marginBottom: 12 }} />
    {[1, 2, 3, 4].map((i) => (
      <View key={i} style={styles.mealRow}>
        <Skeleton width={36} height={36} borderRadius={18} />
        <View style={styles.mealContent}>
          <Skeleton width={120} height={16} borderRadius={4} />
          <Skeleton width={80} height={12} borderRadius={4} style={{ marginTop: 4 }} />
        </View>
        <Skeleton width={55} height={20} borderRadius={4} />
      </View>
    ))}
  </View>
);

// ============ Supplement Listesi ============
export const SupplementsListSkeleton: React.FC = () => (
  <View style={styles.supplementsList}>
    <Skeleton width={120} height={20} borderRadius={4} style={{ marginBottom: 12 }} />
    {[1, 2, 3].map((i) => (
      <View key={i} style={styles.supplementRow}>
        <Skeleton width={26} height={26} borderRadius={6} />
        <View style={styles.supplementContent}>
          <Skeleton width={110} height={16} borderRadius={4} />
          <Skeleton width={70} height={12} borderRadius={4} style={{ marginTop: 4 }} />
        </View>
        <Skeleton width={45} height={16} borderRadius={4} />
      </View>
    ))}
  </View>
);

// ============ Profil ============
export const ProfileSkeleton: React.FC = () => (
  <View style={styles.profile}>
    <Skeleton width={80} height={80} borderRadius={40} />
    <Skeleton width={150} height={22} borderRadius={4} style={{ marginTop: 14 }} />
    <Skeleton width={200} height={14} borderRadius={4} style={{ marginTop: 8 }} />

    <View style={styles.profileStats}>
      {[1, 2, 3].map((i) => (
        <View key={i} style={styles.profileStatItem}>
          <Skeleton width={40} height={28} borderRadius={4} />
          <Skeleton width={50} height={12} borderRadius={4} style={{ marginTop: 4 }} />
        </View>
      ))}
    </View>

    {[1, 2, 3, 4].map((i) => (
      <View key={i} style={styles.profileRow}>
        <Skeleton width={90} height={14} borderRadius={4} />
        <Skeleton width={120} height={16} borderRadius={4} />
      </View>
    ))}
  </View>
);

// ============ Liste Item ============
export const ListItemSkeleton: React.FC = () => (
  <View style={styles.listItem}>
    <Skeleton width={40} height={40} borderRadius={10} />
    <View style={styles.listItemContent}>
      <Skeleton width="70%" height={16} borderRadius={4} />
      <Skeleton width="45%" height={12} borderRadius={4} style={{ marginTop: 6 }} />
    </View>
  </View>
);

// ============ Kart ============
export const CardSkeleton: React.FC = () => (
  <View style={styles.card}>
    <Skeleton width="100%" height={130} borderRadius={14} />
    <Skeleton width="60%" height={18} borderRadius={4} style={{ marginTop: 12 }} />
    <Skeleton width="80%" height={14} borderRadius={4} style={{ marginTop: 8 }} />
  </View>
);

// ============ Haftalık Grafik ============
export const WeeklyChartSkeleton: React.FC = () => (
  <View style={styles.weeklyChart}>
    <Skeleton width={140} height={20} borderRadius={4} style={{ marginBottom: 16 }} />
    <View style={styles.chartBars}>
      {[1, 2, 3, 4, 5, 6, 7].map((i) => (
        <View key={i} style={styles.chartBarColumn}>
          <Skeleton
            width={24}
            height={40 + Math.random() * 60}
            borderRadius={4}
          />
          <Skeleton width={20} height={12} borderRadius={4} style={{ marginTop: 6 }} />
        </View>
      ))}
    </View>
  </View>
);

const styles = StyleSheet.create({
  // Kalori Özeti
  calorieCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 16,
    marginTop: 16,
  },
  calorieTop: {
    alignItems: 'center',
  },
  macroRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  macroItem: {
    alignItems: 'center',
    gap: 6,
  },

  // Öğün Listesi
  mealsList: {
    marginHorizontal: 16,
    marginTop: 20,
  },
  mealRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    gap: 12,
  },
  mealContent: {
    flex: 1,
  },

  // Supplement Listesi
  supplementsList: {
    marginHorizontal: 16,
    marginTop: 20,
  },
  supplementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    gap: 12,
  },
  supplementContent: {
    flex: 1,
  },

  // Profil
  profile: {
    alignItems: 'center',
    padding: 20,
  },
  profileStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 20,
    marginBottom: 24,
    paddingVertical: 16,
    backgroundColor: Colors.surface,
    borderRadius: 14,
  },
  profileStatItem: {
    alignItems: 'center',
  },
  profileRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
  },

  // Liste Item
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    marginHorizontal: 16,
    gap: 14,
  },
  listItemContent: {
    flex: 1,
  },

  // Kart
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
  },

  // Haftalık Grafik
  weeklyChart: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 16,
    marginTop: 16,
  },
  chartBars: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 120,
  },
  chartBarColumn: {
    alignItems: 'center',
  },
});
