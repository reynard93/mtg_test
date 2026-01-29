/**
 * UI animation utilities
 * Handles life total, mana, and general UI animations
 */

import {
  withSpring,
  withTiming,
  withSequence,
  withDelay,
  withRepeat,
  Easing,
  SharedValue,
  runOnJS,
  interpolateColor,
} from 'react-native-reanimated';
import { SPRING_CONFIG, TIMING_CONFIG } from './cardAnimations';
import { colors } from '../components/ui/theme';

// =============================================================================
// LIFE TOTAL ANIMATION
// =============================================================================

/**
 * Animate life total change
 */
export function animateLifeChange(
  scale: SharedValue<number>,
  color: SharedValue<number>,
  delta: number,
  onComplete?: () => void
): void {
  'worklet';
  
  // Color: 0 = neutral, 1 = gain (green), -1 = loss (red)
  const colorTarget = delta > 0 ? 1 : delta < 0 ? -1 : 0;
  
  // Pulse based on magnitude
  const pulseScale = 1 + Math.min(Math.abs(delta) * 0.05, 0.3);
  
  scale.value = withSequence(
    withSpring(pulseScale, SPRING_CONFIG.bouncy),
    withSpring(1, SPRING_CONFIG.soft, (finished) => {
      if (finished && onComplete) {
        runOnJS(onComplete)();
      }
    })
  );
  
  color.value = withSequence(
    withTiming(colorTarget, TIMING_CONFIG.fast),
    withDelay(500, withTiming(0, TIMING_CONFIG.normal))
  );
}

/**
 * Get interpolated color for life change
 */
export function getLifeChangeColor(colorValue: number): string {
  'worklet';
  
  if (colorValue > 0) {
    return colors.semantic.successLight;
  } else if (colorValue < 0) {
    return colors.semantic.dangerLight;
  }
  return colors.text.primary;
}

// =============================================================================
// MANA ANIMATION
// =============================================================================

/**
 * Animate mana being added to pool
 */
export function animateManaGain(
  scale: SharedValue<number>,
  glow: SharedValue<number>,
  onComplete?: () => void
): void {
  'worklet';
  
  scale.value = withSequence(
    withSpring(1.3, SPRING_CONFIG.bouncy),
    withSpring(1, SPRING_CONFIG.soft, (finished) => {
      if (finished && onComplete) {
        runOnJS(onComplete)();
      }
    })
  );
  
  glow.value = withSequence(
    withTiming(0.8, TIMING_CONFIG.fast),
    withTiming(0, TIMING_CONFIG.slow)
  );
}

/**
 * Animate mana being spent
 */
export function animateManaSpend(
  scale: SharedValue<number>,
  opacity: SharedValue<number>,
  onComplete?: () => void
): void {
  'worklet';
  
  scale.value = withSequence(
    withTiming(0.8, TIMING_CONFIG.fast),
    withSpring(1, SPRING_CONFIG.soft, (finished) => {
      if (finished && onComplete) {
        runOnJS(onComplete)();
      }
    })
  );
  
  opacity.value = withSequence(
    withTiming(0.5, TIMING_CONFIG.fast),
    withTiming(1, TIMING_CONFIG.normal)
  );
}

// =============================================================================
// BUTTON ANIMATIONS
// =============================================================================

/**
 * Animate button press
 */
export function animateButtonPress(
  scale: SharedValue<number>,
  brightness: SharedValue<number>
): void {
  'worklet';
  
  scale.value = withSpring(0.95, SPRING_CONFIG.snappy);
  brightness.value = withTiming(0.8, TIMING_CONFIG.fast);
}

/**
 * Animate button release
 */
export function animateButtonRelease(
  scale: SharedValue<number>,
  brightness: SharedValue<number>,
  onComplete?: () => void
): void {
  'worklet';
  
  scale.value = withSpring(1, SPRING_CONFIG.medium, (finished) => {
    if (finished && onComplete) {
      runOnJS(onComplete)();
    }
  });
  brightness.value = withTiming(1, TIMING_CONFIG.normal);
}

// =============================================================================
// PHASE INDICATOR ANIMATION
// =============================================================================

/**
 * Animate phase transition
 */
export function animatePhaseTransition(
  opacity: SharedValue<number>,
  translateX: SharedValue<number>,
  direction: 'forward' | 'backward',
  onComplete?: () => void
): void {
  'worklet';
  
  const startX = direction === 'forward' ? -20 : 20;
  const midX = 0;
  
  translateX.value = startX;
  opacity.value = 0;
  
  translateX.value = withSpring(midX, SPRING_CONFIG.medium);
  opacity.value = withTiming(1, TIMING_CONFIG.normal, (finished) => {
    if (finished && onComplete) {
      runOnJS(onComplete)();
    }
  });
}

// =============================================================================
// NOTIFICATION ANIMATION
// =============================================================================

/**
 * Animate notification appearance
 */
export function animateNotificationIn(
  translateY: SharedValue<number>,
  opacity: SharedValue<number>,
  scale: SharedValue<number>,
  onComplete?: () => void
): void {
  'worklet';
  
  translateY.value = -50;
  opacity.value = 0;
  scale.value = 0.9;
  
  translateY.value = withSpring(0, SPRING_CONFIG.bouncy);
  opacity.value = withTiming(1, TIMING_CONFIG.fast);
  scale.value = withSpring(1, SPRING_CONFIG.medium, (finished) => {
    if (finished && onComplete) {
      runOnJS(onComplete)();
    }
  });
}

/**
 * Animate notification dismissal
 */
export function animateNotificationOut(
  translateY: SharedValue<number>,
  opacity: SharedValue<number>,
  scale: SharedValue<number>,
  direction: 'up' | 'down' | 'left' | 'right',
  onComplete?: () => void
): void {
  'worklet';
  
  const targetY = direction === 'up' ? -100 : direction === 'down' ? 100 : 0;
  const targetX = direction === 'left' ? -200 : direction === 'right' ? 200 : 0;
  
  translateY.value = withTiming(targetY, TIMING_CONFIG.fast);
  opacity.value = withTiming(0, TIMING_CONFIG.fast);
  scale.value = withTiming(0.8, TIMING_CONFIG.fast, (finished) => {
    if (finished && onComplete) {
      runOnJS(onComplete)();
    }
  });
}

// =============================================================================
// LOADING ANIMATION
// =============================================================================

/**
 * Animate loading spinner
 */
export function animateLoadingPulse(
  scale: SharedValue<number>,
  opacity: SharedValue<number>
): void {
  'worklet';
  
  scale.value = withRepeat(
    withSequence(
      withTiming(1.1, { duration: 600, easing: Easing.inOut(Easing.ease) }),
      withTiming(0.9, { duration: 600, easing: Easing.inOut(Easing.ease) })
    ),
    -1,
    true
  );
  
  opacity.value = withRepeat(
    withSequence(
      withTiming(1, { duration: 600 }),
      withTiming(0.6, { duration: 600 })
    ),
    -1,
    true
  );
}

/**
 * Stop loading animation
 */
export function stopLoadingPulse(
  scale: SharedValue<number>,
  opacity: SharedValue<number>,
  onComplete?: () => void
): void {
  'worklet';
  
  scale.value = withSpring(1, SPRING_CONFIG.soft);
  opacity.value = withTiming(1, TIMING_CONFIG.normal, (finished) => {
    if (finished && onComplete) {
      runOnJS(onComplete)();
    }
  });
}

// =============================================================================
// VICTORY/DEFEAT ANIMATION
// =============================================================================

/**
 * Animate victory celebration
 */
export function animateVictory(
  scale: SharedValue<number>,
  rotation: SharedValue<number>,
  glow: SharedValue<number>,
  onComplete?: () => void
): void {
  'worklet';
  
  scale.value = withSequence(
    withSpring(1.5, SPRING_CONFIG.bouncy),
    withSpring(1.2, SPRING_CONFIG.soft)
  );
  
  rotation.value = withSequence(
    withTiming(-5, { duration: 100 }),
    withTiming(5, { duration: 100 }),
    withTiming(-3, { duration: 100 }),
    withTiming(3, { duration: 100 }),
    withTiming(0, { duration: 100 })
  );
  
  glow.value = withRepeat(
    withSequence(
      withTiming(1, { duration: 500 }),
      withTiming(0.5, { duration: 500 })
    ),
    3,
    true,
    (finished) => {
      if (finished && onComplete) {
        runOnJS(onComplete)();
      }
    }
  );
}

/**
 * Animate defeat
 */
export function animateDefeat(
  scale: SharedValue<number>,
  opacity: SharedValue<number>,
  grayscale: SharedValue<number>,
  onComplete?: () => void
): void {
  'worklet';
  
  scale.value = withTiming(0.9, TIMING_CONFIG.slow);
  opacity.value = withTiming(0.5, TIMING_CONFIG.slow);
  grayscale.value = withTiming(1, TIMING_CONFIG.slow, (finished) => {
    if (finished && onComplete) {
      runOnJS(onComplete)();
    }
  });
}

export default {
  animateLifeChange,
  getLifeChangeColor,
  animateManaGain,
  animateManaSpend,
  animateButtonPress,
  animateButtonRelease,
  animatePhaseTransition,
  animateNotificationIn,
  animateNotificationOut,
  animateLoadingPulse,
  stopLoadingPulse,
  animateVictory,
  animateDefeat,
};
