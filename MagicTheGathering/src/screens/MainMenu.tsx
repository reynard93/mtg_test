import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ImageBackground } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../components/ui/theme';

interface MainMenuProps {
  onPlay: () => void;
  onDeckBuilder: () => void;
  onMultiplayer: () => void;
  onSettings: () => void;
}

export function MainMenu({ onPlay, onDeckBuilder, onMultiplayer, onSettings }: MainMenuProps) {
  return (
    <LinearGradient
      colors={[theme.colors.background.primary, '#0a0a1a']}
      style={styles.container}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Magic: The Gathering</Text>
        <Text style={styles.subtitle}>React Native Edition</Text>
      </View>
      
      <View style={styles.menu}>
        <MenuButton title="Play" onPress={onPlay} primary />
        <MenuButton title="Deck Builder" onPress={onDeckBuilder} />
        <MenuButton title="Multiplayer" onPress={onMultiplayer} />
        <MenuButton title="Settings" onPress={onSettings} />
      </View>
      
      <View style={styles.footer}>
        <Text style={styles.footerText}>v1.0.0</Text>
      </View>
    </LinearGradient>
  );
}

interface MenuButtonProps {
  title: string;
  onPress: () => void;
  primary?: boolean;
}

function MenuButton({ title, onPress, primary }: MenuButtonProps) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.buttonContainer}>
      <LinearGradient
        colors={primary 
          ? [theme.colors.accent.gold, theme.colors.accent.goldDark]
          : ['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.05)']
        }
        style={styles.button}
      >
        <Text style={[styles.buttonText, primary && styles.buttonTextPrimary]}>
          {title}
        </Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 60,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: theme.colors.accent.gold,
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    marginTop: 8,
  },
  menu: {
    width: '100%',
    maxWidth: 300,
    gap: 16,
  },
  buttonContainer: {
    borderRadius: 8,
    overflow: 'hidden',
  },
  button: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    textAlign: 'center',
  },
  buttonTextPrimary: {
    color: '#fff',
  },
  footer: {
    position: 'absolute',
    bottom: 40,
  },
  footerText: {
    color: theme.colors.text.tertiary,
    fontSize: 12,
  },
});
