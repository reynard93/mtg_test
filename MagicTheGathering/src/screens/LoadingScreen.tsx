import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../components/ui/theme';

interface LoadingScreenProps {
  message?: string;
}

export function LoadingScreen({ message = 'Loading...' }: LoadingScreenProps) {
  return (
    <LinearGradient
      colors={[theme.colors.background.primary, '#0a0a1a']}
      style={styles.container}
    >
      <Text style={styles.title}>Magic: The Gathering</Text>
      <ActivityIndicator size="large" color={theme.colors.accent.gold} style={styles.spinner} />
      <Text style={styles.message}>{message}</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: theme.colors.accent.gold,
    marginBottom: 40,
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  spinner: {
    marginBottom: 20,
  },
  message: {
    fontSize: 16,
    color: theme.colors.text.secondary,
  },
});
