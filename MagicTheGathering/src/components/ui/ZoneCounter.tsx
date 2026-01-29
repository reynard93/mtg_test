import React, { useCallback, useEffect } from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle as RNTextStyle,
  StyleProp,
} from 'react-native';

type TextStyle = RNTextStyle;
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { theme } from './theme';

// =============================================================================
// TYPES
// =============================================================================

type Zone = 'library' | 'graveyard' | 'exile' | 'hand' | 'command';

interface ZoneCounterProps {
  zone: Zone;
  count: number;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

// =============================================================================
// ZONE CONFIG
// =============================================================================

interface ZoneConfig {
  label: string;
  shortLabel: string;
  color: string;
  icon: string;
}

const ZONE_CONFIGS: Record<Zone, ZoneConfig> = {
  library: {
    label: 'Library',
    shortLabel: 'LIB',
    color: theme.colors.accent.frost,
    icon: '📚',
  },
  graveyard: {
    label: 'Graveyard',
    shortLabel: 'GY',
    color: theme.colors.mana.black,
    icon: '💀',
  },
  exile: {
    label: 'Exile',
    shortLabel: 'EXL',
    color: theme.colors.accent.arcane,
    icon: '✨',
  },
  hand: {
    label: 'Hand',
    shortLabel: 'HND',
    color: theme.colors.mana.white,
    icon: '🃏',
  },
  command: {
    label: 'Command',
    shortLabel: 'CMD',
    color: theme.colors.accent.gold,
    icon: '👑',
  },
};

// =============================================================================
// ANIMATED COMPONENTS
// =============================================================================

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// =============================================================================
// COMPONENT
// =============================================================================

function ZoneCounterComponent({
  zone,
  count,
  onPress,
  style,
}: ZoneCounterProps): React.ReactElement {
  const pressed = useSharedValue(0);
  const countScale = useSharedValue(1);
  const prevCount = useSharedValue(count);

  const config = ZONE_CONFIGS[zone];

  // Delta tracking for floating indicator
  const deltaValue = useSharedValue(0);
  const deltaOpacity = useSharedValue(0);
  const deltaTranslateY = useSharedValue(0);
  const flashOpacity = useSharedValue(0);
  const indicatorPulse = useSharedValue(0);

  // Animate count changes
  useEffect(() => {
    if (count !== prevCount.value) {
      const delta = count - prevCount.value;
      
      // Scale animation
      countScale.value = withSequence(
        withSpring(1.3, { damping: 8, stiffness: 400 }),
        withSpring(1, { damping: 12, stiffness: 300 })
      );
      
      // Floating delta indicator
      deltaValue.value = delta;
      deltaOpacity.value = 1;
      deltaTranslateY.value = 0;
      deltaOpacity.value = withTiming(0, { duration: 1000 });
      deltaTranslateY.value = withTiming(-30, { duration: 1000 });
      
      // Flash effect (green for increase, red for decrease)
      flashOpacity.value = 0.4;
      flashOpacity.value = withTiming(0, { duration: 400 });
      
      // Indicator pulse
      indicatorPulse.value = 1;
      indicatorPulse.value = withSequence(
        withTiming(1.5, { duration: 150 }),
        withTiming(1, { duration: 150 })
      );
      
      prevCount.value = count;
    }
  }, [count, countScale, prevCount, deltaValue, deltaOpacity, deltaTranslateY, flashOpacity, indicatorPulse]);

  const handlePressIn = useCallback(() => {
    pressed.value = withSpring(1, { damping: 15, stiffness: 400 });
  }, [pressed]);

  const handlePressOut = useCallback(() => {
    pressed.value = withSpring(0, { damping: 15, stiffness: 300 });
  }, [pressed]);

  const handlePress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress?.();
  }, [onPress]);

  const animatedContainerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - pressed.value * 0.05 }],
    opacity: withTiming(onPress ? 1 : 0.8, { duration: 150 }),
  }));

  const animatedCountStyle = useAnimatedStyle(() => ({
    transform: [{ scale: countScale.value }],
  }));
  
  const animatedDeltaStyle = useAnimatedStyle(() => ({
    opacity: deltaOpacity.value,
    transform: [{ translateY: deltaTranslateY.value }],
  }));
  
  const animatedFlashStyle = useAnimatedStyle(() => ({
    opacity: flashOpacity.value,
    backgroundColor: deltaValue.value >= 0 
      ? theme.colors.semantic.success 
      : theme.colors.semantic.danger,
  }));
  
  const animatedIndicatorStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: indicatorPulse.value }],
  }));

   return (
     <AnimatedPressable
       onPressIn={handlePressIn}
       onPressOut={handlePressOut}
       onPress={onPress ? handlePress : undefined}
       disabled={!onPress}
       accessibilityRole="adjustable"
       accessibilityLabel={`${config.label} zone counter`}
       accessibilityHint={`Contains ${count} cards. ${onPress ? 'Double tap to view zone details.' : ''}`}
       accessibilityValue={{ min: 0, max: 99, now: count }}
       accessibilityLiveRegion="polite"
       style={[styles.container, animatedContainerStyle, style]}
     >
      {/* Background */}
      <LinearGradient
        colors={['#2D2636', '#1A1520']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.background}
      />
      
      {/* Flash effect */}
      <Animated.View style={[styles.flash, animatedFlashStyle]} />

      {/* Zone indicator line */}
      <Animated.View
        style={[
          styles.zoneIndicator,
          { backgroundColor: config.color },
          animatedIndicatorStyle,
        ]}
      />

      {/* Content */}
      <Animated.View style={styles.content}>
        <Text style={styles.zoneLabel}>{config.shortLabel}</Text>
        <Animated.Text
          style={[
            styles.countText,
            { color: config.color },
            animatedCountStyle,
          ]}
        >
          {count}
        </Animated.Text>
      </Animated.View>
      
      {/* Floating delta indicator */}
      <Animated.View style={[styles.deltaContainer, animatedDeltaStyle]}>
        <Animated.Text style={[
          styles.deltaText,
          { color: deltaValue.value >= 0 ? theme.colors.semantic.successLight : theme.colors.semantic.dangerLight }
        ]}>
          {deltaValue.value >= 0 ? '+' : ''}{deltaValue.value}
        </Animated.Text>
      </Animated.View>

      {/* Border */}
      <Animated.View style={styles.border} />
    </AnimatedPressable>
  );
}

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    minWidth: 48,
    height: 36,
    borderRadius: theme.borderRadius.md,
    overflow: 'visible', // Allow delta to overflow
    ...theme.shadows.sm,
  } as ViewStyle,
  background: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: theme.borderRadius.md,
  } as ViewStyle,
  flash: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: theme.borderRadius.md,
  } as ViewStyle,
  zoneIndicator: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    borderTopLeftRadius: theme.borderRadius.md,
    borderBottomLeftRadius: theme.borderRadius.md,
  } as ViewStyle,
  deltaContainer: {
    position: 'absolute',
    top: -8,
    left: 0,
    right: 0,
    alignItems: 'center',
  } as ViewStyle,
  deltaText: {
    fontSize: theme.typography.fontSize.xs,
    fontWeight: theme.typography.fontWeight.bold,
    fontFamily: theme.typography.fontFamily.mono,
  } as TextStyle,
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing[2],
    paddingLeft: theme.spacing[3],
  } as ViewStyle,
  zoneLabel: {
    fontSize: theme.typography.fontSize.xs,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.text.tertiary,
    letterSpacing: theme.typography.letterSpacing.wide,
    marginRight: theme.spacing[1],
  } as TextStyle,
  countText: {
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.bold,
    fontFamily: theme.typography.fontFamily.mono,
  } as TextStyle,
  border: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border.subtle,
  } as ViewStyle,
});

export const ZoneCounter = React.memo(ZoneCounterComponent);

export default ZoneCounter;
