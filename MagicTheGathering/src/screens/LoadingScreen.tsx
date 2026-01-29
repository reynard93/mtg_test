import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
  interpolate,
  FadeIn,
  FadeOut,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../components/ui/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PROGRESS_BAR_WIDTH = Math.min(SCREEN_WIDTH - 80, 280);

// MTG-themed loading messages
const LOADING_MESSAGES = [
  'Shuffling library...',
  'Tapping lands...',
  'Drawing cards...',
  'Summoning creatures...',
  'Preparing battlefield...',
  'Charging mana...',
  'Enchanting spells...',
];

interface LoadingScreenProps {
  message?: string;
  progress?: number; // 0-100 for determinate progress
}

export function LoadingScreen({ message, progress }: LoadingScreenProps) {
  const [messageIndex, setMessageIndex] = useState(0);
  const [showMessage, setShowMessage] = useState(true);
  
  // Title glow animation
  const titleGlow = useSharedValue(0);
  const titleScale = useSharedValue(1);
  
  // Progress bar animation (indeterminate)
  const progressPosition = useSharedValue(0);
  const progressGlow = useSharedValue(0);
  
  // Mana orb rotation
  const orbRotation = useSharedValue(0);
  
  // Initialize animations
  useEffect(() => {
    // Title pulse
    titleGlow.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 1500, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
    
    titleScale.value = withRepeat(
      withSequence(
        withTiming(1.02, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
    
    // Progress bar sliding (only for indeterminate)
    if (progress === undefined) {
      progressPosition.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 0 })
        ),
        -1,
        false
      );
    }
    
    // Progress glow
    progressGlow.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 800, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.5, { duration: 800, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
    
    // Orb rotation
    orbRotation.value = withRepeat(
      withTiming(360, { duration: 8000, easing: Easing.linear }),
      -1,
      false
    );
  }, [titleGlow, titleScale, progressPosition, progressGlow, orbRotation, progress]);
  
  // Cycle loading messages
  useEffect(() => {
    if (message) return; // Don't cycle if custom message provided
    
    const interval = setInterval(() => {
      setShowMessage(false);
      setTimeout(() => {
        setMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
        setShowMessage(true);
      }, 200);
    }, 2500);
    
    return () => clearInterval(interval);
  }, [message]);
  
  const displayMessage = message || LOADING_MESSAGES[messageIndex];
  
  const titleAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: titleScale.value }],
    textShadowRadius: interpolate(titleGlow.value, [0, 1], [4, 16]),
    textShadowColor: `rgba(201, 162, 39, ${interpolate(titleGlow.value, [0, 1], [0.4, 0.9])})`,
  }));
  
  const progressBarAnimatedStyle = useAnimatedStyle(() => {
    if (progress !== undefined) {
      // Determinate progress
      return {
        width: `${progress}%`,
      };
    }
    // Indeterminate sliding
    return {
      width: '40%',
      transform: [
        { translateX: interpolate(progressPosition.value, [0, 1], [-50, PROGRESS_BAR_WIDTH]) },
      ],
    };
  });
  
  const progressGlowAnimatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progressGlow.value, [0.5, 1], [0.3, 0.7]),
  }));
  
  const orbAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${orbRotation.value}deg` }],
  }));
  
  return (
    <LinearGradient
      colors={[theme.colors.background.primary, '#0a0a1a']}
      style={styles.container}
    >
      {/* Animated Title */}
      <Animated.Text 
        entering={FadeIn.delay(200).duration(600)}
        style={[styles.title, titleAnimatedStyle]}
      >
        Magic: The Gathering
      </Animated.Text>
      
      {/* Animated Mana Orbs */}
      <Animated.View 
        entering={FadeIn.delay(400).duration(600)}
        style={[styles.orbContainer, orbAnimatedStyle]}
      >
        {['white', 'blue', 'black', 'red', 'green'].map((color, index) => (
          <View
            key={color}
            style={[
              styles.manaOrb,
              {
                backgroundColor: theme.colors.mana[color as keyof typeof theme.colors.mana],
                transform: [
                  { rotate: `${index * 72}deg` },
                  { translateY: -25 },
                ],
              },
            ]}
          />
        ))}
      </Animated.View>
      
      {/* Progress Bar */}
      <Animated.View 
        entering={FadeIn.delay(600).duration(600)}
        style={styles.progressContainer}
      >
        <View style={styles.progressTrack}>
          {/* Glow effect */}
          <Animated.View style={[styles.progressGlow, progressGlowAnimatedStyle]} />
          
          {/* Progress fill */}
          <Animated.View style={[styles.progressFill, progressBarAnimatedStyle]}>
            <LinearGradient
              colors={[theme.colors.accent.goldLight, theme.colors.accent.gold, theme.colors.accent.goldDark]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.progressGradient}
            />
          </Animated.View>
        </View>
        
        {/* Progress percentage (only for determinate) */}
        {progress !== undefined && (
          <Text style={styles.progressText}>{Math.round(progress)}%</Text>
        )}
      </Animated.View>
      
      {/* Animated Message */}
      <View style={styles.messageContainer}>
        {showMessage ? (
          <Animated.Text 
            entering={FadeIn.duration(200)}
            exiting={FadeOut.duration(200)}
            style={styles.message}
          >
            {displayMessage}
          </Animated.Text>
        ) : null}
      </View>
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
    marginBottom: 50,
    textShadowColor: 'rgba(201, 162, 39, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  orbContainer: {
    width: 80,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  manaOrb: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    elevation: 4,
  },
  progressContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  progressTrack: {
    width: PROGRESS_BAR_WIDTH,
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressGlow: {
    position: 'absolute',
    top: -4,
    left: -4,
    right: -4,
    bottom: -4,
    backgroundColor: theme.colors.accent.gold,
    borderRadius: 7,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressGradient: {
    flex: 1,
  },
  progressText: {
    color: theme.colors.text.gold,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 8,
    fontFamily: theme.typography.fontFamily.mono,
  },
  messageContainer: {
    height: 24,
    justifyContent: 'center',
  },
  message: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    letterSpacing: 0.5,
  },
});
