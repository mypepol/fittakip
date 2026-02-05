import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../theme/colors';

interface ErrorScreenProps {
  title?: string;
  message?: string;
  emoji?: string;
  onRetry?: () => void;
  showHomeButton?: boolean;
}

export const ErrorScreen: React.FC<ErrorScreenProps> = ({
  title = 'Bir şeyler ters gitti',
  message = 'Endişelenme, verileriniz güvende. Lütfen tekrar deneyin.',
  emoji = '😕',
  onRetry,
  showHomeButton = true,
}) => {
  const router = useRouter();

  const handleGoHome = () => {
    try {
      router.replace('/(tabs)');
    } catch {
      // Router kullanılamıyorsa sessizce geç
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.emoji}>{emoji}</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>

        {onRetry && (
          <TouchableOpacity style={styles.retryButton} onPress={onRetry} activeOpacity={0.7}>
            <Text style={styles.retryButtonText}>🔄 Tekrar Dene</Text>
          </TouchableOpacity>
        )}

        {showHomeButton && (
          <TouchableOpacity style={styles.homeButton} onPress={handleGoHome} activeOpacity={0.7}>
            <Text style={styles.homeButtonText}>🏠 Ana Sayfaya Dön</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  content: {
    alignItems: 'center',
    maxWidth: 320,
  },
  emoji: {
    fontSize: 64,
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 10,
  },
  message: {
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  retryButton: {
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 40,
    marginBottom: 12,
    width: '100%',
    alignItems: 'center',
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.white,
  },
  homeButton: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 40,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  homeButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
  },
});
