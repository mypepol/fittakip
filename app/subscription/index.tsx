import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { useSubscriptionStore, PLANS } from '../../src/stores/subscriptionStore';
import { PlanType } from '../../src/types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PLAN_CARD_WIDTH = (SCREEN_WIDTH - 48 - 16) / 2.3;

// ─── Plan Kartlari Bilgileri ───
const PLAN_CARDS = [
  {
    type: 'monthly' as PlanType,
    label: 'Aylik',
    price: '189,90',
    pricePerMonth: '189,90',
    period: 'ay',
    badge: null,
    saving: null,
    extra: 'En esnek',
  },
  {
    type: 'six_month' as PlanType,
    label: '6 Aylik',
    price: '949',
    pricePerMonth: '158',
    period: '6 ay',
    badge: 'ONERILEN',
    saving: '%17 tasarruf',
    extra: null,
  },
  {
    type: 'yearly' as PlanType,
    label: 'Yillik',
    price: '1.699',
    pricePerMonth: '142',
    period: 'yil',
    badge: null,
    saving: '%25 tasarruf',
    extra: '+ Magazada %5 indirim',
  },
];

// ─── Plan Label Helper ───
const getPlanLabel = (plan: PlanType | undefined): string => {
  if (!plan) return '-';
  return PLANS[plan]?.name || '-';
};

// ─── Pro Ozellikleri ───
interface Feature {
  text: string;
  freeAccess: boolean;
}

const FEATURES: Feature[] = [
  { text: 'Sinirsiz AI fotograf analizi', freeAccess: false },
  { text: 'Sinirsiz takvim gecmisi', freeAccess: false },
  { text: 'Reklamsiz deneyim', freeAccess: false },
  { text: 'Oncelikli destek', freeAccess: false },
  { text: 'Yillik planda magazada %5 indirim', freeAccess: false },
];

export default function SubscriptionScreen() {
  const router = useRouter();
  const {
    subscription,
    isPro,
    daysRemaining,
    isLoading,
    fetchSubscription,
    upgradePlan,
    cancelSubscription,
  } = useSubscriptionStore();
  const scrollRef = useRef<ScrollView>(null);

  const [selectedPlan, setSelectedPlan] = useState<PlanType>('six_month');
  const [purchasing, setPurchasing] = useState(false);

  useEffect(() => {
    fetchSubscription();
  }, []);

  const handleBack = () => {
    router.back();
  };

  // ─── Tarih formatlama ───
  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    const day = date.getDate();
    const months = ['Ocak', 'Subat', 'Mart', 'Nisan', 'Mayis', 'Haziran',
      'Temmuz', 'Agustos', 'Eylul', 'Ekim', 'Kasim', 'Aralik'];
    return `${day} ${months[date.getMonth()]} ${date.getFullYear()}`;
  };

  // ─── Secili plan bilgisi ───
  const getSelectedPlanCard = () => {
    return PLAN_CARDS.find(p => p.type === selectedPlan) || PLAN_CARDS[1];
  };

  // ─── Satin alma ───
  const handlePurchase = () => {
    const planCard = getSelectedPlanCard();
    Alert.alert(
      'Pro\'ya Gec',
      `${planCard.label} plan: ${planCard.price} TL\n\n7 gun ucretsiz dene, istedigin zaman iptal et.\n\nOdeme sistemi yakin zamanda aktif olacak.`,
      [
        { text: 'Iptal', style: 'cancel' },
        {
          text: 'Devam Et',
          onPress: async () => {
            setPurchasing(true);
            const success = await upgradePlan(selectedPlan);
            setPurchasing(false);
            if (success) {
              Alert.alert('Basarili', 'Pro uyeliginiz aktif edildi!');
            } else {
              Alert.alert('Hata', 'Islem sirasinda bir hata olustu.');
            }
          },
        },
      ],
    );
  };

  // ─── Abonelik iptal ───
  const handleCancel = () => {
    Alert.alert(
      'Aboneligi Iptal Et',
      'Mevcut donem sonuna kadar Pro ozelliklerini kullanmaya devam edebilirsin. Iptal islemini onayliyor musun?',
      [
        { text: 'Vazgec', style: 'cancel' },
        {
          text: 'Iptal Et',
          style: 'destructive',
          onPress: async () => {
            const success = await cancelSubscription();
            if (success) {
              Alert.alert('Bilgi', 'Aboneliginiz iptal edildi. Donem sonuna kadar kullanmaya devam edebilirsiniz.');
            } else {
              Alert.alert('Hata', 'Iptal islemi sirasinda bir hata olustu.');
            }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>{'\u2039'}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Uyelik</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>

        {/* ─── Mevcut Plan Karti ─── */}
        <View style={[
          styles.currentPlanCard,
          isPro ? styles.currentPlanPro : styles.currentPlanFree,
        ]}>
          {isPro ? (
            <>
              <View style={styles.currentPlanHeader}>
                <Text style={styles.currentPlanIcon}>{'\uD83D\uDC51'}</Text>
                <Text style={styles.currentPlanTitle}>Pro Uye</Text>
                <View style={styles.activeBadge}>
                  <Text style={styles.activeBadgeText}>Aktif</Text>
                </View>
              </View>
              <Text style={styles.currentPlanExpiry}>
                Bitis: {formatDate(subscription?.expires_at)}
              </Text>
              {daysRemaining !== null && (
                <Text style={styles.currentPlanDays}>
                  {daysRemaining} gun kaldi
                </Text>
              )}
              <Text style={styles.currentPlanType}>
                {getPlanLabel(subscription?.plan)} Plan
              </Text>
            </>
          ) : (
            <>
              <View style={styles.currentPlanHeader}>
                <Text style={styles.currentPlanIcon}>{'\uD83C\uDD93'}</Text>
                <Text style={styles.currentPlanTitle}>Ucretsiz Plan</Text>
              </View>
              <View style={styles.limitationsList}>
                <Text style={styles.limitationItem}>{'\u2022'} Gunluk 3 AI analiz hakki</Text>
                <Text style={styles.limitationItem}>{'\u2022'} Son 7 gun takvim gecmisi</Text>
                <Text style={styles.limitationItem}>{'\u2022'} Reklamli deneyim</Text>
              </View>
            </>
          )}
        </View>

        {/* ─── Pro Ozellikleri ─── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pro Ozellikleri</Text>
          <View style={styles.featuresCard}>
            {FEATURES.map((feature, index) => (
              <View key={index} style={[
                styles.featureRow,
                index === FEATURES.length - 1 && styles.featureRowLast,
              ]}>
                <Text style={styles.featureIcon}>
                  {isPro || feature.freeAccess ? '\u2705' : '\uD83D\uDD12'}
                </Text>
                <Text style={[
                  styles.featureText,
                  !isPro && !feature.freeAccess && styles.featureTextLocked,
                ]}>
                  {feature.text}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* ─── Fiyatlandirma (sadece ucretsiz kullanici) ─── */}
        {!isPro && (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Plan Sec</Text>
              <ScrollView
                ref={scrollRef}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.plansContainer}
                snapToInterval={PLAN_CARD_WIDTH + 12}
                decelerationRate="fast"
              >
                {PLAN_CARDS.map((plan) => {
                  const isSelected = selectedPlan === plan.type;
                  const isRecommended = plan.badge !== null;

                  return (
                    <TouchableOpacity
                      key={plan.type}
                      style={[
                        styles.planCard,
                        isSelected && styles.planCardSelected,
                        isRecommended && !isSelected && styles.planCardRecommended,
                      ]}
                      onPress={() => setSelectedPlan(plan.type)}
                      activeOpacity={0.7}
                    >
                      {plan.badge && (
                        <View style={styles.recommendBadge}>
                          <Text style={styles.recommendBadgeText}>{plan.badge}</Text>
                        </View>
                      )}

                      <Text style={styles.planLabel}>{plan.label}</Text>

                      <View style={styles.planPriceRow}>
                        <Text style={[
                          styles.planPrice,
                          isSelected && styles.planPriceSelected,
                        ]}>
                          {plan.price}
                        </Text>
                        <Text style={styles.planCurrency}> TL</Text>
                      </View>

                      <Text style={styles.planPerMonth}>
                        {plan.pricePerMonth} TL/ay
                      </Text>

                      {plan.saving && (
                        <View style={styles.savingBadge}>
                          <Text style={styles.savingText}>{plan.saving}</Text>
                        </View>
                      )}

                      {plan.extra && (
                        <Text style={styles.planExtra}>{plan.extra}</Text>
                      )}

                      <View style={[
                        styles.radioOuter,
                        isSelected && styles.radioOuterSelected,
                      ]}>
                        {isSelected && <View style={styles.radioInner} />}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            {/* ─── Satin Al Butonu ─── */}
            <TouchableOpacity
              style={styles.purchaseButton}
              onPress={handlePurchase}
              disabled={purchasing || isLoading}
              activeOpacity={0.8}
            >
              {purchasing ? (
                <ActivityIndicator color={Colors.white} size="small" />
              ) : (
                <>
                  <Text style={styles.purchaseButtonText}>Pro'ya Gec</Text>
                  <Text style={styles.purchaseButtonPrice}>
                    {getSelectedPlanCard().price} TL / {getSelectedPlanCard().period}
                  </Text>
                </>
              )}
            </TouchableOpacity>

            <Text style={styles.trialText}>
              7 gun ucretsiz dene, istedigin zaman iptal et
            </Text>
          </>
        )}

        {/* ─── Pro kullanici icin yonetim ─── */}
        {isPro && (
          <View style={styles.section}>
            <TouchableOpacity style={styles.manageButton}>
              <Text style={styles.manageButtonText}>Aboneligi Yonet</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.cancelLink} onPress={handleCancel}>
              <Text style={styles.cancelLinkText}>Aboneligi Iptal Et</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ─── Alt Bilgi ─── */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Abonelik otomatik yenilenir. Istedigin zaman iptal edebilirsin.
          </Text>
          <View style={styles.footerLinks}>
            <TouchableOpacity>
              <Text style={styles.footerLink}>Kullanim Kosullari</Text>
            </TouchableOpacity>
            <Text style={styles.footerDot}>{'\u2022'}</Text>
            <TouchableOpacity>
              <Text style={styles.footerLink}>Gizlilik Politikasi</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.bottomSpacer} />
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
  // ── Mevcut Plan ──
  currentPlanCard: {
    margin: 16,
    padding: 20,
    borderRadius: 20,
  },
  currentPlanFree: {
    backgroundColor: Colors.surface,
  },
  currentPlanPro: {
    backgroundColor: Colors.primary + '15',
    borderWidth: 2,
    borderColor: Colors.primary + '40',
  },
  currentPlanHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  currentPlanIcon: {
    fontSize: 28,
    marginRight: 10,
  },
  currentPlanTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.text,
    flex: 1,
  },
  activeBadge: {
    backgroundColor: Colors.success,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  activeBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.white,
  },
  currentPlanExpiry: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  currentPlanDays: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  currentPlanType: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
  },
  limitationsList: {
    gap: 6,
  },
  limitationItem: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  // ── Section ──
  section: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  // ── Ozellikler ──
  featuresCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    overflow: 'hidden',
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  featureRowLast: {
    borderBottomWidth: 0,
  },
  featureIcon: {
    fontSize: 16,
    marginRight: 12,
    width: 24,
    textAlign: 'center',
  },
  featureText: {
    fontSize: 15,
    color: Colors.text,
    flex: 1,
  },
  featureTextLocked: {
    color: Colors.textSecondary,
  },
  // ── Plan Kartlari ──
  plansContainer: {
    paddingRight: 16,
    gap: 12,
  },
  planCard: {
    width: PLAN_CARD_WIDTH,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
  },
  planCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '08',
  },
  planCardRecommended: {
    borderColor: Colors.secondary,
  },
  recommendBadge: {
    position: 'absolute',
    top: -10,
    backgroundColor: Colors.secondary,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 6,
  },
  recommendBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.white,
  },
  planLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginTop: 4,
    marginBottom: 10,
  },
  planPriceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  planPrice: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.text,
  },
  planPriceSelected: {
    color: Colors.primary,
  },
  planCurrency: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  planPerMonth: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
    marginBottom: 8,
  },
  savingBadge: {
    backgroundColor: Colors.success + '20',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 4,
  },
  savingText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.success,
  },
  planExtra: {
    fontSize: 11,
    color: Colors.primary,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 4,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  radioOuterSelected: {
    borderColor: Colors.primary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },
  // ── Satin Al ──
  purchaseButton: {
    backgroundColor: Colors.primary,
    marginHorizontal: 16,
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
  },
  purchaseButtonText: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.white,
  },
  purchaseButtonPrice: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.white,
    opacity: 0.9,
    marginTop: 2,
  },
  trialText: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 24,
  },
  // ── Pro Yonetim ──
  manageButton: {
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  manageButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
  },
  cancelLink: {
    alignItems: 'center',
    padding: 12,
  },
  cancelLinkText: {
    fontSize: 14,
    color: Colors.error,
    fontWeight: '500',
  },
  // ── Footer ──
  footer: {
    alignItems: 'center',
    paddingHorizontal: 32,
    marginTop: 8,
  },
  footerText: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 12,
  },
  footerLinks: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerLink: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '500',
  },
  footerDot: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginHorizontal: 8,
  },
  bottomSpacer: {
    height: 40,
  },
});
