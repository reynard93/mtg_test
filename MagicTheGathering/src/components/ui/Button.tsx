import React, { useCallback, useEffect } from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  StyleProp,
  ActivityIndicator,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withRepeat,
  withSequence,
  interpolate,
  Easing,
  cancelAnimation,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { theme } from './theme';

// =============================================================================
// TYPES
// =============================================================================

type ButtonVariant = 'primary' | 'secondary' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  onPress?: () => void;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Accessibility label for screen readers */
  accessibilityLabel?: string;
  /** Accessibility hint describing button action */
  accessibilityHint?: string;
}

// =============================================================================
// ANIMATED PRESSABLE
// =============================================================================

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const AnimatedLinearGradient = Animated.createAnimatedComponent(LinearGradient);

// =============================================================================
// VARIANT CONFIGS
// =============================================================================

const variantConfigs: Record<ButtonVariant, {
  gradient: readonly [string, string];
  gradientPressed: readonly [string, string];
  textColor: string;
  borderColor: string;
}> = {
  primary: {
    gradient: ['#C9A227', '#8B6914'] as const,
    gradientPressed: ['#8B6914', '#5D4A0E'] as const,
    textColor: theme.colors.text.inverse,
    borderColor: theme.colors.accent.goldLight,
  },
  secondary: {
    gradient: ['#3D3347', '#2D2636'] as const,
    gradientPressed: ['#2D2636', '#1A1520'] as const,
    textColor: theme.colors.text.primary,
    borderColor: theme.colors.border.default,
  },
  danger: {
    gradient: ['#B83232', '#8B1E1E'] as const,
    gradientPressed: ['#8B1E1E', '#5D1414'] as const,
    textColor: theme.colors.text.primary,
    borderColor: theme.colors.semantic.dangerLight,
  },
};

// =============================================================================
// COMPONENT
// =============================================================================

export function Button({
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  onPress,
  children,
  style,
  accessibilityLabel,
  accessibilityHint,
}: ButtonProps): React.ReactElement {
  const pressed = useSharedValue(0);
  const shimmerPosition = useSharedValue(-1);
  const loadingPulse = useSharedValue(1);
  const config = variantConfigs[variant];
  const sizeConfig = theme.componentSizes.button[size];
  const isDisabled = disabled || loading;

  // Shimmer animation (subtle sweep effect)
  useEffect(() => {
    if (!isDisabled && variant === 'primary') {
      shimmerPosition.value = withRepeat(
        withSequence(
          withTiming(-1, { duration: 0 }),
          withTiming(2, { duration: 2000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      );
    } else {
      cancelAnimation(shimmerPosition);
      shimmerPosition.value = -1;
    }
    return () => cancelAnimation(shimmerPosition);
  }, [isDisabled, variant, shimmerPosition]);

  // Loading pulse animation
  useEffect(() => {
    if (loading) {
      loadingPulse.value = withRepeat(
        withSequence(
          withTiming(0.7, { duration: 600 }),
          withTiming(1, { duration: 600 })
        ),
        -1,
        true
      );
    } else {
      cancelAnimation(loadingPulse);
      loadingPulse.value = 1;
    }
    return () => cancelAnimation(loadingPulse);
  }, [loading, loadingPulse]);

  const handlePressIn = useCallback(() => {
    if (isDisabled) return;
    pressed.value = withSpring(1, { damping: 15, stiffness: 400 });
  }, [pressed, isDisabled]);

  const handlePressOut = useCallback(() => {
    pressed.value = withSpring(0, { damping: 15, stiffness: 300 });
  }, [pressed]);

  const handlePress = useCallback(() => {
    if (isDisabled) return;
    // Contextual haptic based on variant
    const hapticStyle = variant === 'danger' 
      ? Haptics.ImpactFeedbackStyle.Heavy 
      : Haptics.ImpactFeedbackStyle.Medium;
    Haptics.impactAsync(hapticStyle);
    onPress?.();
  }, [isDisabled, variant, onPress]);

  const animatedContainerStyle = useAnimatedStyle(() => {
    const scale = interpolate(pressed.value, [0, 1], [1, 0.96]);
    const translateY = interpolate(pressed.value, [0, 1], [0, 2]);

    return {
      transform: [{ scale }, { translateY }],
      opacity: withTiming(isDisabled ? 0.5 : 1, { duration: 150 }),
    };
  });

  const animatedGradientStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(pressed.value, [0, 1], [1, 0]),
    };
  });

  const animatedPressedGradientStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(pressed.value, [0, 1], [0, 1]),
    };
  });

  const animatedShimmerStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: shimmerPosition.value * 100 }],
      opacity: interpolate(shimmerPosition.value, [-1, 0, 1, 2], [0, 0.3, 0.3, 0]),
    };
  });

  const animatedLoadingStyle = useAnimatedStyle(() => {
    return {
      opacity: loadingPulse.value,
    };
  });

  return (
    <AnimatedPressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || (typeof children === 'string' ? children : undefined)}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={[
        styles.container,
        {
          height: sizeConfig.height,
          paddingHorizontal: sizeConfig.paddingHorizontal,
          borderColor: config.borderColor,
        },
        animatedContainerStyle,
        style,
      ]}
    >
      {/* Base gradient */}
      <AnimatedLinearGradient
        colors={config.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={[styles.gradient, animatedGradientStyle]}
      />

      {/* Pressed gradient overlay */}
      <AnimatedLinearGradient
        colors={config.gradientPressed}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={[styles.gradient, styles.pressedGradient, animatedPressedGradientStyle]}
      />

      {/* Shimmer effect (primary variant only) */}
      {variant === 'primary' && (
        <Animated.View style={[styles.shimmer, animatedShimmerStyle]}>
          <LinearGradient
            colors={['transparent', 'rgba(255, 255, 255, 0.3)', 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      )}

      {/* Inner highlight */}
      <Animated.View style={styles.innerHighlight} />

      {/* Content */}
      {loading ? (
        <Animated.View style={animatedLoadingStyle}>
          <ActivityIndicator 
            size="small" 
            color={config.textColor} 
          />
        </Animated.View>
      ) : (
        <Text
          style={[
            styles.text,
            {
              fontSize: sizeConfig.fontSize,
              color: config.textColor,
            },
          ]}
        >
          {children}
        </Text>
      )}
    </AnimatedPressable>
  );
}

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadows.md,
  } as ViewStyle,
  gradient: {
    ...StyleSheet.absoluteFillObject,
  } as ViewStyle,
  pressedGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  } as ViewStyle,
  shimmer: {
    position: 'absolute',
    top: 0,
    left: '-50%',
    width: '50%',
    height: '100%',
  } as ViewStyle,
  innerHighlight: {
    position: 'absolute',
    top: 1,
    left: 1,
    right: 1,
    height: '50%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderTopLeftRadius: theme.borderRadius.md - 1,
    borderTopRightRadius: theme.borderRadius.md - 1,
  } as ViewStyle,
  text: {
    fontFamily: theme.typography.fontFamily.display,
    fontWeight: theme.typography.fontWeight.semibold,
    letterSpacing: theme.typography.letterSpacing.wide,
    textTransform: 'uppercase',
  } as TextStyle,
});

export default Button;
