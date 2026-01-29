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
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import {
  Gesture,
  GestureDetector,
} from 'react-native-gesture-handler';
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
  /** Test ID for testing-library queries */
  testID?: string;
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

const SWIPE_THRESHOLD = 80;

function ToastComponent({
  message,
  type = 'info',
  visible,
  onDismiss,
  duration = DEFAULT_DURATION,
  position = 'top',
  testID,
}: ToastProps): React.ReactElement | null {
  const translateY = useSharedValue(position === 'top' ? -100 : 100);
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.9);
  const isGestureActive = useSharedValue(false);

  const config = TYPE_CONFIGS[type];

  const handleDismiss = useCallback(() => {
    onDismiss?.();
  }, [onDismiss]);

  // Pan gesture for swipe to dismiss
  const panGesture = Gesture.Pan()
    .onStart(() => {
      isGestureActive.value = true;
    })
    .onUpdate((event) => {
      translateX.value = event.translationX;
    })
    .onEnd((event) => {
      isGestureActive.value = false;
      
      // Check if swipe exceeds threshold
      if (Math.abs(event.translationX) > SWIPE_THRESHOLD) {
        // Swipe to dismiss
        const direction = event.translationX > 0 ? 1 : -1;
        translateX.value = withTiming(direction * TOAST_WIDTH * 1.5, { duration: 200 });
        opacity.value = withTiming(0, { duration: 200 }, () => {
          runOnJS(handleDismiss)();
        });
      } else {
        // Snap back to center
        translateX.value = withSpring(0, { damping: 15, stiffness: 300 });
      }
    });

  useEffect(() => {
    if (visible) {
      // Reset horizontal position
      translateX.value = 0;
      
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

      // Auto dismiss (only if not being dragged)
      if (duration > 0 && onDismiss) {
        translateY.value = withDelay(
          duration,
          withTiming(position === 'top' ? -100 : 100, { duration: 200 }, (finished) => {
            if (finished && !isGestureActive.value) {
              runOnJS(handleDismiss)();
            }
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
  }, [visible, duration, position, type, translateY, translateX, opacity, scale, onDismiss, handleDismiss, isGestureActive]);

  const animatedStyle = useAnimatedStyle(() => {
    // Reduce opacity as user swipes further
    const swipeOpacity = interpolate(
      Math.abs(translateX.value),
      [0, SWIPE_THRESHOLD, TOAST_WIDTH],
      [1, 0.8, 0.3],
      Extrapolation.CLAMP
    );
    
    return {
      transform: [
        { translateY: translateY.value },
        { translateX: translateX.value },
        { scale: scale.value },
      ],
      opacity: opacity.value * swipeOpacity,
    };
  });

   return (
     <Animated.View
       testID={testID}
       style={[
         styles.container,
         position === 'top' ? styles.positionTop : styles.positionBottom,
         animatedStyle,
       ]}
       pointerEvents="box-none"
       accessible
       accessibilityRole="alert"
       accessibilityLabel={`${type.charAt(0).toUpperCase() + type.slice(1)} notification`}
       accessibilityLiveRegion="assertive"
     >
       <GestureDetector gesture={panGesture}>
         <Animated.View 
           style={styles.toast}
           accessible
           accessibilityHint="Swipe left or right to dismiss this notification"
         >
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

          {/* Swipe hint indicator */}
          <View style={styles.swipeHint}>
            <View style={styles.swipeHintBar} />
          </View>

          {/* Shimmer effect */}
          <View style={styles.shimmer} />
        </Animated.View>
      </GestureDetector>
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
  swipeHint: {
    position: 'absolute',
    bottom: 4,
    left: 0,
    right: 0,
    alignItems: 'center',
  } as ViewStyle,
  swipeHintBar: {
    width: 32,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  } as ViewStyle,
});

export const Toast = React.memo(ToastComponent);

export default Toast;
