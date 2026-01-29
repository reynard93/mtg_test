/**
 * Card animation utilities using react-native-reanimated
 * Provides reusable worklet functions for smooth 60fps animations
 */

import {
  withSpring,
  withTiming,
  withSequence,
  withDelay,
  Easing,
  SharedValue,
  runOnJS,
} from 'react-native-reanimated';
import { animation } from '../components/ui/theme';

// =============================================================================
// ANIMATION CONFIGS
// =============================================================================

export const SPRING_CONFIG = {
  soft: { damping: 15, stiffness: 100 },
  medium: { damping: 15, stiffness: 200 },
  snappy: { damping: 15, stiffness: 400 },
  bouncy: { damping: 10, stiffness: 150 },
};

export const TIMING_CONFIG = {
  fast: { duration: animation.duration.fast, easing: Easing.out(Easing.ease) },
  normal: { duration: animation.duration.normal, easing: Easing.out(Easing.ease) },
  slow: { duration: animation.duration.slow, easing: Easing.out(Easing.ease) },
};

// =============================================================================
// CARD DRAW ANIMATION
// =============================================================================

/**
 * Animate card drawing from library
 * Card slides from deck position to hand position
 */
export function animateCardDraw(
  translateX: SharedValue<number>,
  translateY: SharedValue<number>,
  scale: SharedValue<number>,
  opacity: SharedValue<number>,
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  onComplete?: () => void
): void {
  'worklet';
  
  // Start from deck position
  translateX.value = startX;
  translateY.value = startY;
  scale.value = 0.8;
  opacity.value = 0;
  
  // Animate to hand
  opacity.value = withTiming(1, TIMING_CONFIG.fast);
  translateX.value = withSpring(endX, SPRING_CONFIG.medium);
  translateY.value = withSpring(endY, SPRING_CONFIG.medium);
  scale.value = withSequence(
    withSpring(1.1, SPRING_CONFIG.bouncy),
    withSpring(1, SPRING_CONFIG.soft, (finished) => {
      if (finished && onComplete) {
        runOnJS(onComplete)();
      }
    })
  );
}

// =============================================================================
// CARD PLAY ANIMATION
// =============================================================================

/**
 * Animate card being played from hand to battlefield/stack
 */
export function animateCardPlay(
  translateY: SharedValue<number>,
  scale: SharedValue<number>,
  glow: SharedValue<number>,
  onComplete?: () => void
): void {
  'worklet';
  
  // Rise up and glow
  translateY.value = withSequence(
    withSpring(-50, SPRING_CONFIG.snappy),
    withTiming(0, TIMING_CONFIG.normal)
  );
  
  scale.value = withSequence(
    withSpring(1.2, SPRING_CONFIG.bouncy),
    withSpring(1, SPRING_CONFIG.medium, (finished) => {
      if (finished && onComplete) {
        runOnJS(onComplete)();
      }
    })
  );
  
  // Glow effect
  glow.value = withSequence(
    withTiming(1, TIMING_CONFIG.fast),
    withDelay(200, withTiming(0, TIMING_CONFIG.normal))
  );
}

// =============================================================================
// TAP/UNTAP ANIMATION
// =============================================================================

/**
 * Animate card tapping (90 degree rotation)
 */
export function animateTap(
  rotation: SharedValue<number>,
  onComplete?: () => void
): void {
  'worklet';
  
  rotation.value = withSpring(90, SPRING_CONFIG.snappy, (finished) => {
    if (finished && onComplete) {
      runOnJS(onComplete)();
    }
  });
}

/**
 * Animate card untapping (back to 0 degrees)
 */
export function animateUntap(
  rotation: SharedValue<number>,
  onComplete?: () => void
): void {
  'worklet';
  
  rotation.value = withSpring(0, SPRING_CONFIG.medium, (finished) => {
    if (finished && onComplete) {
      runOnJS(onComplete)();
    }
  });
}

// =============================================================================
// DAMAGE ANIMATION
// =============================================================================

/**
 * Animate damage being dealt (shake + red flash)
 */
export function animateDamage(
  shake: SharedValue<number>,
  flash: SharedValue<number>,
  amount: number,
  onComplete?: () => void
): void {
  'worklet';
  
  // Intensity based on damage amount
  const intensity = Math.min(amount * 2, 10);
  
  // Shake effect
  shake.value = withSequence(
    withTiming(intensity, { duration: 50 }),
    withTiming(-intensity, { duration: 50 }),
    withTiming(intensity * 0.6, { duration: 50 }),
    withTiming(-intensity * 0.6, { duration: 50 }),
    withTiming(0, { duration: 50 })
  );
  
  // Red flash
  flash.value = withSequence(
    withTiming(0.8, { duration: 100 }),
    withTiming(0, { duration: 300 }, (finished) => {
      if (finished && onComplete) {
        runOnJS(onComplete)();
      }
    })
  );
}

// =============================================================================
// DEATH ANIMATION
// =============================================================================

/**
 * Animate card dying (fade + shrink)
 */
export function animateDeath(
  scale: SharedValue<number>,
  opacity: SharedValue<number>,
  translateY: SharedValue<number>,
  onComplete?: () => void
): void {
  'worklet';
  
  // Shrink and fade
  scale.value = withTiming(0.5, TIMING_CONFIG.slow);
  opacity.value = withTiming(0, TIMING_CONFIG.slow);
  translateY.value = withTiming(30, TIMING_CONFIG.slow, (finished) => {
    if (finished && onComplete) {
      runOnJS(onComplete)();
    }
  });
}

// =============================================================================
// CARD FLIP ANIMATION
// =============================================================================

/**
 * Animate card flipping (reveal morph, etc.)
 */
export function animateFlip(
  rotateY: SharedValue<number>,
  showFront: SharedValue<boolean>,
  toFront: boolean,
  onComplete?: () => void
): void {
  'worklet';
  
  const targetRotation = toFront ? 0 : 180;
  
  rotateY.value = withTiming(
    targetRotation,
    { duration: 400, easing: Easing.inOut(Easing.ease) },
    (finished) => {
      if (finished) {
        showFront.value = toFront;
        if (onComplete) {
          runOnJS(onComplete)();
        }
      }
    }
  );
}

// =============================================================================
// SPELL CAST ANIMATION
// =============================================================================

/**
 * Animate spell casting (glow + particles effect)
 */
export function animateSpellCast(
  glow: SharedValue<number>,
  scale: SharedValue<number>,
  particleOpacity: SharedValue<number>,
  onComplete?: () => void
): void {
  'worklet';
  
  // Initial burst
  scale.value = withSequence(
    withSpring(1.3, SPRING_CONFIG.bouncy),
    withSpring(1, SPRING_CONFIG.soft)
  );
  
  // Glow pulse
  glow.value = withSequence(
    withTiming(1, TIMING_CONFIG.fast),
    withTiming(0.5, TIMING_CONFIG.normal),
    withTiming(0, TIMING_CONFIG.slow, (finished) => {
      if (finished && onComplete) {
        runOnJS(onComplete)();
      }
    })
  );
  
  // Particle fade
  particleOpacity.value = withSequence(
    withTiming(1, TIMING_CONFIG.fast),
    withDelay(300, withTiming(0, TIMING_CONFIG.normal))
  );
}

// =============================================================================
// SHUFFLE ANIMATION
// =============================================================================

/**
 * Animate library shuffle
 */
export function animateShuffle(
  cards: SharedValue<number>[],
  onComplete?: () => void
): void {
  'worklet';
  
  cards.forEach((card, index) => {
    card.value = withSequence(
      withDelay(
        index * 30,
        withTiming(
          (Math.random() - 0.5) * 20,
          { duration: 150 }
        )
      ),
      withTiming(0, { duration: 150 }, (finished) => {
        if (finished && index === cards.length - 1 && onComplete) {
          runOnJS(onComplete)();
        }
      })
    );
  });
}

export default {
  animateCardDraw,
  animateCardPlay,
  animateTap,
  animateUntap,
  animateDamage,
  animateDeath,
  animateFlip,
  animateSpellCast,
  animateShuffle,
  SPRING_CONFIG,
  TIMING_CONFIG,
};
