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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { useUserStore } from '../../src/stores/userStore';
import { useAuthStore } from '../../src/stores/authStore';

const ACTIVITY_LABELS: { [key: string]: string } = {
  sedentary: 'Hareketsiz',
  light: 'Az Hareketli',
  moderate: 'Orta Aktif',
  active: 'Aktif',
  very_active: 'Çok Aktif',
};

const GOAL_LABELS: { [key: string]: string } = {
  lose: 'Yag Yakimi',
  gain: 'Kas Yapimi',
  maintain: 'Kilo Koruma',
};

const GENDER_LABELS: { [key: string]: string } = {
  male: 'Erkek',
  female: 'Kadin',
  other: 'Diger',
};

export default function ProfileScreen() {
  const router = useRouter();
  const { profile, fetchProfile, updateProfile, isLoading } = useUserStore();
  const { user } = useAuthStore();

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editField, setEditField] = useState<string>('');
  const [editValue, setEditValue] = useState<string>('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleBack = () => {
    router.back();
  };

  const openEditModal = (field: string, currentValue: any) => {
    setEditField(field);
    setEditValue(String(currentValue || ''));
    setEditModalVisible(true);
  };

  const handleSaveEdit = async () => {
    setSaving(true);
    try {
      let updateData: any = {};

      switch (editField) {
        case 'name':
          updateData.name = editValue;
          break;
        case 'height':
          updateData.height = parseInt(editValue);
          break;
        case 'weight':
          updateData.weight = parseFloat(editValue);
          break;
        case 'target_weight':
          updateData.target_weight = parseFloat(editValue);
          break;
        case 'daily_calories':
          updateData.daily_calories = parseInt(editValue);
          break;
        case 'daily_protein':
          updateData.daily_protein = parseInt(editValue);
          break;
        case 'daily_carbs':
          updateData.daily_carbs = parseInt(editValue);
          break;
        case 'daily_fat':
          updateData.daily_fat = parseInt(editValue);
          break;
      }

      await updateProfile(updateData);
      setEditModalVisible(false);
    } catch (error) {
      console.error('Update error:', error);
    } finally {
      setSaving(false);
    }
  };

  const calculateAge = () => {
    if (!profile?.birth_date) return '-';
    const birthYear = new Date(profile.birth_date).getFullYear();
    return new Date().getFullYear() - birthYear;
  };

  const calculateBMI = () => {
    if (!profile?.height || !profile?.weight) return '-';
    const heightM = profile.height / 100;
    const bmi = profile.weight / (heightM * heightM);
    return bmi.toFixed(1);
  };

  const getBMICategory = () => {
    const bmi = parseFloat(calculateBMI());
    if (isNaN(bmi)) return '';
    if (bmi < 18.5) return 'Zayif';
    if (bmi < 25) return 'Normal';
    if (bmi < 30) return 'Fazla Kilolu';
    return 'Obez';
  };

  if (isLoading && !profile) {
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
        <Text style={styles.headerTitle}>Profil</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Avatar ve Isim */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarText}>
              {profile?.name?.charAt(0).toUpperCase() || '\uD83D\uDC64'}
            </Text>
          </View>
          <TouchableOpacity onPress={() => openEditModal('name', profile?.name)}>
            <Text style={styles.profileName}>{profile?.name || 'Isim Ekle'}</Text>
            <Text style={styles.editHint}>Duzenle</Text>
          </TouchableOpacity>
          <Text style={styles.profileEmail}>{user?.email}</Text>
        </View>

        {/* Streak Banner */}
        <View style={styles.streakBanner}>
          <View style={styles.streakItem}>
            <Text style={styles.streakIcon}>{'\uD83D\uDD25'}</Text>
            <Text style={styles.streakValue}>{profile?.streak || 0}</Text>
            <Text style={styles.streakLabel}>Mevcut Seri</Text>
          </View>
          <View style={styles.streakDivider} />
          <View style={styles.streakItem}>
            <Text style={styles.streakIcon}>{'\uD83C\uDFC6'}</Text>
            <Text style={styles.streakValue}>{profile?.longest_streak || 0}</Text>
            <Text style={styles.streakLabel}>En Uzun</Text>
          </View>
        </View>

        {/* Kisisel Bilgiler */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{'\uD83D\uDCCB'} Kisisel Bilgiler</Text>

          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Cinsiyet</Text>
              <Text style={styles.infoValue}>
                {GENDER_LABELS[profile?.gender || ''] || '-'}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Yas</Text>
              <Text style={styles.infoValue}>{calculateAge()}</Text>
            </View>

            <TouchableOpacity
              style={styles.infoRow}
              onPress={() => openEditModal('height', profile?.height)}
            >
              <Text style={styles.infoLabel}>Boy</Text>
              <View style={styles.editableValue}>
                <Text style={styles.infoValue}>{profile?.height || '-'} cm</Text>
                <Text style={styles.editIcon}>{'\u270E'}</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.infoRow}
              onPress={() => openEditModal('weight', profile?.weight)}
            >
              <Text style={styles.infoLabel}>Kilo</Text>
              <View style={styles.editableValue}>
                <Text style={styles.infoValue}>{profile?.weight || '-'} kg</Text>
                <Text style={styles.editIcon}>{'\u270E'}</Text>
              </View>
            </TouchableOpacity>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>BMI</Text>
              <Text style={styles.infoValue}>
                {calculateBMI()} ({getBMICategory()})
              </Text>
            </View>
          </View>
        </View>

        {/* Hedefler */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{'\uD83C\uDFAF'} Hedefler</Text>

          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Hedef</Text>
              <Text style={styles.infoValue}>
                {GOAL_LABELS[profile?.goal || ''] || '-'}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.infoRow}
              onPress={() => openEditModal('target_weight', profile?.target_weight)}
            >
              <Text style={styles.infoLabel}>Hedef Kilo</Text>
              <View style={styles.editableValue}>
                <Text style={styles.infoValue}>{profile?.target_weight || '-'} kg</Text>
                <Text style={styles.editIcon}>{'\u270E'}</Text>
              </View>
            </TouchableOpacity>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Aktivite</Text>
              <Text style={styles.infoValue}>
                {ACTIVITY_LABELS[profile?.activity_level || ''] || '-'}
              </Text>
            </View>
          </View>
        </View>

        {/* Gunluk Hedefler */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{'\uD83D\uDCCA'} Gunluk Hedefler</Text>

          <View style={styles.infoCard}>
            <TouchableOpacity
              style={styles.infoRow}
              onPress={() => openEditModal('daily_calories', profile?.daily_calories)}
            >
              <Text style={styles.infoLabel}>Kalori</Text>
              <View style={styles.editableValue}>
                <Text style={styles.infoValue}>{profile?.daily_calories || '-'} kcal</Text>
                <Text style={styles.editIcon}>{'\u270E'}</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.infoRow}
              onPress={() => openEditModal('daily_protein', profile?.daily_protein)}
            >
              <Text style={styles.infoLabel}>Protein</Text>
              <View style={styles.editableValue}>
                <Text style={[styles.infoValue, { color: Colors.protein }]}>
                  {profile?.daily_protein || '-'}g
                </Text>
                <Text style={styles.editIcon}>{'\u270E'}</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.infoRow}
              onPress={() => openEditModal('daily_carbs', profile?.daily_carbs)}
            >
              <Text style={styles.infoLabel}>Karbonhidrat</Text>
              <View style={styles.editableValue}>
                <Text style={[styles.infoValue, { color: Colors.carbs }]}>
                  {profile?.daily_carbs || '-'}g
                </Text>
                <Text style={styles.editIcon}>{'\u270E'}</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.infoRow, styles.infoRowLast]}
              onPress={() => openEditModal('daily_fat', profile?.daily_fat)}
            >
              <Text style={styles.infoLabel}>Yag</Text>
              <View style={styles.editableValue}>
                <Text style={[styles.infoValue, { color: Colors.fat }]}>
                  {profile?.daily_fat || '-'}g
                </Text>
                <Text style={styles.editIcon}>{'\u270E'}</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Yeniden Hesapla Butonu */}
        <TouchableOpacity
          style={styles.recalculateButton}
          onPress={() => router.push('/onboarding')}
        >
          <Text style={styles.recalculateIcon}>{'\uD83D\uDD04'}</Text>
          <Text style={styles.recalculateText}>Hedefleri Yeniden Hesapla</Text>
        </TouchableOpacity>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Edit Modal */}
      <Modal
        visible={editModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Duzenle</Text>

            <TextInput
              style={styles.modalInput}
              value={editValue}
              onChangeText={setEditValue}
              keyboardType={
                ['height', 'weight', 'target_weight', 'daily_calories', 'daily_protein', 'daily_carbs', 'daily_fat'].includes(editField)
                  ? 'decimal-pad'
                  : 'default'
              }
              autoFocus
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setEditModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Iptal</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalSaveButton}
                onPress={handleSaveEdit}
                disabled={saving}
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
  placeholder: {
    width: 44,
  },
  content: {
    flex: 1,
  },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 36,
    fontWeight: '700',
    color: Colors.white,
  },
  profileName: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
  },
  editHint: {
    fontSize: 12,
    color: Colors.primary,
    textAlign: 'center',
    marginTop: 2,
  },
  profileEmail: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  streakBanner: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  streakItem: {
    flex: 1,
    alignItems: 'center',
  },
  streakIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  streakValue: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.text,
  },
  streakLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  streakDivider: {
    width: 1,
    backgroundColor: Colors.border,
    marginHorizontal: 16,
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  infoRowLast: {
    borderBottomWidth: 0,
  },
  infoLabel: {
    fontSize: 15,
    color: Colors.textSecondary,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
  },
  editableValue: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  editIcon: {
    fontSize: 14,
    color: Colors.primary,
    marginLeft: 8,
  },
  recalculateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 14,
    marginTop: 8,
  },
  recalculateIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  recalculateText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.primary,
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
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 320,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 20,
  },
  modalInput: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    fontSize: 18,
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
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
});
