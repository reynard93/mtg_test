import React, { useCallback, useRef, useEffect } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
  interpolateColor,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { theme } from './theme';

// =============================================================================
// TYPES
// =============================================================================

interface LifeCounterProps {
  life: number;
  onChange: (newLife: number) => void;
  playerId: string;
  minLife?: number;
  maxLife?: number;
}

// =============================================================================
// CONSTANTS
// =============================================================================

const LONG_PRESS_DELAY = 400;
const REPEAT_INTERVAL = 100;
const LOW_LIFE_THRESHOLD = 5;

// =============================================================================
// COMPONENT
// =============================================================================

export function LifeCounter({
  life,
  onChange,
  playerId: _playerId,
  minLife = -999,
  maxLife = 999,
}: LifeCounterProps): React.ReactElement {
  const lifeScale = useSharedValue(1);
  const lifeColorProgress = useSharedValue(life <= LOW_LIFE_THRESHOLD ? 1 : 0);
  const decrementPressed = useSharedValue(0);
  const incrementPressed = useSharedValue(0);

  const repeatIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isLongPressing = useRef(false);

  // Update color when life changes
  useEffect(() => {
    lifeColorProgress.value = withTiming(
      life <= LOW_LIFE_THRESHOLD ? 1 : 0,
      { duration: 300 }
    );
  }, [life, lifeColorProgress]);

  const animateLifeChange = useCallback(() => {
    lifeScale.value = withSequence(
      withSpring(1.15, { damping: 8, stiffness: 400 }),
      withSpring(1, { damping: 12, stiffness: 300 })
    );
  }, [lifeScale]);

  const handleIncrement = useCallback(() => {
    if (life < maxLife) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onChange(life + 1);
      animateLifeChange();
    }
  }, [life, maxLife, onChange, animateLifeChange]);

  const handleDecrement = useCallback(() => {
    if (life > minLife) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onChange(life - 1);
      animateLifeChange();
    }
  }, [life, minLife, onChange, animateLifeChange]);

  const startLongPress = useCallback((action: () => void) => {
    isLongPressing.current = true;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    repeatIntervalRef.current = setInterval(() => {
      if (isLongPressing.current) {
        action();
      }
    }, REPEAT_INTERVAL);
  }, []);

  const stopLongPress = useCallback(() => {
    isLongPressing.current = false;
    if (repeatIntervalRef.current) {
      clearInterval(repeatIntervalRef.current);
      repeatIntervalRef.current = null;
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (repeatIntervalRef.current) {
        clearInterval(repeatIntervalRef.current);
      }
    };
  }, []);

  const handleDecrementPressIn = useCallback(() => {
    decrementPressed.value = withSpring(1, { damping: 15, stiffness: 400 });
  }, [decrementPressed]);

  const handleDecrementPressOut = useCallback(() => {
    decrementPressed.value = withSpring(0, { damping: 15, stiffness: 300 });
    stopLongPress();
  }, [decrementPressed, stopLongPress]);

  const handleIncrementPressIn = useCallback(() => {
    incrementPressed.value = withSpring(1, { damping: 15, stiffness: 400 });
  }, [incrementPressed]);

  const handleIncrementPressOut = useCallback(() => {
    incrementPressed.value = withSpring(0, { damping: 15, stiffness: 300 });
    stopLongPress();
  }, [incrementPressed, stopLongPress]);

  const animatedLifeStyle = useAnimatedStyle(() => {
    const color = interpolateColor(
      lifeColorProgress.value,
      [0, 1],
      [theme.colors.text.primary, theme.colors.semantic.dangerLight]
    );

    return {
      transform: [{ scale: lifeScale.value }],
      color,
    };
  });

  const animatedDecrementStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - decrementPressed.value * 0.1 }],
    opacity: 1 - decrementPressed.value * 0.2,
  }));

  const animatedIncrementStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - incrementPressed.value * 0.1 }],
    opacity: 1 - incrementPressed.value * 0.2,
  }));

  const animatedGlowStyle = useAnimatedStyle(() => ({
    opacity: lifeColorProgress.value * 0.4,
  }));

  return (
    <View style={styles.container}>
      {/* Background */}
      <LinearGradient
        colors={['#241E2B', '#1A1520']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.background}
      />

      {/* Danger glow when low life */}
      <Animated.View style={[styles.dangerGlow, animatedGlowStyle]} />

      {/* Decorative border */}
      <View style={styles.borderOuter}>
        <View style={styles.borderInner} />
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Decrement button */}
        <Pressable
          onPress={handleDecrement}
          onPressIn={handleDecrementPressIn}
          onPressOut={handleDecrementPressOut}
          onLongPress={() => startLongPress(handleDecrement)}
          delayLongPress={LONG_PRESS_DELAY}
          style={styles.buttonTouchArea}
        >
          <Animated.View style={[styles.button, animatedDecrementStyle]}>
            <LinearGradient
              colors={['#3D3347', '#2D2636']}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={styles.buttonGradient}
            />
            <Text style={styles.buttonText}>-</Text>
          </Animated.View>
        </Pressable>

        {/* Life display */}
        <View style={styles.lifeContainer}>
          <Text style={styles.label}>LIFE</Text>
          <Animated.Text style={[styles.lifeText, animatedLifeStyle]}>
            {life}
          </Animated.Text>
        </View>

        {/* Increment button */}
        <Pressable
          onPress={handleIncrement}
          onPressIn={handleIncrementPressIn}
          onPressOut={handleIncrementPressOut}
          onLongPress={() => startLongPress(handleIncrement)}
          delayLongPress={LONG_PRESS_DELAY}
          style={styles.buttonTouchArea}
        >
          <Animated.View style={[styles.button, animatedIncrementStyle]}>
            <LinearGradient
              colors={['#3D3347', '#2D2636']}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={styles.buttonGradient}
            />
            <Text style={styles.buttonText}>+</Text>
          </Animated.View>
        </Pressable>
      </View>

      {/* Corner accents */}
      <View style={[styles.cornerAccent, styles.cornerTopLeft]} />
      <View style={[styles.cornerAccent, styles.cornerTopRight]} />
      <View style={[styles.cornerAccent, styles.cornerBottomLeft]} />
      <View style={[styles.cornerAccent, styles.cornerBottomRight]} />
    </View>
  );
}

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    width: 200,
    height: 100,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    ...theme.shadows.lg,
  } as ViewStyle,
  background: {
    ...StyleSheet.absoluteFillObject,
  } as ViewStyle,
  dangerGlow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: theme.colors.semantic.danger,
  } as ViewStyle,
  borderOuter: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border.gold,
  } as ViewStyle,
  borderInner: {
    ...StyleSheet.absoluteFillObject,
    margin: 2,
    borderRadius: theme.borderRadius.lg - 2,
    borderWidth: 1,
    borderColor: 'rgba(201, 162, 39, 0.2)',
  } as ViewStyle,
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing[3],
  } as ViewStyle,
  buttonTouchArea: {
    padding: theme.spacing[2],
  } as ViewStyle,
  button: {
    width: 44,
    height: 44,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.border.default,
  } as ViewStyle,
  buttonGradient: {
    ...StyleSheet.absoluteFillObject,
  } as ViewStyle,
  buttonText: {
    fontSize: theme.typography.fontSize['2xl'],
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.text.gold,
  } as TextStyle,
  lifeContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  } as ViewStyle,
  label: {
    fontSize: theme.typography.fontSize.xs,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.text.tertiary,
    letterSpacing: theme.typography.letterSpacing.widest,
    marginBottom: theme.spacing[1],
  } as TextStyle,
  lifeText: {
    fontSize: theme.typography.fontSize['4xl'],
    fontWeight: theme.typography.fontWeight.bold,
    fontFamily: theme.typography.fontFamily.mono,
    color: theme.colors.text.primary,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  } as TextStyle,
  cornerAccent: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderColor: theme.colors.accent.gold,
  } as ViewStyle,
  cornerTopLeft: {
    top: 4,
    left: 4,
    borderTopWidth: 2,
    borderLeftWidth: 2,
  } as ViewStyle,
  cornerTopRight: {
    top: 4,
    right: 4,
    borderTopWidth: 2,
    borderRightWidth: 2,
  } as ViewStyle,
  cornerBottomLeft: {
    bottom: 4,
    left: 4,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
  } as ViewStyle,
  cornerBottomRight: {
    bottom: 4,
    right: 4,
    borderBottomWidth: 2,
    borderRightWidth: 2,
  } as ViewStyle,
});

export default LifeCounter;
