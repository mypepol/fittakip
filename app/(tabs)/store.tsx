import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../src/theme/colors';
import { useSupplementStore } from '../../src/stores/supplementStore';

export default function StoreScreen() {
  const { stockWarnings } = useSupplementStore();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🛒 Mağaza</Text>
      </View>

      <ScrollView style={styles.content}>
        {/* Stok Uyarıları */}
        {stockWarnings.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>⚠️ Stok Azalanlar</Text>
            {stockWarnings.map((item) => (
              <View key={item.id} style={styles.warningItem}>
                <View>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemStock}>
                    {item.days_left} günlük stok kaldı
                  </Text>
                </View>
                <View style={styles.buyButton}>
                  <Text style={styles.buyButtonText}>Satın Al</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Kategoriler (Placeholder) */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📦 Kategoriler</Text>

          <View style={styles.categoriesGrid}>
            {['Protein', 'Vitamin', 'Pre-Workout', 'Amino Asit', 'Kreatin', 'Omega-3'].map((category, index) => (
              <View key={index} style={styles.categoryCard}>
                <Text style={styles.categoryIcon}>
                  {index === 0 ? '🥛' :
                   index === 1 ? '💊' :
                   index === 2 ? '⚡' :
                   index === 3 ? '🧬' :
                   index === 4 ? '💪' : '🐟'}
                </Text>
                <Text style={styles.categoryName}>{category}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Coming Soon */}
        <View style={styles.comingSoon}>
          <Text style={styles.comingSoonIcon}>🚀</Text>
          <Text style={styles.comingSoonTitle}>Yakında!</Text>
          <Text style={styles.comingSoonText}>
            Supplement siparişi ve kargoyla teslimat çok yakında...
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text,
  },
  content: {
    flex: 1,
    paddingBottom: 100,
  },
  section: {
    backgroundColor: Colors.surface,
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  warningItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '500',
    color: Colors.text,
  },
  itemStock: {
    fontSize: 13,
    color: Colors.warning,
    marginTop: 2,
  },
  buyButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  buyButtonText: {
    color: Colors.white,
    fontWeight: '600',
    fontSize: 14,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  categoryCard: {
    width: '30%',
    backgroundColor: Colors.background,
    margin: '1.66%',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  categoryIcon: {
    fontSize: 28,
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.text,
    textAlign: 'center',
  },
  comingSoon: {
    backgroundColor: Colors.surface,
    marginHorizontal: 16,
    marginBottom: 100,
    padding: 30,
    borderRadius: 16,
    alignItems: 'center',
  },
  comingSoonIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  comingSoonTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 8,
  },
  comingSoonText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});
