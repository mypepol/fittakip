import React from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Skeleton } from '../common/Skeleton';
import {
  CalorieSummarySkeleton,
  MealsListSkeleton,
  SupplementsListSkeleton,
} from '../common/SkeletonLoaders';
import { Colors } from '../../theme/colors';

export const HomeScreenSkeleton: React.FC = () => (
  <SafeAreaView style={styles.container} edges={['top']}>
    {/* Header Skeleton */}
    <View style={styles.header}>
      <Skeleton width={32} height={32} borderRadius={8} />
      <Skeleton width={110} height={26} borderRadius={6} />
      <View style={styles.headerRight}>
        <Skeleton width={50} height={28} borderRadius={14} />
        <Skeleton width={36} height={36} borderRadius={18} />
      </View>
    </View>

    {/* Kalori Özeti */}
    <CalorieSummarySkeleton />

    {/* Öğünler */}
    <MealsListSkeleton />

    {/* Supplementler */}
    <SupplementsListSkeleton />
  </SafeAreaView>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
});
