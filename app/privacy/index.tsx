import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';

export default function PrivacyScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Gizlilik Politikası</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.lastUpdate}>Son güncelleme: 1 Şubat 2024</Text>

        {/* 1. Giriş */}
        <Text style={styles.sectionTitle}>1. Giriş</Text>
        <Text style={styles.paragraph}>
          FitTakip olarak gizliliğinize önem veriyoruz. Bu Gizlilik Politikası, uygulamamızı
          kullanırken toplanan, kullanılan ve korunan kişisel verileriniz hakkında sizi
          bilgilendirmek amacıyla hazırlanmıştır.
        </Text>
        <Text style={styles.paragraph}>
          Uygulamamızı kullanarak bu gizlilik politikasını kabul etmiş sayılırsınız.
        </Text>

        {/* 2. Toplanan Veriler */}
        <Text style={styles.sectionTitle}>2. Toplanan Veriler</Text>
        <Text style={styles.paragraph}>
          Hizmetlerimizi sunmak için aşağıdaki verileri topluyoruz:
        </Text>
        <Text style={styles.bulletPoint}>• Hesap bilgileri (e-posta adresi, kullanıcı adı)</Text>
        <Text style={styles.bulletPoint}>• Profil bilgileri (isim, yaş, cinsiyet)</Text>
        <Text style={styles.bulletPoint}>• Sağlık verileri (kilo, boy, kalori hedefleri)</Text>
        <Text style={styles.bulletPoint}>• Beslenme verileri (öğünler, makro değerler)</Text>
        <Text style={styles.bulletPoint}>• Yemek fotoğrafları (AI analizi için)</Text>
        <Text style={styles.bulletPoint}>• Supplement kullanım bilgileri</Text>
        <Text style={styles.bulletPoint}>• Kullanım istatistikleri ve uygulama etkileşimleri</Text>

        {/* 3. Verilerin Kullanımı */}
        <Text style={styles.sectionTitle}>3. Verilerin Kullanımı</Text>
        <Text style={styles.paragraph}>
          Toplanan veriler aşağıdaki amaçlarla kullanılır:
        </Text>
        <Text style={styles.bulletPoint}>• Beslenme takibi ve kalori hesaplama hizmetlerinin sunulması</Text>
        <Text style={styles.bulletPoint}>• AI destekli yemek analizi yapılması</Text>
        <Text style={styles.bulletPoint}>• Kişiselleştirilmiş beslenme önerileri sunulması</Text>
        <Text style={styles.bulletPoint}>• Hatırlatma ve bildirim gönderilmesi</Text>
        <Text style={styles.bulletPoint}>• Uygulama performansının analizi ve iyileştirilmesi</Text>
        <Text style={styles.bulletPoint}>• Müşteri desteği sağlanması</Text>

        {/* 4. Veri Güvenliği */}
        <Text style={styles.sectionTitle}>4. Veri Güvenliği</Text>
        <Text style={styles.paragraph}>
          Verilerinizin güvenliği bizim için en önemli önceliktir. Aşağıdaki güvenlik
          önlemlerini uyguluyoruz:
        </Text>
        <Text style={styles.bulletPoint}>• SSL/TLS şifreleme ile veri iletimi</Text>
        <Text style={styles.bulletPoint}>• Güvenli ve sertifikalı sunucularda veri saklama</Text>
        <Text style={styles.bulletPoint}>• Düzenli güvenlik denetimleri ve güncellemeler</Text>
        <Text style={styles.bulletPoint}>• Yetkisiz erişime karşı koruma mekanizmaları</Text>
        <Text style={styles.paragraph}>
          Verileriniz üçüncü taraflarla satılmaz, paylaşılmaz veya kiralanmaz. Yalnızca yasal
          zorunluluk durumlarında yetkili mercilerle paylaşılabilir.
        </Text>

        {/* 5. Yemek Fotoğrafları */}
        <Text style={styles.sectionTitle}>5. Yemek Fotoğrafları</Text>
        <Text style={styles.paragraph}>
          Yüklediğiniz yemek fotoğrafları yalnızca AI analizi amacıyla işlenir. Analiz
          tamamlandıktan sonra fotoğraflar sunucularımızdan otomatik olarak silinir.
          İsteğe bağlı olarak fotoğraflar yerel cihazınızda saklanabilir.
        </Text>

        {/* 6. Veri Silme */}
        <Text style={styles.sectionTitle}>6. Veri Saklama ve Silme</Text>
        <Text style={styles.paragraph}>
          Verileriniz hesabınız aktif olduğu sürece saklanır. Hesabınızı sildiğinizde:
        </Text>
        <Text style={styles.bulletPoint}>• Tüm kişisel verileriniz 30 gün içinde kalıcı olarak silinir</Text>
        <Text style={styles.bulletPoint}>• Anonim istatistik verileri saklanabilir</Text>
        <Text style={styles.bulletPoint}>• Silme işlemi geri alınamaz</Text>
        <Text style={styles.paragraph}>
          Hesabınızı silmek için Profil {'>'} Ayarlar {'>'} Hesabı Sil yolunu
          izleyebilirsiniz.
        </Text>

        {/* 7. Çerezler */}
        <Text style={styles.sectionTitle}>7. Çerezler ve Yerel Depolama</Text>
        <Text style={styles.paragraph}>
          Uygulamamız oturum yönetimi ve kullanıcı tercihlerini saklamak için cihazınızda
          yerel depolama kullanır. Bu veriler yalnızca uygulamanın düzgün çalışması için
          gereklidir.
        </Text>

        {/* 8. Üçüncü Taraf Hizmetler */}
        <Text style={styles.sectionTitle}>8. Üçüncü Taraf Hizmetler</Text>
        <Text style={styles.paragraph}>
          Uygulamamız aşağıdaki üçüncü taraf hizmetlerini kullanabilir:
        </Text>
        <Text style={styles.bulletPoint}>• Kimlik doğrulama servisleri</Text>
        <Text style={styles.bulletPoint}>• Ödeme işleme altyapıları (App Store, Google Play)</Text>
        <Text style={styles.bulletPoint}>• AI analiz servisleri</Text>
        <Text style={styles.paragraph}>
          Bu hizmetlerin kendi gizlilik politikaları bulunmaktadır.
        </Text>

        {/* 9. Değişiklikler */}
        <Text style={styles.sectionTitle}>9. Politika Değişiklikleri</Text>
        <Text style={styles.paragraph}>
          Bu gizlilik politikasını zaman zaman güncelleyebiliriz. Önemli değişikliklerde
          uygulama içi bildirim ile sizi haberdar ederiz. Güncel politikayı düzenli olarak
          kontrol etmenizi öneririz.
        </Text>

        {/* 10. İletişim */}
        <Text style={styles.sectionTitle}>10. İletişim</Text>
        <Text style={styles.paragraph}>
          Gizlilik politikamız hakkında sorularınız veya talepleriniz için bize ulaşabilirsiniz:
        </Text>
        <TouchableOpacity
          onPress={() => Linking.openURL('mailto:destek@fittakip.com?subject=Gizlilik%20Politikası')}
        >
          <Text style={styles.emailLink}>📧 destek@fittakip.com</Text>
        </TouchableOpacity>

        <View style={styles.bottomSpacing} />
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
    padding: 20,
  },
  lastUpdate: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    marginTop: 24,
    marginBottom: 12,
  },
  paragraph: {
    fontSize: 15,
    color: Colors.text,
    lineHeight: 24,
    marginBottom: 12,
  },
  bulletPoint: {
    fontSize: 15,
    color: Colors.text,
    lineHeight: 24,
    marginLeft: 16,
    marginBottom: 8,
  },
  emailLink: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.primary,
    marginTop: 4,
    marginBottom: 12,
  },
  bottomSpacing: {
    height: 40,
  },
});
