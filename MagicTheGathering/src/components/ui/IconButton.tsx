import React, { useCallback } from 'react';
import {
  Pressable,
  StyleSheet,
  ViewStyle,
  StyleProp,
  ActivityIndicator,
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

type IconButtonSize = 'sm' | 'md' | 'lg';

interface IconButtonProps {
  icon: React.ReactNode;
  size?: IconButtonSize;
  onPress?: () => void;
  onLongPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  variant?: 'default' | 'ghost' | 'primary' | 'danger';
  /** Required for accessibility */
  accessibilityLabel: string;
  accessibilityHint?: string;
  testID?: string;
}

// =============================================================================
// ANIMATED COMPONENTS
// =============================================================================

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// =============================================================================
// COMPONENT
// =============================================================================

function IconButtonComponent({
  icon,
  size = 'md',
  onPress,
  onLongPress,
  disabled = false,
  loading = false,
  style,
  variant = 'default',
  accessibilityLabel,
  accessibilityHint,
  testID,
}: IconButtonProps): React.ReactElement {
  const pressed = useSharedValue(0);
  const rippleScale = useSharedValue(0);
  const rippleOpacity = useSharedValue(0);
  const sizeConfig = theme.componentSizes.iconButton[size];

  const handlePressIn = useCallback(() => {
    pressed.value = withSpring(1, { damping: 15, stiffness: 400 });
    
    // Trigger ripple effect
    rippleScale.value = 0;
    rippleOpacity.value = 0.4;
    rippleScale.value = withTiming(2.5, { duration: 400 });
    rippleOpacity.value = withTiming(0, { duration: 500 });
  }, [pressed, rippleScale, rippleOpacity]);

  const handlePressOut = useCallback(() => {
    pressed.value = withSpring(0, { damping: 15, stiffness: 300 });
  }, [pressed]);

  const handlePress = useCallback(() => {
    if (disabled || loading) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress?.();
  }, [disabled, loading, onPress]);

  const handleLongPress = useCallback(() => {
    if (disabled || loading) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onLongPress?.();
  }, [disabled, loading, onLongPress]);

  const animatedContainerStyle = useAnimatedStyle(() => {
    const scale = interpolate(pressed.value, [0, 1], [1, 0.9]);

    return {
      transform: [{ scale }],
      opacity: withTiming(disabled || loading ? 0.4 : 1, { duration: 150 }),
    };
  });

  const animatedGlowStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(pressed.value, [0, 1], [0, 0.6]),
    };
  });
  
  const animatedRippleStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: rippleScale.value }],
      opacity: rippleOpacity.value,
    };
  });

  const isGhost = variant === 'ghost';
  const isPrimary = variant === 'primary';
  const isDanger = variant === 'danger';

  return (
     <AnimatedPressable
       onPressIn={handlePressIn}
       onPressOut={handlePressOut}
       onPress={handlePress}
       onLongPress={onLongPress ? handleLongPress : undefined}
       disabled={disabled || loading}
       accessibilityRole="button"
       accessibilityLabel={accessibilityLabel}
       accessibilityHint={accessibilityHint || (onLongPress ? 'Double tap and hold for more options' : undefined)}
       accessibilityState={{ disabled: disabled || loading, busy: loading }}
       testID={testID}
      style={[
        styles.container,
        {
          width: sizeConfig.size,
          height: sizeConfig.size,
          borderRadius: sizeConfig.size / 2,
        },
        isGhost && styles.ghostContainer,
        animatedContainerStyle,
        style,
      ]}
    >
      {/* Background gradient */}
      {!isGhost && (
        <LinearGradient
          colors={['#3D3347', '#2D2636']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={[
            styles.gradient,
            { borderRadius: sizeConfig.size / 2 },
          ]}
        />
      )}

      {/* Ripple effect */}
      <Animated.View
        style={[
          styles.ripple,
          {
            width: sizeConfig.size,
            height: sizeConfig.size,
            borderRadius: sizeConfig.size / 2,
          },
          animatedRippleStyle,
        ]}
      />

      {/* Press glow effect */}
      <Animated.View
        style={[
          styles.glow,
          {
            borderRadius: sizeConfig.size / 2,
          },
          animatedGlowStyle,
        ]}
      />

      {/* Inner border highlight */}
      {!isGhost && (
        <Animated.View
          style={[
            styles.innerBorder,
            {
              borderRadius: sizeConfig.size / 2 - 1,
            },
          ]}
        />
      )}

      {/* Icon or Loading */}
      <Animated.View style={styles.iconContainer}>
        {loading ? (
          <ActivityIndicator 
            size="small" 
            color={theme.colors.text.primary} 
          />
        ) : (
          icon
        )}
      </Animated.View>
    </AnimatedPressable>
  );
}

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    ...theme.shadows.sm,
  } as ViewStyle,
  ghostContainer: {
    backgroundColor: 'transparent',
    borderWidth: 0,
    shadowOpacity: 0,
    elevation: 0,
  } as ViewStyle,
  gradient: {
    ...StyleSheet.absoluteFillObject,
  } as ViewStyle,
  ripple: {
    position: 'absolute',
    backgroundColor: theme.colors.accent.goldLight,
  } as ViewStyle,
  glow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: theme.colors.accent.gold,
  } as ViewStyle,
  innerBorder: {
    position: 'absolute',
    top: 1,
    left: 1,
    right: 1,
    bottom: 1,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  } as ViewStyle,
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  } as ViewStyle,
});

export const IconButton = React.memo(IconButtonComponent);

export default IconButton;
