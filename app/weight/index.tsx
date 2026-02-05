import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  TextInput,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { useUserStore } from '../../src/stores/userStore';

const { width } = Dimensions.get('window');
const GRAPH_WIDTH = width - 64;
const GRAPH_HEIGHT = 200;

export default function WeightScreen() {
  const router = useRouter();
  const { profile, weightHistory, fetchWeightHistory, addWeightLog, isLoading } = useUserStore();

  const [addModalVisible, setAddModalVisible] = useState(false);
  const [newWeight, setNewWeight] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchWeightHistory();
  }, []);

  const handleBack = () => {
    router.back();
  };

  const handleAddWeight = async () => {
    if (!newWeight) return;

    setSaving(true);
    try {
      await addWeightLog(parseFloat(newWeight));
      setAddModalVisible(false);
      setNewWeight('');
    } catch (error) {
      console.error('Add weight error:', error);
    } finally {
      setSaving(false);
    }
  };

  // Grafik icin verileri hazirla (son 8 kayit)
  const getGraphData = () => {
    const data = [...weightHistory].reverse().slice(-8);
    if (data.length === 0) return null;

    const weights = data.map(d => d.weight);
    const minWeight = Math.min(...weights) - 2;
    const maxWeight = Math.max(...weights) + 2;
    const range = maxWeight - minWeight || 1;

    return {
      points: data.map((d, i) => ({
        x: (i / (data.length - 1 || 1)) * GRAPH_WIDTH,
        y: GRAPH_HEIGHT - ((d.weight - minWeight) / range) * GRAPH_HEIGHT,
        weight: d.weight,
        date: d.date,
      })),
      minWeight,
      maxWeight,
    };
  };

  const graphData = getGraphData();

  // Degisim hesapla
  const getWeightChange = () => {
    if (weightHistory.length < 2) return null;

    const latest = weightHistory[0]?.weight;
    const previous = weightHistory[1]?.weight;

    if (!latest || !previous) return null;

    const change = latest - previous;
    return {
      value: Math.abs(change).toFixed(1),
      isLoss: change < 0,
      isGain: change > 0,
    };
  };

  const weightChange = getWeightChange();

  // Hedefe kalan
  const getRemainingToGoal = () => {
    if (!profile?.target_weight || !profile?.weight) return null;
    const remaining = profile.weight - profile.target_weight;
    return {
      value: Math.abs(remaining).toFixed(1),
      needsLoss: remaining > 0,
      needsGain: remaining < 0,
      achieved: Math.abs(remaining) < 0.5,
    };
  };

  const remainingToGoal = getRemainingToGoal();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const months = ['Oca', 'Sub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Agu', 'Eyl', 'Eki', 'Kas', 'Ara'];
    return `${day} ${months[date.getMonth()]}`;
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>{'\u2039'}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Kilo Takibi</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => {
            setNewWeight(profile?.weight?.toString() || '');
            setAddModalVisible(true);
          }}
        >
          <Text style={styles.addButtonText}>+ Ekle</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Ozet Kartlari */}
        <View style={styles.summaryCards}>
          {/* Mevcut Kilo */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryIcon}>{'\u2696\uFE0F'}</Text>
            <Text style={styles.summaryValue}>{profile?.weight || '-'}</Text>
            <Text style={styles.summaryLabel}>kg su an</Text>
          </View>

          {/* Hedef Kilo */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryIcon}>{'\uD83C\uDFAF'}</Text>
            <Text style={styles.summaryValue}>{profile?.target_weight || '-'}</Text>
            <Text style={styles.summaryLabel}>kg hedef</Text>
          </View>

          {/* Kalan */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryIcon}>
              {remainingToGoal?.achieved ? '\uD83C\uDF89' : remainingToGoal?.needsLoss ? '\uD83D\uDCC9' : '\uD83D\uDCC8'}
            </Text>
            <Text style={styles.summaryValue}>
              {remainingToGoal?.achieved ? '\u2713' : `${remainingToGoal?.value || '-'}`}
            </Text>
            <Text style={styles.summaryLabel}>
              {remainingToGoal?.achieved ? 'Hedefe ulastin!' : 'kg kaldi'}
            </Text>
          </View>
        </View>

        {/* Son Degisim */}
        {weightChange && (
          <View style={[
            styles.changeCard,
            weightChange.isLoss && styles.changeCardLoss,
            weightChange.isGain && styles.changeCardGain,
          ]}>
            <Text style={styles.changeIcon}>
              {weightChange.isLoss ? '\uD83D\uDCC9' : weightChange.isGain ? '\uD83D\uDCC8' : '\u27A1\uFE0F'}
            </Text>
            <Text style={styles.changeText}>
              Son olcumden{' '}
              <Text style={styles.changeValue}>
                {weightChange.isLoss ? '-' : '+'}{weightChange.value} kg
              </Text>
            </Text>
          </View>
        )}

        {/* Grafik */}
        <View style={styles.graphSection}>
          <Text style={styles.sectionTitle}>{'\uD83D\uDCCA'} Son Olcumler</Text>

          {graphData ? (
            <View style={styles.graphContainer}>
              {/* Y ekseni etiketleri */}
              <View style={styles.yAxis}>
                <Text style={styles.yAxisLabel}>{graphData.maxWeight.toFixed(0)}</Text>
                <Text style={styles.yAxisLabel}>
                  {((graphData.maxWeight + graphData.minWeight) / 2).toFixed(0)}
                </Text>
                <Text style={styles.yAxisLabel}>{graphData.minWeight.toFixed(0)}</Text>
              </View>

              {/* Grafik alani */}
              <View style={styles.graphArea}>
                {/* Yatay cizgiler */}
                <View style={[styles.gridLine, { top: 0 }]} />
                <View style={[styles.gridLine, { top: GRAPH_HEIGHT / 2 }]} />
                <View style={[styles.gridLine, { top: GRAPH_HEIGHT }]} />

                {/* Cizgi ve noktalar */}
                <View style={styles.graphLine}>
                  {graphData.points.map((point, index) => (
                    <React.Fragment key={index}>
                      {/* Nokta */}
                      <View
                        style={[
                          styles.graphPoint,
                          {
                            left: point.x - 6,
                            top: point.y - 6,
                          },
                        ]}
                      >
                        <View style={styles.graphPointInner} />
                      </View>

                      {/* Deger etiketi */}
                      <View
                        style={[
                          styles.pointLabel,
                          {
                            left: point.x - 20,
                            top: point.y - 28,
                          },
                        ]}
                      >
                        <Text style={styles.pointLabelText}>{point.weight}</Text>
                      </View>
                    </React.Fragment>
                  ))}
                </View>

                {/* X ekseni tarihleri */}
                <View style={styles.xAxis}>
                  {graphData.points.filter((_, i) => i % 2 === 0 || graphData.points.length <= 4).map((point, index) => (
                    <Text
                      key={index}
                      style={[
                        styles.xAxisLabel,
                        { left: point.x - 20 },
                      ]}
                    >
                      {formatDate(point.date)}
                    </Text>
                  ))}
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.emptyGraph}>
              <Text style={styles.emptyGraphIcon}>{'\uD83D\uDCCA'}</Text>
              <Text style={styles.emptyGraphText}>Henuz veri yok</Text>
              <Text style={styles.emptyGraphSubtext}>
                Kilo ekleyerek grafigi goruntule
              </Text>
            </View>
          )}
        </View>

        {/* Gecmis */}
        <View style={styles.historySection}>
          <Text style={styles.sectionTitle}>{'\uD83D\uDCCB'} Gecmis</Text>

          {weightHistory.length > 0 ? (
            <View style={styles.historyList}>
              {weightHistory.map((entry, index) => {
                const prevEntry = weightHistory[index + 1];
                const change = prevEntry ? entry.weight - prevEntry.weight : 0;

                return (
                  <View key={entry.id} style={styles.historyItem}>
                    <View style={styles.historyDate}>
                      <Text style={styles.historyDateText}>{formatDate(entry.date)}</Text>
                    </View>
                    <Text style={styles.historyWeight}>{entry.weight} kg</Text>
                    {change !== 0 && (
                      <Text style={[
                        styles.historyChange,
                        change < 0 ? styles.historyChangeLoss : styles.historyChangeGain
                      ]}>
                        {change > 0 ? '+' : ''}{change.toFixed(1)}
                      </Text>
                    )}
                  </View>
                );
              })}
            </View>
          ) : (
            <View style={styles.emptyHistory}>
              <Text style={styles.emptyHistoryText}>Henuz kayit yok</Text>
            </View>
          )}
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Add Weight Modal */}
      <Modal
        visible={addModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setAddModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalIcon}>{'\u2696\uFE0F'}</Text>
            <Text style={styles.modalTitle}>Kilo Ekle</Text>
            <Text style={styles.modalSubtitle}>Bugunku kilonuzu girin</Text>

            <View style={styles.weightInputContainer}>
              <TextInput
                style={styles.weightInput}
                value={newWeight}
                onChangeText={setNewWeight}
                keyboardType="decimal-pad"
                placeholder="75.5"
                placeholderTextColor={Colors.textSecondary}
                autoFocus
              />
              <Text style={styles.weightUnit}>kg</Text>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setAddModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Iptal</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.modalSaveButton,
                  !newWeight && styles.modalSaveButtonDisabled
                ]}
                onPress={handleAddWeight}
                disabled={saving || !newWeight}
              >
                {saving ? (
                  <ActivityIndicator color={Colors.white} size="small" />
                ) : (
                  <Text style={styles.modalSaveText}>Kaydet</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  addButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: Colors.white,
    fontWeight: '600',
    fontSize: 14,
  },
  content: {
    flex: 1,
  },
  summaryCards: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 20,
    gap: 12,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  summaryIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.text,
  },
  summaryLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  changeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 16,
    padding: 14,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    marginBottom: 20,
  },
  changeCardLoss: {
    backgroundColor: Colors.success + '20',
  },
  changeCardGain: {
    backgroundColor: Colors.warning + '20',
  },
  changeIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  changeText: {
    fontSize: 14,
    color: Colors.text,
  },
  changeValue: {
    fontWeight: '700',
  },
  graphSection: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 16,
  },
  graphContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
  },
  yAxis: {
    width: 30,
    height: GRAPH_HEIGHT,
    justifyContent: 'space-between',
    paddingRight: 8,
  },
  yAxisLabel: {
    fontSize: 10,
    color: Colors.textSecondary,
    textAlign: 'right',
  },
  graphArea: {
    flex: 1,
    height: GRAPH_HEIGHT + 30,
    position: 'relative',
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: Colors.border,
  },
  graphLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: GRAPH_HEIGHT,
  },
  graphPoint: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.white,
    borderWidth: 3,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  graphPointInner: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.primary,
  },
  pointLabel: {
    position: 'absolute',
    backgroundColor: Colors.primary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  pointLabelText: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.white,
  },
  xAxis: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 20,
  },
  xAxisLabel: {
    position: 'absolute',
    fontSize: 10,
    color: Colors.textSecondary,
    width: 40,
    textAlign: 'center',
  },
  emptyGraph: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 40,
    alignItems: 'center',
  },
  emptyGraphIcon: {
    fontSize: 40,
    marginBottom: 12,
  },
  emptyGraphText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  emptyGraphSubtext: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  historySection: {
    marginHorizontal: 16,
  },
  historyList: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    overflow: 'hidden',
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  historyDate: {
    flex: 1,
  },
  historyDateText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  historyWeight: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginRight: 12,
  },
  historyChange: {
    fontSize: 14,
    fontWeight: '600',
    minWidth: 50,
    textAlign: 'right',
  },
  historyChangeLoss: {
    color: Colors.success,
  },
  historyChangeGain: {
    color: Colors.warning,
  },
  emptyHistory: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  emptyHistoryText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  bottomSpacer: {
    height: 40,
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: Colors.background,
    borderRadius: 24,
    padding: 28,
    width: '100%',
    maxWidth: 320,
    alignItems: 'center',
  },
  modalIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 24,
  },
  weightInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  weightInput: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    fontSize: 32,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
    width: 140,
  },
  weightUnit: {
    fontSize: 24,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginLeft: 12,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  modalCancelButton: {
    flex: 1,
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    backgroundColor: Colors.surface,
  },
  modalCancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  modalSaveButton: {
    flex: 1,
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    backgroundColor: Colors.primary,
  },
  modalSaveButtonDisabled: {
    backgroundColor: Colors.textSecondary,
  },
  modalSaveText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.white,
  },
});
