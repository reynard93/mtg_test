import React, { useCallback } from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  StyleProp,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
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
  onPress?: () => void;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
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
  onPress,
  children,
  style,
}: ButtonProps): React.ReactElement {
  const pressed = useSharedValue(0);
  const config = variantConfigs[variant];
  const sizeConfig = theme.componentSizes.button[size];

  const handlePressIn = useCallback(() => {
    pressed.value = withSpring(1, { damping: 15, stiffness: 400 });
  }, [pressed]);

  const handlePressOut = useCallback(() => {
    pressed.value = withSpring(0, { damping: 15, stiffness: 300 });
  }, [pressed]);

  const handlePress = useCallback(() => {
    if (disabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress?.();
  }, [disabled, onPress]);

  const animatedContainerStyle = useAnimatedStyle(() => {
    const scale = interpolate(pressed.value, [0, 1], [1, 0.96]);
    const translateY = interpolate(pressed.value, [0, 1], [0, 2]);

    return {
      transform: [{ scale }, { translateY }],
      opacity: withTiming(disabled ? 0.5 : 1, { duration: 150 }),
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

  return (
    <AnimatedPressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      disabled={disabled}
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

      {/* Inner highlight */}
      <Animated.View style={styles.innerHighlight} />

      {/* Content */}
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
