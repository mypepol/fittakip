import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Colors } from '../../src/theme/colors';
import { useFoodStore } from '../../src/stores/foodStore';
import { mealsService } from '../../src/services/mealsService';
import { FrequentMeal } from '../../src/types';

// Yemek türüne göre emoji
const getMealEmoji = (type: string) => {
  switch (type) {
    case 'breakfast': return '🍳';
    case 'lunch': return '🍽️';
    case 'dinner': return '🥘';
    case 'snack': return '🍎';
    default: return '🍴';
  }
};

export default function AddFoodScreen() {
  const router = useRouter();
  const { analyzeMeal, addMeal, isAnalyzing } = useFoodStore();

  const [image, setImage] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Sık yenenler state
  const [frequentMeals, setFrequentMeals] = useState<FrequentMeal[]>([]);
  const [isLoadingFrequent, setIsLoadingFrequent] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastOpacity = useRef(new Animated.Value(0)).current;

  // Sık yenenleri yükle
  useEffect(() => {
    loadFrequentMeals();
  }, []);

  const loadFrequentMeals = async () => {
    try {
      setIsLoadingFrequent(true);
      const data = await mealsService.getFrequentMeals(10);
      setFrequentMeals(data);
    } catch (err) {
      console.error('Sık yenenler yüklenemedi:', err);
    } finally {
      setIsLoadingFrequent(false);
    }
  };

  // Toast göster
  const showToast = (message: string) => {
    setToastMessage(message);
    Animated.sequence([
      Animated.timing(toastOpacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.delay(1800),
      Animated.timing(toastOpacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setToastMessage(null);
    });
  };

  // Sık yenen yemeği hızlı ekle
  const handleQuickAdd = async (meal: FrequentMeal) => {
    try {
      await addMeal({
        description: meal.description,
        calories: meal.calories,
        protein: meal.protein,
        carbs: meal.carbs,
        fat: meal.fat,
        meal_type: meal.meal_type,
      });

      showToast(`✅ ${meal.description} eklendi · ${meal.calories} kcal`);

      // 2 saniye sonra geri dön
      setTimeout(() => {
        router.back();
      }, 2200);
    } catch (e) {
      setError('Yemek eklenemedi');
    }
  };

  // Kamera ile fotoğraf çek
  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      setError('Kamera izni gerekli');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
      base64: true,
    });

    if (!result.canceled && result.assets[0]) {
      setImage(result.assets[0].uri);
      setResult(null);
      setError(null);
    }
  };

  // Galeriden fotoğraf seç
  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setError('Galeri izni gerekli');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
      base64: true,
    });

    if (!result.canceled && result.assets[0]) {
      setImage(result.assets[0].uri);
      setResult(null);
      setError(null);
    }
  };

  // AI ile analiz et
  const handleAnalyze = async () => {
    if (!description && !image) {
      setError('Fotoğraf veya açıklama gerekli');
      return;
    }

    setError(null);

    // Base64'e çevir (eğer image varsa)
    let imageBase64 = null;
    if (image) {
      try {
        const response = await fetch(image);
        const blob = await response.blob();
        const reader = new FileReader();
        imageBase64 = await new Promise((resolve) => {
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(blob);
        });
      } catch (e) {
        console.error('Image conversion error:', e);
      }
    }

    const analysisResult = await analyzeMeal(
      description || undefined,
      imageBase64 as string || undefined
    );

    if (analysisResult.success) {
      setResult(analysisResult.data);
    } else {
      // Offline veya özel hata durumu
      if (analysisResult.isOffline) {
        showToast('📡 İnternet bağlantısı yok');
      }

      setError(analysisResult.error || 'Analiz yapılamadı');
    }
  };

  // Kaydet
  const handleSave = async () => {
    if (!result) return;

    setIsSaving(true);
    try {
      await addMeal({
        description: result.name,
        calories: result.calories,
        protein: result.protein,
        carbs: result.carbs,
        fat: result.fat,
        meal_type: result.meal_type,
        image_url: image,
      });

      router.back();
    } catch (e) {
      setError('Kaydedilemedi');
    } finally {
      setIsSaving(false);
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
          <Text style={styles.headerTitle}>Yemek Ekle</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* ⚡ Sık Yenenler Bölümü */}
          {!result && (
            <View style={styles.frequentSection}>
              <Text style={styles.frequentTitle}>⚡ Sık Yenenler</Text>

              {isLoadingFrequent ? (
                <View style={styles.frequentLoading}>
                  <ActivityIndicator size="small" color={Colors.primary} />
                </View>
              ) : frequentMeals.length > 0 ? (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.frequentList}
                >
                  {frequentMeals.map((meal, index) => (
                    <TouchableOpacity
                      key={`${meal.description}-${index}`}
                      style={styles.frequentCard}
                      onPress={() => handleQuickAdd(meal)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.frequentEmoji}>
                        {getMealEmoji(meal.meal_type)}
                      </Text>
                      <Text style={styles.frequentName} numberOfLines={1}>
                        {meal.description}
                      </Text>
                      <Text style={styles.frequentCalories}>
                        {meal.calories} kcal
                      </Text>
                      <View style={styles.frequentBadge}>
                        <Text style={styles.frequentBadgeText}>{meal.count}×</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              ) : (
                <View style={styles.frequentEmpty}>
                  <Text style={styles.frequentEmptyText}>
                    Henüz sık yenen yemek yok. Yemek ekledikçe burada görünecek!
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* Fotoğraf Alanı */}
          <View style={styles.imageSection}>
            {image ? (
              <View style={styles.imageContainer}>
                <Image source={{ uri: image }} style={styles.image} />
                <TouchableOpacity
                  style={styles.removeImageButton}
                  onPress={() => {
                    setImage(null);
                    setResult(null);
                  }}
                >
                  <Text style={styles.removeImageText}>✕</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.imagePlaceholder}>
                <Text style={styles.imagePlaceholderIcon}>📷</Text>
                <Text style={styles.imagePlaceholderText}>Fotoğraf ekle</Text>
              </View>
            )}

            {/* Fotoğraf Butonları */}
            <View style={styles.imageButtons}>
              <TouchableOpacity style={styles.imageButton} onPress={takePhoto}>
                <Text style={styles.imageButtonIcon}>📸</Text>
                <Text style={styles.imageButtonText}>Kamera</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
                <Text style={styles.imageButtonIcon}>🖼️</Text>
                <Text style={styles.imageButtonText}>Galeri</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Açıklama Girişi */}
          <View style={styles.inputSection}>
            <Text style={styles.inputLabel}>Ne yedin?</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Örn: 1 porsiyon karnıyarık, pilav"
              placeholderTextColor={Colors.textSecondary}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={2}
            />
            <Text style={styles.inputHint}>
              💡 Porsiyon belirtirsen daha doğru sonuç alırsın
            </Text>
          </View>

          {/* Hata Mesajı */}
          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>
                {error?.includes('İnternet') ? '📡 ' : '❌ '}
                {error}
              </Text>
            </View>
          )}

          {/* Analiz Butonu */}
          {!result && (
            <TouchableOpacity
              style={[
                styles.analyzeButton,
                (!description && !image) && styles.analyzeButtonDisabled
              ]}
              onPress={handleAnalyze}
              disabled={isAnalyzing || (!description && !image)}
            >
              {isAnalyzing ? (
                <ActivityIndicator color={Colors.white} />
              ) : (
                <>
                  <Text style={styles.analyzeButtonIcon}>🤖</Text>
                  <Text style={styles.analyzeButtonText}>AI ile Analiz Et</Text>
                </>
              )}
            </TouchableOpacity>
          )}

          {/* Sonuç */}
          {result && (
            <View style={styles.resultSection}>
              <Text style={styles.resultTitle}>✅ Analiz Sonucu</Text>

              <View style={styles.resultCard}>
                <Text style={styles.resultName}>{result.name}</Text>
                <Text style={styles.resultPortion}>{result.portion}</Text>

                <View style={styles.resultMacros}>
                  <View style={styles.resultMacroItem}>
                    <Text style={styles.resultMacroValue}>{result.calories}</Text>
                    <Text style={styles.resultMacroLabel}>kcal</Text>
                  </View>
                  <View style={styles.resultDivider} />
                  <View style={styles.resultMacroItem}>
                    <Text style={[styles.resultMacroValue, { color: Colors.protein }]}>
                      {result.protein}g
                    </Text>
                    <Text style={styles.resultMacroLabel}>Protein</Text>
                  </View>
                  <View style={styles.resultDivider} />
                  <View style={styles.resultMacroItem}>
                    <Text style={[styles.resultMacroValue, { color: Colors.carbs }]}>
                      {result.carbs}g
                    </Text>
                    <Text style={styles.resultMacroLabel}>Karb</Text>
                  </View>
                  <View style={styles.resultDivider} />
                  <View style={styles.resultMacroItem}>
                    <Text style={[styles.resultMacroValue, { color: Colors.fat }]}>
                      {result.fat}g
                    </Text>
                    <Text style={styles.resultMacroLabel}>Yağ</Text>
                  </View>
                </View>

                {result.confidence && (
                  <Text style={styles.confidenceText}>
                    Güven: %{result.confidence}
                  </Text>
                )}
              </View>

              {/* Kaydet / Tekrar Analiz */}
              <View style={styles.resultButtons}>
                <TouchableOpacity
                  style={styles.retryButton}
                  onPress={() => {
                    setResult(null);
                    setError(null);
                  }}
                >
                  <Text style={styles.retryButtonText}>🔄 Tekrar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={handleSave}
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <ActivityIndicator color={Colors.white} size="small" />
                  ) : (
                    <Text style={styles.saveButtonText}>✅ Kaydet</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Toast Bildirimi */}
      {toastMessage && (
        <Animated.View style={[styles.toast, { opacity: toastOpacity }]}>
          <Text style={styles.toastText}>{toastMessage}</Text>
        </Animated.View>
      )}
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

  // ⚡ Sık Yenenler Stilleri
  frequentSection: {
    marginBottom: 20,
  },
  frequentTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 12,
  },
  frequentLoading: {
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  frequentList: {
    paddingRight: 16,
    gap: 10,
  },
  frequentCard: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 12,
    width: 110,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    position: 'relative',
  },
  frequentEmoji: {
    fontSize: 28,
    marginBottom: 6,
  },
  frequentName: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 4,
    width: '100%',
  },
  frequentCalories: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
  },
  frequentBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: Colors.primary + '20',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  frequentBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.primary,
  },
  frequentEmpty: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  frequentEmptyText: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },

  // Fotoğraf
  imageSection: {
    marginBottom: 20,
  },
  imageContainer: {
    position: 'relative',
    borderRadius: 16,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 200,
    borderRadius: 16,
  },
  removeImageButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: Colors.overlay,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeImageText: {
    color: Colors.white,
    fontSize: 16,
  },
  imagePlaceholder: {
    height: 150,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: Colors.border,
  },
  imagePlaceholderIcon: {
    fontSize: 40,
    marginBottom: 8,
  },
  imagePlaceholderText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  imageButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 12,
    gap: 16,
  },
  imageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  imageButtonIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  imageButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.text,
  },

  // Giriş
  inputSection: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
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
    minHeight: 80,
    textAlignVertical: 'top',
  },
  inputHint: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 8,
  },

  // Hata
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

  // Analiz
  analyzeButton: {
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  analyzeButtonDisabled: {
    backgroundColor: Colors.textSecondary,
  },
  analyzeButtonIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  analyzeButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },

  // Sonuç
  resultSection: {
    marginBottom: 40,
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  resultCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
  },
  resultName: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 4,
  },
  resultPortion: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 16,
  },
  resultMacros: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  resultMacroItem: {
    alignItems: 'center',
  },
  resultMacroValue: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.text,
  },
  resultMacroLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  resultDivider: {
    width: 1,
    height: 30,
    backgroundColor: Colors.border,
  },
  confidenceText: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 12,
  },
  resultButtons: {
    flexDirection: 'row',
    marginTop: 16,
    gap: 12,
  },
  retryButton: {
    flex: 1,
    backgroundColor: Colors.surface,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  retryButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
  },
  saveButton: {
    flex: 2,
    backgroundColor: Colors.primary,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.white,
  },

  // Toast
  toast: {
    position: 'absolute',
    bottom: 100,
    left: 20,
    right: 20,
    backgroundColor: Colors.text,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  toastText: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '600',
  },
});
