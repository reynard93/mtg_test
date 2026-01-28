import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  Dimensions,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  runOnJS,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { theme } from './theme';

// =============================================================================
// TYPES
// =============================================================================

type ToastType = 'info' | 'success' | 'error';

interface ToastProps {
  message: string;
  type?: ToastType;
  visible: boolean;
  onDismiss?: () => void;
  duration?: number;
  position?: 'top' | 'bottom';
}

// =============================================================================
// CONSTANTS
// =============================================================================

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TOAST_WIDTH = Math.min(SCREEN_WIDTH - 32, 400);
const DEFAULT_DURATION = 3000;

// =============================================================================
// TYPE CONFIGS
// =============================================================================

interface ToastTypeConfig {
  gradient: readonly [string, string];
  borderColor: string;
  iconColor: string;
  icon: string;
}

const TYPE_CONFIGS: Record<ToastType, ToastTypeConfig> = {
  info: {
    gradient: ['#2D3A4D', '#1A2433'] as const,
    borderColor: theme.colors.accent.frost,
    iconColor: theme.colors.accent.frost,
    icon: 'ℹ',
  },
  success: {
    gradient: ['#1D3D2D', '#0F2A1A'] as const,
    borderColor: theme.colors.semantic.success,
    iconColor: theme.colors.semantic.successLight,
    icon: '✓',
  },
  error: {
    gradient: ['#3D1D1D', '#2A0F0F'] as const,
    borderColor: theme.colors.semantic.danger,
    iconColor: theme.colors.semantic.dangerLight,
    icon: '!',
  },
};

// =============================================================================
// COMPONENT
// =============================================================================

export function Toast({
  message,
  type = 'info',
  visible,
  onDismiss,
  duration = DEFAULT_DURATION,
  position = 'top',
}: ToastProps): React.ReactElement | null {
  const translateY = useSharedValue(position === 'top' ? -100 : 100);
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.9);

  const config = TYPE_CONFIGS[type];

  const handleDismiss = useCallback(() => {
    onDismiss?.();
  }, [onDismiss]);

  useEffect(() => {
    if (visible) {
      // Haptic feedback on show
      if (type === 'error') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      } else if (type === 'success') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }

      // Animate in
      translateY.value = withSpring(0, { damping: 15, stiffness: 300 });
      opacity.value = withTiming(1, { duration: 200 });
      scale.value = withSpring(1, { damping: 15, stiffness: 300 });

      // Auto dismiss
      if (duration > 0 && onDismiss) {
        translateY.value = withDelay(
          duration,
          withTiming(position === 'top' ? -100 : 100, { duration: 200 }, () => {
            runOnJS(handleDismiss)();
          })
        );
        opacity.value = withDelay(
          duration,
          withTiming(0, { duration: 200 })
        );
        scale.value = withDelay(
          duration,
          withTiming(0.9, { duration: 200 })
        );
      }
    } else {
      // Animate out
      translateY.value = withTiming(position === 'top' ? -100 : 100, { duration: 200 });
      opacity.value = withTiming(0, { duration: 200 });
      scale.value = withTiming(0.9, { duration: 200 });
    }
  }, [visible, duration, position, type, translateY, opacity, scale, onDismiss, handleDismiss]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { scale: scale.value },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.container,
        position === 'top' ? styles.positionTop : styles.positionBottom,
        animatedStyle,
      ]}
      pointerEvents="box-none"
    >
      <View style={styles.toast}>
        {/* Background gradient */}
        <LinearGradient
          colors={config.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.background}
        />

        {/* Border */}
        <View
          style={[
            styles.border,
            { borderColor: config.borderColor },
          ]}
        />

        {/* Left accent line */}
        <View
          style={[
            styles.accentLine,
            { backgroundColor: config.borderColor },
          ]}
        />

        {/* Content */}
        <View style={styles.content}>
          {/* Icon */}
          <View
            style={[
              styles.iconContainer,
              { backgroundColor: `${config.borderColor}20` },
            ]}
          >
            <Text style={[styles.icon, { color: config.iconColor }]}>
              {config.icon}
            </Text>
          </View>

          {/* Message */}
          <Text style={styles.message} numberOfLines={2}>
            {message}
          </Text>
        </View>

        {/* Shimmer effect */}
        <View style={styles.shimmer} />
      </View>
    </Animated.View>
  );
}

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 9999,
  } as ViewStyle,
  positionTop: {
    top: 60,
  } as ViewStyle,
  positionBottom: {
    bottom: 60,
  } as ViewStyle,
  toast: {
    width: TOAST_WIDTH,
    minHeight: 56,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    ...theme.shadows.lg,
  } as ViewStyle,
  background: {
    ...StyleSheet.absoluteFillObject,
  } as ViewStyle,
  border: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
  } as ViewStyle,
  accentLine: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  } as ViewStyle,
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing[3],
    paddingHorizontal: theme.spacing[4],
    paddingLeft: theme.spacing[4] + 4,
  } as ViewStyle,
  iconContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing[3],
  } as ViewStyle,
  icon: {
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.bold,
  } as TextStyle,
  message: {
    flex: 1,
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.text.primary,
    lineHeight: theme.typography.fontSize.md * theme.typography.lineHeight.normal,
  } as TextStyle,
  shimmer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '50%',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  } as ViewStyle,
});

export default Toast;
