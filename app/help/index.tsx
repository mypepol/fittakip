import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Animated,
  Linking,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';

// Android LayoutAnimation desteği
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// ============ SSS Verisi ============
const FAQ_DATA = [
  {
    category: '📱 Uygulama Kullanımı',
    questions: [
      {
        q: 'Nasıl yemek eklerim?',
        a: 'Ana sayfadaki + butonuna tıklayın. Fotoğraf çekebilir veya yemeği yazarak ekleyebilirsiniz. AI otomatik olarak kalori ve makro değerlerini hesaplar. Ayrıca "Sık Yenenler" bölümünden daha önce eklediğiniz yemekleri tek tıkla tekrar ekleyebilirsiniz.',
      },
      {
        q: 'AI analizi ne kadar doğru?',
        a: 'AI analizimiz %85-95 doğruluk oranına sahiptir. Porsiyon miktarını belirtmeniz doğruluğu artırır. Örneğin "karnıyarık" yerine "1 porsiyon karnıyarık, yanında pilav" yazmak daha iyi sonuç verir.',
      },
      {
        q: 'Supplement hatırlatmaları nasıl çalışır?',
        a: 'Supplement eklerken belirlediğiniz saatte otomatik bildirim gönderilir. Bildirimi açtığınızda supplement\'ı alıp almadığınızı işaretleyebilirsiniz. Stok azaldığında da uyarı alırsınız.',
      },
      {
        q: 'Kilo takibi nasıl yapılır?',
        a: 'Her Pazartesi sabahı otomatik olarak kilo girişi pop-up\'ı çıkar. Ayrıca Kilo Takibi ekranından istediğiniz zaman kilo girebilir, grafiklerinizi ve geçmişinizi görebilirsiniz.',
      },
      {
        q: 'Haftalık özet ne zaman gösterilir?',
        a: 'Her Pazar günü haftalık performans özetiniz otomatik olarak gösterilir. Kalori ortalaması, makro dağılımı ve hedefe ulaşılan gün sayısı gibi detayları içerir.',
      },
    ],
  },
  {
    category: '💰 Üyelik',
    questions: [
      {
        q: 'Pro üyelik ne sağlar?',
        a: 'Pro üyelik ile sınırsız AI yemek analizi, reklamsız deneyim, detaylı raporlar, öncelikli destek ve gelecek tüm premium özelliklere erişim hakkı kazanırsınız.',
      },
      {
        q: 'Üyeliği nasıl iptal ederim?',
        a: 'Profil > Üyelik sayfasına gidin ve "Üyeliği İptal Et" butonuna tıklayın. Mevcut dönem sonuna kadar Pro özelliklerini kullanmaya devam edebilirsiniz.',
      },
      {
        q: 'Para iadesi alabilir miyim?',
        a: 'Satın alma tarihinden itibaren 7 gün içinde iade talebinde bulunabilirsiniz. Bunun için destek@fittakip.com adresine e-posta gönderin.',
      },
      {
        q: 'Hangi ödeme yöntemlerini kabul ediyorsunuz?',
        a: 'App Store (iOS) ve Google Play (Android) üzerinden kredi kartı, banka kartı ve mobil ödeme yöntemleriyle ödeme yapabilirsiniz.',
      },
    ],
  },
  {
    category: '🔒 Gizlilik & Güvenlik',
    questions: [
      {
        q: 'Verilerim güvende mi?',
        a: 'Evet, tüm verileriniz SSL/TLS şifreleme ile korunur. Verileriniz güvenli sunucularda saklanır ve üçüncü taraflarla paylaşılmaz.',
      },
      {
        q: 'Fotoğraflarım kaydediliyor mu?',
        a: 'Yemek fotoğrafları yalnızca AI analizi için kullanılır. Analiz tamamlandıktan sonra fotoğraflar sunucularımızdan silinir. İsteğe bağlı olarak yerel cihazınızda saklanabilir.',
      },
      {
        q: 'Hesabımı nasıl silebilirim?',
        a: 'Profil > Ayarlar > Hesabı Sil seçeneğinden hesabınızı kalıcı olarak silebilirsiniz. Tüm verileriniz 30 gün içinde tamamen silinir.',
      },
    ],
  },
  {
    category: '⚙️ Teknik Sorunlar',
    questions: [
      {
        q: 'Bildirimler gelmiyor, ne yapmalıyım?',
        a: 'Telefon Ayarları > Bildirimler > FitTakip\'e gidip bildirimlerin açık olduğundan emin olun. Ayrıca uygulama içi Bildirim Ayarları\'ndan ilgili bildirimlerin aktif olduğunu kontrol edin.',
      },
      {
        q: 'Uygulama çöküyor veya donuyor?',
        a: 'Önce uygulamayı tamamen kapatıp yeniden açmayı deneyin. Sorun devam ederse App Store / Google Play\'den uygulamayı güncelleyin. Son çare olarak uygulamayı silip yeniden yükleyin (verileriniz hesabınızda güvende).',
      },
      {
        q: 'İnternet bağlantısı olmadan kullanabilir miyim?',
        a: 'Daha önce yüklenen verilerinizi (geçmiş öğünler, kilo grafiği vb.) çevrimdışı görüntüleyebilirsiniz. Ancak yeni yemek ekleme ve AI analizi için internet bağlantısı gereklidir.',
      },
      {
        q: 'Verilerim farklı cihazlarda senkronize oluyor mu?',
        a: 'Evet, aynı hesapla giriş yaptığınız tüm cihazlarda verileriniz otomatik olarak senkronize edilir.',
      },
    ],
  },
];

// Tüm soruları düz liste haline getir (arama için)
const getAllQuestions = () => {
  const all: { category: string; q: string; a: string; globalIndex: number }[] = [];
  let globalIndex = 0;
  FAQ_DATA.forEach((section) => {
    section.questions.forEach((item) => {
      all.push({ category: section.category, q: item.q, a: item.a, globalIndex });
      globalIndex++;
    });
  });
  return all;
};

const ALL_QUESTIONS = getAllQuestions();

export default function HelpScreen() {
  const router = useRouter();
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const toggleQuestion = (index: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  // Arama filtresi
  const filteredData = searchQuery.trim()
    ? ALL_QUESTIONS.filter(
        (item) =>
          item.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.a.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : null;

  // E-posta aç
  const openEmail = () => {
    Linking.openURL('mailto:destek@fittakip.com?subject=FitTakip%20Destek');
  };

  // Instagram aç
  const openInstagram = () => {
    Linking.openURL('https://instagram.com/fittakip');
  };

  // Global index hesapla (kategori bazlı)
  const getGlobalIndex = (categoryIdx: number, questionIdx: number): number => {
    let index = 0;
    for (let i = 0; i < categoryIdx; i++) {
      index += FAQ_DATA[i].questions.length;
    }
    return index + questionIdx;
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Yardım</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Arama */}
        <View style={styles.searchSection}>
          <View style={styles.searchContainer}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Soru ara..."
              placeholderTextColor={Colors.textSecondary}
              value={searchQuery}
              onChangeText={(text) => {
                setSearchQuery(text);
                setExpandedIndex(null);
              }}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity
                onPress={() => {
                  setSearchQuery('');
                  setExpandedIndex(null);
                }}
              >
                <Text style={styles.searchClear}>✕</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Arama Sonuçları */}
        {filteredData ? (
          <View style={styles.faqSection}>
            <Text style={styles.searchResultText}>
              {filteredData.length > 0
                ? `${filteredData.length} sonuç bulundu`
                : 'Sonuç bulunamadı'}
            </Text>
            {filteredData.map((item) => (
              <View key={item.globalIndex}>
                <TouchableOpacity
                  style={[
                    styles.questionRow,
                    expandedIndex === item.globalIndex && styles.questionRowActive,
                  ]}
                  onPress={() => toggleQuestion(item.globalIndex)}
                  activeOpacity={0.7}
                >
                  <View style={styles.questionContent}>
                    <Text style={styles.questionCategoryBadge}>{item.category}</Text>
                    <Text style={styles.questionText}>{item.q}</Text>
                  </View>
                  <Text style={styles.questionArrow}>
                    {expandedIndex === item.globalIndex ? '↓' : '→'}
                  </Text>
                </TouchableOpacity>
                {expandedIndex === item.globalIndex && (
                  <View style={styles.answerContainer}>
                    <Text style={styles.answerText}>{item.a}</Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        ) : (
          /* Kategori Bazlı SSS Listesi */
          FAQ_DATA.map((section, catIdx) => (
            <View key={section.category} style={styles.faqSection}>
              <Text style={styles.categoryTitle}>{section.category}</Text>
              {section.questions.map((item, qIdx) => {
                const globalIdx = getGlobalIndex(catIdx, qIdx);
                return (
                  <View key={globalIdx}>
                    <TouchableOpacity
                      style={[
                        styles.questionRow,
                        expandedIndex === globalIdx && styles.questionRowActive,
                      ]}
                      onPress={() => toggleQuestion(globalIdx)}
                      activeOpacity={0.7}
                    >
                      <Text
                        style={[
                          styles.questionText,
                          expandedIndex === globalIdx && styles.questionTextActive,
                        ]}
                        numberOfLines={2}
                      >
                        {item.q}
                      </Text>
                      <Text style={styles.questionArrow}>
                        {expandedIndex === globalIdx ? '↓' : '→'}
                      </Text>
                    </TouchableOpacity>
                    {expandedIndex === globalIdx && (
                      <View style={styles.answerContainer}>
                        <Text style={styles.answerText}>{item.a}</Text>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          ))
        )}

        {/* İletişim Bölümü */}
        <View style={styles.contactSection}>
          <Text style={styles.contactTitle}>Sorunuz mu var?</Text>
          <Text style={styles.contactSubtitle}>
            Aradığınız cevabı bulamadıysanız bize ulaşın
          </Text>

          <TouchableOpacity style={styles.contactRow} onPress={openEmail}>
            <Text style={styles.contactIcon}>📧</Text>
            <View style={styles.contactInfo}>
              <Text style={styles.contactLabel}>E-posta</Text>
              <Text style={styles.contactValue}>destek@fittakip.com</Text>
            </View>
            <Text style={styles.contactArrow}>→</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.contactRow} onPress={openInstagram}>
            <Text style={styles.contactIcon}>💬</Text>
            <View style={styles.contactInfo}>
              <Text style={styles.contactLabel}>Instagram</Text>
              <Text style={styles.contactValue}>@fittakip</Text>
            </View>
            <Text style={styles.contactArrow}>→</Text>
          </TouchableOpacity>
        </View>

        {/* Uygulama Bilgisi */}
        <View style={styles.appInfoSection}>
          <Text style={styles.appInfoLogo}>💪</Text>
          <Text style={styles.appInfoName}>FitTakip</Text>
          <Text style={styles.appInfoVersion}>Versiyon 1.0.0</Text>
          <Text style={styles.appInfoCopy}>© 2024 FitTakip. Tüm hakları saklıdır.</Text>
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

  // Header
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
    fontSize: 22,
    color: Colors.text,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  headerPlaceholder: {
    width: 36,
  },

  content: {
    flex: 1,
  },

  // Arama
  searchSection: {
    padding: 16,
    paddingBottom: 8,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 12 : 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: Colors.text,
  },
  searchClear: {
    fontSize: 16,
    color: Colors.textSecondary,
    padding: 4,
  },
  searchResultText: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 12,
    paddingHorizontal: 4,
  },

  // SSS Bölüm
  faqSection: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 10,
    marginTop: 4,
  },

  // Soru Satırı
  questionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  questionRowActive: {
    backgroundColor: Colors.primary + '10',
    borderColor: Colors.primary + '30',
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    marginBottom: 0,
  },
  questionContent: {
    flex: 1,
  },
  questionCategoryBadge: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  questionText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    lineHeight: 20,
  },
  questionTextActive: {
    color: Colors.primaryDark,
  },
  questionArrow: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginLeft: 12,
  },

  // Cevap
  answerContainer: {
    backgroundColor: Colors.primary + '08',
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: Colors.primary + '30',
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    padding: 14,
    paddingTop: 10,
    marginBottom: 8,
  },
  answerText: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 22,
  },

  // İletişim
  contactSection: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 24,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
  },
  contactTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 4,
  },
  contactSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  contactIcon: {
    fontSize: 24,
    marginRight: 14,
  },
  contactInfo: {
    flex: 1,
  },
  contactLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  contactValue: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.primary,
  },
  contactArrow: {
    fontSize: 16,
    color: Colors.textSecondary,
  },

  // Uygulama Bilgisi
  appInfoSection: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingBottom: 40,
  },
  appInfoLogo: {
    fontSize: 32,
    marginBottom: 8,
  },
  appInfoName: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
  },
  appInfoVersion: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  appInfoCopy: {
    fontSize: 12,
    color: Colors.textLight,
  },
});
