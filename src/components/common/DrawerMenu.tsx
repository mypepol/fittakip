import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Animated,
  Dimensions,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../theme/colors';
import { useAuthStore } from '../../stores/authStore';
import { useUserStore } from '../../stores/userStore';
import { useSubscriptionStore } from '../../stores/subscriptionStore';

const { width } = Dimensions.get('window');
const DRAWER_WIDTH = width * 0.8;

interface DrawerMenuProps {
  visible: boolean;
  onClose: () => void;
}

interface MenuItem {
  icon: string;
  label: string;
  route?: string;
  action?: () => void;
  badge?: string;
}

export const DrawerMenu: React.FC<DrawerMenuProps> = ({ visible, onClose }) => {
  const router = useRouter();
  const { logout } = useAuthStore();
  const { profile } = useUserStore();
  const { subscription } = useSubscriptionStore();

  const slideAnim = React.useRef(new Animated.Value(-DRAWER_WIDTH)).current;

  React.useEffect(() => {
    if (visible) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: -DRAWER_WIDTH,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  const handleNavigate = (route: string) => {
    onClose();
    setTimeout(() => {
      router.push(route as any);
    }, 250);
  };

  const handleLogout = async () => {
    onClose();
    await logout();
    router.replace('/auth/login');
  };

  const mainMenuItems: MenuItem[] = [
    {
      icon: '👤',
      label: 'Profil',
      route: '/profile',
    },
    {
      icon: '🎯',
      label: 'Hedefler',
      route: '/goals',
    },
    {
      icon: '⚖️',
      label: 'Kilo Takibi',
      route: '/weight',
    },
    {
      icon: '💊',
      label: 'Supplementlerim',
      route: '/supplements',
    },
    {
      icon: '📊',
      label: 'Haftalık Özet',
      route: '/weekly-summary',
    },
    {
      icon: '🔔',
      label: 'Bildirimler',
      route: '/notifications',
    },
    {
      icon: '👑',
      label: 'Üyelik',
      route: '/subscription',
      badge: subscription?.plan === 'free' ? 'Pro\'ya Geç' : undefined,
    },
  ];

  const secondaryMenuItems: MenuItem[] = [
    {
      icon: '❓',
      label: 'Yardım',
      route: '/help',
    },
    {
      icon: '📄',
      label: 'Gizlilik Politikası',
      route: '/privacy',
    },
    {
      icon: '📋',
      label: 'Kullanım Koşulları',
      route: '/terms',
    },
  ];

  const isPro = subscription?.plan !== 'free';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity
          style={styles.overlayTouch}
          activeOpacity={1}
          onPress={onClose}
        />

        <Animated.View
          style={[
            styles.drawer,
            { transform: [{ translateX: slideAnim }] }
          ]}
        >
          {/* Header - Kullanıcı Bilgisi */}
          <View style={styles.header}>
            <View style={styles.avatarContainer}>
              <Text style={styles.avatarText}>
                {profile?.name?.charAt(0).toUpperCase() || '👤'}
              </Text>
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{profile?.name || 'Kullanıcı'}</Text>
              <View style={styles.planBadge}>
                <Text style={styles.planBadgeText}>
                  {isPro ? '👑 Pro Üye' : '🆓 Ücretsiz'}
                </Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Streak Banner */}
          <View style={styles.streakBanner}>
            <Text style={styles.streakIcon}>🔥</Text>
            <View style={styles.streakInfo}>
              <Text style={styles.streakValue}>{profile?.streak || 0} Gün</Text>
              <Text style={styles.streakLabel}>Mevcut Seri</Text>
            </View>
            <View style={styles.streakDivider} />
            <View style={styles.streakInfo}>
              <Text style={styles.streakValue}>{profile?.longest_streak || 0} Gün</Text>
              <Text style={styles.streakLabel}>En Uzun Seri</Text>
            </View>
          </View>

          <ScrollView style={styles.menuContent}>
            {/* Ana Menü */}
            <View style={styles.menuSection}>
              {mainMenuItems.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.menuItem}
                  onPress={() => item.route && handleNavigate(item.route)}
                >
                  <Text style={styles.menuIcon}>{item.icon}</Text>
                  <Text style={styles.menuLabel}>{item.label}</Text>
                  {item.badge && (
                    <View style={styles.menuBadge}>
                      <Text style={styles.menuBadgeText}>{item.badge}</Text>
                    </View>
                  )}
                  <Text style={styles.menuArrow}>›</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Ayırıcı */}
            <View style={styles.divider} />

            {/* İkincil Menü */}
            <View style={styles.menuSection}>
              {secondaryMenuItems.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.menuItem}
                  onPress={() => item.route && handleNavigate(item.route)}
                >
                  <Text style={styles.menuIcon}>{item.icon}</Text>
                  <Text style={styles.menuLabel}>{item.label}</Text>
                  <Text style={styles.menuArrow}>›</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Ayırıcı */}
            <View style={styles.divider} />

            {/* Çıkış */}
            <TouchableOpacity
              style={[styles.menuItem, styles.logoutItem]}
              onPress={handleLogout}
            >
              <Text style={styles.menuIcon}>🚪</Text>
              <Text style={[styles.menuLabel, styles.logoutLabel]}>Çıkış Yap</Text>
            </TouchableOpacity>
          </ScrollView>

          {/* Footer - Versiyon */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>FitTakip v1.0.0</Text>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    flexDirection: 'row',
  },
  overlayTouch: {
    flex: 1,
  },
  drawer: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: DRAWER_WIDTH,
    backgroundColor: Colors.background,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    backgroundColor: Colors.primary,
  },
  avatarContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.primary,
  },
  userInfo: {
    flex: 1,
    marginLeft: 12,
  },
  userName: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.white,
    marginBottom: 4,
  },
  planBadge: {
    backgroundColor: Colors.white + '30',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  planBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.white,
  },
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    fontSize: 20,
    color: Colors.white,
  },
  streakBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    margin: 16,
    padding: 16,
    borderRadius: 16,
  },
  streakIcon: {
    fontSize: 28,
    marginRight: 12,
  },
  streakInfo: {
    flex: 1,
    alignItems: 'center',
  },
  streakValue: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
  },
  streakLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  streakDivider: {
    width: 1,
    height: 30,
    backgroundColor: Colors.border,
    marginHorizontal: 12,
  },
  menuContent: {
    flex: 1,
  },
  menuSection: {
    paddingHorizontal: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    marginVertical: 2,
  },
  menuIcon: {
    fontSize: 22,
    width: 32,
    textAlign: 'center',
    marginRight: 12,
  },
  menuLabel: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: Colors.text,
  },
  menuBadge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
  },
  menuBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.white,
  },
  menuArrow: {
    fontSize: 20,
    color: Colors.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: 20,
    marginVertical: 12,
  },
  logoutItem: {
    marginHorizontal: 8,
    marginBottom: 20,
  },
  logoutLabel: {
    color: Colors.error,
  },
  footer: {
    padding: 16,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  footerText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
});
