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

export default function TermsScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Kullanım Koşulları</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.lastUpdate}>Son güncelleme: 1 Şubat 2024</Text>

        {/* 1. Kabul */}
        <Text style={styles.sectionTitle}>1. Koşulların Kabulü</Text>
        <Text style={styles.paragraph}>
          FitTakip uygulamasını indirerek, yükleyerek veya kullanarak bu Kullanım
          Koşullarını kabul etmiş sayılırsınız. Bu koşulları kabul etmiyorsanız
          uygulamayı kullanmayınız.
        </Text>
        <Text style={styles.paragraph}>
          Bu koşullar sizinle FitTakip arasında bağlayıcı bir anlaşma niteliğindedir.
        </Text>

        {/* 2. Hizmet Tanımı */}
        <Text style={styles.sectionTitle}>2. Hizmet Tanımı</Text>
        <Text style={styles.paragraph}>
          FitTakip aşağıdaki hizmetleri sunan bir beslenme ve sağlık takip uygulamasıdır:
        </Text>
        <Text style={styles.bulletPoint}>• Günlük beslenme ve kalori takibi</Text>
        <Text style={styles.bulletPoint}>• AI destekli yemek fotoğrafı analizi</Text>
        <Text style={styles.bulletPoint}>• Makro besin değeri hesaplama (protein, karbonhidrat, yağ)</Text>
        <Text style={styles.bulletPoint}>• Kilo takibi ve ilerleme grafikleri</Text>
        <Text style={styles.bulletPoint}>• Supplement yönetimi ve hatırlatmalar</Text>
        <Text style={styles.bulletPoint}>• Haftalık performans raporları</Text>

        {/* 3. Hesap Oluşturma */}
        <Text style={styles.sectionTitle}>3. Hesap Oluşturma</Text>
        <Text style={styles.paragraph}>
          Uygulamayı kullanmak için bir hesap oluşturmanız gerekmektedir. Hesap
          oluştururken doğru ve güncel bilgiler vermeyi kabul edersiniz. Hesap
          güvenliğinizden siz sorumlusunuz.
        </Text>
        <Text style={styles.bulletPoint}>• Hesabınızı başkalarıyla paylaşmayınız</Text>
        <Text style={styles.bulletPoint}>• Şifrenizi güvenli tutunuz</Text>
        <Text style={styles.bulletPoint}>• Yetkisiz erişim durumunda bizi bilgilendiriniz</Text>

        {/* 4. Kullanıcı Sorumlulukları */}
        <Text style={styles.sectionTitle}>4. Kullanıcı Sorumlulukları</Text>
        <Text style={styles.paragraph}>
          Uygulamayı kullanırken aşağıdaki sorumluluklara uymanız gerekmektedir:
        </Text>
        <Text style={styles.bulletPoint}>• Doğru ve güncel bilgiler girmek</Text>
        <Text style={styles.bulletPoint}>• Hesap güvenliğinizi sağlamak</Text>
        <Text style={styles.bulletPoint}>• Uygulamayı yasalara uygun şekilde kullanmak</Text>
        <Text style={styles.bulletPoint}>• Diğer kullanıcıların haklarına saygı göstermek</Text>
        <Text style={styles.bulletPoint}>• Uygulamayı kötüye kullanmamak veya manipüle etmemek</Text>

        {/* 5. Abonelik ve Ödeme */}
        <Text style={styles.sectionTitle}>5. Abonelik ve Ödeme</Text>
        <Text style={styles.paragraph}>
          FitTakip ücretsiz temel özellikler ve ücretli Pro abonelik sunmaktadır:
        </Text>
        <Text style={styles.bulletPoint}>• Pro abonelik aylık, 6 aylık veya yıllık olarak sunulur</Text>
        <Text style={styles.bulletPoint}>• Abonelikler dönem sonunda otomatik olarak yenilenir</Text>
        <Text style={styles.bulletPoint}>• İptal işlemi, mevcut dönem bitmeden en az 24 saat önce yapılmalıdır</Text>
        <Text style={styles.bulletPoint}>• İptal sonrası mevcut dönem sonuna kadar Pro özellikler kullanılabilir</Text>
        <Text style={styles.paragraph}>
          Ödeme işlemleri Apple App Store veya Google Play Store üzerinden
          gerçekleştirilir ve ilgili mağazanın ödeme koşulları geçerlidir.
        </Text>

        {/* 6. İade Politikası */}
        <Text style={styles.sectionTitle}>6. İade Politikası</Text>
        <Text style={styles.paragraph}>
          Satın alma tarihinden itibaren 7 gün içinde iade talebinde bulunabilirsiniz.
          İade talepleri için destek@fittakip.com adresine e-posta gönderiniz. İade
          işlemi ilgili uygulama mağazası üzerinden gerçekleştirilir.
        </Text>
        <Text style={styles.paragraph}>
          7 günlük süre dolduktan sonra yapılan iade talepleri değerlendirmeye
          alınmayabilir.
        </Text>

        {/* 7. Sorumluluk Reddi */}
        <Text style={styles.sectionTitle}>7. Sorumluluk Reddi</Text>
        <View style={styles.disclaimerBox}>
          <Text style={styles.disclaimerText}>
            ⚠️ FitTakip bir sağlık takip aracıdır ve tıbbi tavsiye niteliği taşımaz.
          </Text>
        </View>
        <Text style={styles.paragraph}>
          Aşağıdaki hususları kabul edersiniz:
        </Text>
        <Text style={styles.bulletPoint}>• Uygulama tıbbi teşhis veya tedavi amaçlı kullanılamaz</Text>
        <Text style={styles.bulletPoint}>• AI analiz sonuçlarının doğruluğu garanti edilmez (%85-95 doğruluk oranı hedeflenir)</Text>
        <Text style={styles.bulletPoint}>• Sağlık kararları için profesyonel sağlık danışmanına başvurmanız önerilir</Text>
        <Text style={styles.bulletPoint}>• Uygulama verileri referans amaçlıdır, kesin değerler değildir</Text>
        <Text style={styles.paragraph}>
          FitTakip, uygulamanın kullanımından doğabilecek doğrudan veya dolaylı
          zararlardan sorumlu tutulamaz.
        </Text>

        {/* 8. Fikri Mülkiyet */}
        <Text style={styles.sectionTitle}>8. Fikri Mülkiyet</Text>
        <Text style={styles.paragraph}>
          FitTakip uygulaması, logosu, tasarımı, içerikleri ve yazılımı fikri mülkiyet
          hakları ile korunmaktadır. İzinsiz kopyalama, dağıtma veya değiştirme
          yasaktır.
        </Text>

        {/* 9. Hizmet Değişiklikleri */}
        <Text style={styles.sectionTitle}>9. Hizmet Değişiklikleri</Text>
        <Text style={styles.paragraph}>
          FitTakip, hizmetlerini ve özelliklerini önceden bildirimde bulunarak veya
          bulunmaksızın değiştirme, askıya alma veya sonlandırma hakkını saklı tutar.
          Önemli değişikliklerde kullanıcılar bilgilendirilecektir.
        </Text>

        {/* 10. Koşul Değişiklikleri */}
        <Text style={styles.sectionTitle}>10. Koşul Değişiklikleri</Text>
        <Text style={styles.paragraph}>
          Bu kullanım koşullarını zaman zaman güncelleyebiliriz. Önemli değişikliklerde
          uygulama içi bildirim ile sizi haberdar ederiz. Değişiklik sonrası uygulamayı
          kullanmaya devam etmeniz, yeni koşulları kabul ettiğiniz anlamına gelir.
        </Text>

        {/* 11. Uygulanacak Hukuk */}
        <Text style={styles.sectionTitle}>11. Uygulanacak Hukuk</Text>
        <Text style={styles.paragraph}>
          Bu koşullar Türkiye Cumhuriyeti kanunlarına tabidir. Uyuşmazlık halinde
          İstanbul Mahkemeleri ve İcra Daireleri yetkilidir.
        </Text>

        {/* 12. İletişim */}
        <Text style={styles.sectionTitle}>12. İletişim</Text>
        <Text style={styles.paragraph}>
          Kullanım koşulları hakkında sorularınız için bize ulaşabilirsiniz:
        </Text>
        <TouchableOpacity
          onPress={() => Linking.openURL('mailto:destek@fittakip.com?subject=Kullanım%20Koşulları')}
        >
          <Text style={styles.emailLink}>📧 destek@fittakip.com</Text>
        </TouchableOpacity>

        {/* Alt Bilgi */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>© 2024 FitTakip. Tüm hakları saklıdır.</Text>
        </View>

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
  disclaimerBox: {
    backgroundColor: Colors.warning + '15',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: Colors.warning,
  },
  disclaimerText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    lineHeight: 22,
  },
  emailLink: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.primary,
    marginTop: 4,
    marginBottom: 12,
  },
  footer: {
    alignItems: 'center',
    marginTop: 32,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  footerText: {
    fontSize: 12,
    color: Colors.textLight,
  },
  bottomSpacing: {
    height: 40,
  },
});
