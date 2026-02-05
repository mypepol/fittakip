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
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { useSupplementStore } from '../../src/stores/supplementStore';
import { SupplementWithStatus } from '../../src/types';

export default function SupplementsScreen() {
  const router = useRouter();
  const {
    supplements,
    stockWarnings,
    isLoading,
    fetchSupplements,
    fetchStockWarnings,
    updateSupplement,
    deleteSupplement,
  } = useSupplementStore();

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedSupplement, setSelectedSupplement] = useState<SupplementWithStatus | null>(null);
  const [editName, setEditName] = useState('');
  const [editStock, setEditStock] = useState('');
  const [editDailyAmount, setEditDailyAmount] = useState('');
  const [editReminderTime, setEditReminderTime] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSupplements();
    fetchStockWarnings();
  }, []);

  const handleBack = () => {
    router.back();
  };

  const handleAddNew = () => {
    router.push('/supplements/add' as any);
  };

  const openEditModal = (supplement: SupplementWithStatus) => {
    setSelectedSupplement(supplement);
    setEditName(supplement.name);
    setEditStock(String(supplement.stock));
    setEditDailyAmount(String(supplement.daily_amount));
    setEditReminderTime(supplement.reminder_time || '09:00');
    setEditModalVisible(true);
  };

  const closeEditModal = () => {
    setEditModalVisible(false);
    setSelectedSupplement(null);
  };

  const handleSaveEdit = async () => {
    if (!selectedSupplement || !editName.trim()) return;

    setSaving(true);
    try {
      await updateSupplement(selectedSupplement.id, {
        name: editName.trim(),
        stock: parseInt(editStock) || 0,
        daily_amount: parseInt(editDailyAmount) || 1,
        reminder_time: editReminderTime,
      });
      closeEditModal();
      fetchStockWarnings();
    } catch (error) {
      console.error('Update supplement error:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!selectedSupplement) return;

    Alert.alert(
      'Supplementi Sil',
      `"${selectedSupplement.name}" silinecek. Bu islem geri alinamaz.`,
      [
        { text: 'Iptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteSupplement(selectedSupplement.id);
              closeEditModal();
              fetchStockWarnings();
            } catch (error) {
              console.error('Delete supplement error:', error);
            }
          },
        },
      ]
    );
  };

  // Stok durumu kontrolu
  const isLowStock = (supplement: SupplementWithStatus) => {
    if (supplement.daily_amount <= 0) return false;
    const daysLeft = supplement.stock / supplement.daily_amount;
    return daysLeft <= (supplement.stock_warning_days || 7);
  };

  // Saat formatla
  const formatTime = (time: string) => {
    if (!time) return '-';
    return time.substring(0, 5);
  };

  if (isLoading && supplements.length === 0) {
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
        <Text style={styles.headerTitle}>Supplementlerim</Text>
        <TouchableOpacity style={styles.addButton} onPress={handleAddNew}>
          <Text style={styles.addButtonText}>+ Ekle</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Stok Uyarilari */}
        {stockWarnings.length > 0 && (
          <View style={styles.warningBanner}>
            <Text style={styles.warningIcon}>{'\u26A0\uFE0F'}</Text>
            <Text style={styles.warningText}>
              {stockWarnings.length} supplement icin stok azaliyor
            </Text>
          </View>
        )}

        {/* Supplement Listesi */}
        {supplements.length > 0 ? (
          <View style={styles.listContainer}>
            {supplements.map((supplement) => {
              const lowStock = isLowStock(supplement);
              const daysLeft = supplement.daily_amount > 0
                ? Math.floor(supplement.stock / supplement.daily_amount)
                : null;

              return (
                <TouchableOpacity
                  key={supplement.id}
                  style={styles.supplementCard}
                  onPress={() => openEditModal(supplement)}
                  activeOpacity={0.7}
                >
                  {/* Ust kisim: Isim + Stok uyarisi */}
                  <View style={styles.cardHeader}>
                    <Text style={styles.supplementName}>{supplement.name}</Text>
                    {lowStock && (
                      <View style={styles.warningBadge}>
                        <Text style={styles.warningBadgeText}>{'\u26A0\uFE0F'}</Text>
                      </View>
                    )}
                  </View>

                  {/* Bilgi satirlari */}
                  <View style={styles.cardDetails}>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailIcon}>{'\u23F0'}</Text>
                      <Text style={styles.detailText}>
                        {formatTime(supplement.reminder_time)}
                      </Text>
                    </View>

                    <View style={styles.detailRow}>
                      <Text style={styles.detailIcon}>{'\uD83D\uDC8A'}</Text>
                      <Text style={[
                        styles.detailText,
                        lowStock && styles.detailTextWarning,
                      ]}>
                        {supplement.stock} adet kaldi
                        {daysLeft !== null && ` (~${daysLeft} gun)`}
                      </Text>
                    </View>

                    <View style={styles.detailRow}>
                      <Text style={styles.detailIcon}>{'\uD83D\uDD04'}</Text>
                      <Text style={styles.detailText}>
                        Gunde {supplement.daily_amount} adet
                      </Text>
                    </View>
                  </View>

                  {/* Bugunun durumu */}
                  <View style={styles.cardFooter}>
                    <View style={[
                      styles.statusBadge,
                      supplement.taken_today ? styles.statusTaken : styles.statusPending,
                    ]}>
                      <Text style={[
                        styles.statusText,
                        supplement.taken_today ? styles.statusTextTaken : styles.statusTextPending,
                      ]}>
                        {supplement.taken_today ? '\u2713 Bugun alindi' : 'Henuz alinmadi'}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : (
          /* Bos Durum */
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>{'\uD83D\uDC8A'}</Text>
            <Text style={styles.emptyTitle}>Henuz supplement eklenmedi</Text>
            <Text style={styles.emptySubtitle}>
              Kullandigin supplementleri ekleyerek takip et
            </Text>
            <TouchableOpacity style={styles.emptyAddButton} onPress={handleAddNew}>
              <Text style={styles.emptyAddButtonText}>Supplement Ekle</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Duzenleme Modali */}
      <Modal
        visible={editModalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeEditModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Supplementi Duzenle</Text>

            {/* Isim */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Isim</Text>
              <TextInput
                style={styles.modalInput}
                value={editName}
                onChangeText={setEditName}
                placeholder="Supplement adi"
                placeholderTextColor={Colors.textSecondary}
              />
            </View>

            {/* Stok */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Stok (adet)</Text>
              <TextInput
                style={styles.modalInput}
                value={editStock}
                onChangeText={setEditStock}
                keyboardType="number-pad"
                placeholder="0"
                placeholderTextColor={Colors.textSecondary}
              />
            </View>

            {/* Gunluk Miktar */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Gunluk adet</Text>
              <TextInput
                style={styles.modalInput}
                value={editDailyAmount}
                onChangeText={setEditDailyAmount}
                keyboardType="number-pad"
                placeholder="1"
                placeholderTextColor={Colors.textSecondary}
              />
            </View>

            {/* Hatirlatma Saati */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Hatirlatma saati</Text>
              <TextInput
                style={styles.modalInput}
                value={editReminderTime}
                onChangeText={setEditReminderTime}
                placeholder="09:00"
                placeholderTextColor={Colors.textSecondary}
              />
            </View>

            {/* Butonlar */}
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={closeEditModal}
              >
                <Text style={styles.modalCancelText}>Iptal</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalSaveButton}
                onPress={handleSaveEdit}
                disabled={saving || !editName.trim()}
              >
                {saving ? (
                  <ActivityIndicator color={Colors.white} size="small" />
                ) : (
                  <Text style={styles.modalSaveText}>Kaydet</Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Sil Butonu */}
            <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
              <Text style={styles.deleteButtonText}>Supplementi Sil</Text>
            </TouchableOpacity>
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
  // Stok Uyarisi
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.warning + '20',
    marginHorizontal: 16,
    marginTop: 16,
    padding: 14,
    borderRadius: 12,
  },
  warningIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  warningText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  // Supplement Listesi
  listContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 12,
  },
  supplementCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  supplementName: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    flex: 1,
  },
  warningBadge: {
    backgroundColor: Colors.warning + '20',
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  warningBadgeText: {
    fontSize: 16,
  },
  cardDetails: {
    gap: 8,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailIcon: {
    fontSize: 14,
    marginRight: 8,
    width: 20,
    textAlign: 'center',
  },
  detailText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  detailTextWarning: {
    color: Colors.warning,
    fontWeight: '600',
  },
  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 12,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  statusTaken: {
    backgroundColor: Colors.success + '20',
  },
  statusPending: {
    backgroundColor: Colors.border,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
  },
  statusTextTaken: {
    color: Colors.success,
  },
  statusTextPending: {
    color: Colors.textSecondary,
  },
  // Bos Durum
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  emptyIcon: {
    fontSize: 56,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  emptyAddButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 14,
  },
  emptyAddButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700',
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
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 340,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  modalInput: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: Colors.text,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  modalCancelButton: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: Colors.surface,
  },
  modalCancelText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
  },
  modalSaveButton: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: Colors.primary,
  },
  modalSaveText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.white,
  },
  deleteButton: {
    marginTop: 16,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: Colors.error + '15',
  },
  deleteButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.error,
  },
  bottomSpacer: {
    height: 40,
  },
});
