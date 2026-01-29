/**
 * AnimatedBackground - Animated gradient background component
 * Provides reusable animated gradient backgrounds for screens
 */

import React, { useEffect, useMemo } from 'react';
import { StyleSheet, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  interpolate,
  interpolateColor,
  Easing,
  cancelAnimation,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from './theme';

// =============================================================================
// TYPES
// =============================================================================

export type AnimationMode = 'pulse' | 'wave' | 'aurora' | 'static';
export type AnimationSpeed = 'slow' | 'normal' | 'fast';

export interface AnimatedBackgroundProps {
  /** Gradient colors */
  colors?: string[];
  /** Animation mode */
  mode?: AnimationMode;
  /** Animation speed */
  speed?: AnimationSpeed;
  /** Custom style */
  style?: ViewStyle;
  /** Children to render on top */
  children?: React.ReactNode;
}

// =============================================================================
// PRESETS
// =============================================================================

export const GRADIENT_PRESETS = {
  menu: [theme.colors.background.primary, '#0a0a1a', '#1a0a2a'],
  battle: ['#0a0a1a', '#1a1a2a', '#0a1a1a'],
  gold: [theme.colors.accent.goldDark, '#1a1520', '#0a0a1a'],
  mystical: ['#1a0a2a', '#0a1a2a', '#0a0a1a'],
  fire: ['#1a0a0a', '#2a1a0a', '#0a0a0a'],
  nature: ['#0a1a0a', '#0a2a1a', '#0a0a0a'],
  dark: [theme.colors.background.primary, '#0a0a0a', '#000000'],
};

const SPEED_DURATIONS = {
  slow: 8000,
  normal: 5000,
  fast: 3000,
};

// =============================================================================
// ANIMATED LINEAR GRADIENT
// =============================================================================

const AnimatedLinearGradient = Animated.createAnimatedComponent(LinearGradient);

// =============================================================================
// COMPONENT
// =============================================================================

export const AnimatedBackground = React.memo(function AnimatedBackground({
  colors = GRADIENT_PRESETS.menu,
  mode = 'static',
  speed = 'normal',
  style,
  children,
}: AnimatedBackgroundProps): React.ReactElement {
  const progress = useSharedValue(0);
  const duration = SPEED_DURATIONS[speed];
  
  useEffect(() => {
    if (mode === 'static') {
      cancelAnimation(progress);
      progress.value = 0;
      return;
    }
    
    progress.value = 0;
    progress.value = withRepeat(
      withSequence(
        withTiming(1, { 
          duration: duration / 2, 
          easing: Easing.inOut(Easing.ease) 
        }),
        withTiming(0, { 
          duration: duration / 2, 
          easing: Easing.inOut(Easing.ease) 
        })
      ),
      -1,
      true
    );
    
    return () => {
      cancelAnimation(progress);
    };
  }, [mode, duration, progress]);
  
  // Animated styles for different modes
  const animatedPulseStyle = useAnimatedStyle(() => {
    if (mode !== 'pulse') return {};
    
    return {
      opacity: interpolate(progress.value, [0, 1], [0.8, 1]),
    };
  });
  
  const animatedWaveStyle = useAnimatedStyle(() => {
    if (mode !== 'wave') return {};
    
    return {
      transform: [
        { translateY: interpolate(progress.value, [0, 1], [0, 20]) },
        { scaleY: interpolate(progress.value, [0, 1], [1, 1.05]) },
      ],
    };
  });
  
  const animatedAuroraStyle = useAnimatedStyle(() => {
    if (mode !== 'aurora') return {};
    
    return {
      opacity: interpolate(progress.value, [0, 0.5, 1], [0.9, 1, 0.9]),
      transform: [
        { scaleX: interpolate(progress.value, [0, 1], [1, 1.02]) },
        { rotate: `${interpolate(progress.value, [0, 1], [0, 2])}deg` },
      ],
    };
  });
  
  const getAnimatedStyle = () => {
    switch (mode) {
      case 'pulse': return animatedPulseStyle;
      case 'wave': return animatedWaveStyle;
      case 'aurora': return animatedAuroraStyle;
      default: return {};
    }
  };
  
  const containerStyle = useMemo(() => [
    styles.container,
    style,
  ], [style]);
  
  // Get animated style based on mode - don't memoize animated styles
  // as they are worklet-based and referencing them causes infinite loops
  const animatedStyle = getAnimatedStyle();
  
  return (
    <Animated.View style={containerStyle}>
      <AnimatedLinearGradient
        colors={colors as [string, string, ...string[]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={[styles.gradient, animatedStyle]}
      />
      {mode === 'aurora' && (
        <AuroraOverlay progress={progress} colors={colors} />
      )}
      {children}
    </Animated.View>
  );
});

// =============================================================================
// AURORA OVERLAY
// =============================================================================

interface AuroraOverlayProps {
  progress: ReturnType<typeof useSharedValue<number>>;
  colors: string[];
}

const AuroraOverlay = React.memo(function AuroraOverlay({ 
  progress, 
  colors 
}: AuroraOverlayProps): React.ReactElement {
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.5, 1], [0.1, 0.2, 0.1]),
    transform: [
      { translateX: interpolate(progress.value, [0, 1], [-50, 50]) },
      { skewX: `${interpolate(progress.value, [0, 1], [-5, 5])}deg` },
    ],
  }));
  
  return (
    <Animated.View style={[styles.auroraOverlay, animatedStyle]}>
      <LinearGradient
        colors={[
          'transparent',
          colors[1] || colors[0],
          'transparent',
        ]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
    </Animated.View>
  );
});

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  auroraOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.15,
  },
});

export default AnimatedBackground;
