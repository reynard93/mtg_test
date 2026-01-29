/**
 * Combat animation utilities
 * Handles attack, block, and damage animations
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
} from 'react-native-reanimated';
import { SPRING_CONFIG, TIMING_CONFIG } from './cardAnimations';

// =============================================================================
// ATTACK ANIMATION
// =============================================================================

/**
 * Animate creature attacking (moves forward toward opponent)
 */
export function animateAttack(
  translateY: SharedValue<number>,
  glow: SharedValue<number>,
  onComplete?: () => void
): void {
  'worklet';
  
  // Move forward
  translateY.value = withSequence(
    withSpring(-30, SPRING_CONFIG.snappy),
    withSpring(-20, SPRING_CONFIG.soft, (finished) => {
      if (finished && onComplete) {
        runOnJS(onComplete)();
      }
    })
  );
  
  // Attack glow (red tint)
  glow.value = withTiming(0.5, TIMING_CONFIG.fast);
}

/**
 * Reset attack position
 */
export function resetAttackPosition(
  translateY: SharedValue<number>,
  glow: SharedValue<number>,
  onComplete?: () => void
): void {
  'worklet';
  
  translateY.value = withSpring(0, SPRING_CONFIG.medium, (finished) => {
    if (finished && onComplete) {
      runOnJS(onComplete)();
    }
  });
  glow.value = withTiming(0, TIMING_CONFIG.normal);
}

// =============================================================================
// BLOCK ANIMATION
// =============================================================================

/**
 * Animate creature blocking (defensive stance)
 */
export function animateBlock(
  scale: SharedValue<number>,
  borderGlow: SharedValue<number>,
  onComplete?: () => void
): void {
  'worklet';
  
  // Defensive pulse
  scale.value = withSequence(
    withSpring(1.1, SPRING_CONFIG.bouncy),
    withSpring(1.05, SPRING_CONFIG.soft, (finished) => {
      if (finished && onComplete) {
        runOnJS(onComplete)();
      }
    })
  );
  
  // Blue defensive glow
  borderGlow.value = withTiming(0.7, TIMING_CONFIG.fast);
}

/**
 * Reset block position
 */
export function resetBlockPosition(
  scale: SharedValue<number>,
  borderGlow: SharedValue<number>,
  onComplete?: () => void
): void {
  'worklet';
  
  scale.value = withSpring(1, SPRING_CONFIG.medium, (finished) => {
    if (finished && onComplete) {
      runOnJS(onComplete)();
    }
  });
  borderGlow.value = withTiming(0, TIMING_CONFIG.normal);
}

// =============================================================================
// COMBAT DAMAGE ANIMATION
// =============================================================================

/**
 * Animate combat damage exchange between creatures
 */
export function animateCombatDamage(
  attackerShake: SharedValue<number>,
  blockerShake: SharedValue<number>,
  attackerFlash: SharedValue<number>,
  blockerFlash: SharedValue<number>,
  attackerDamage: number,
  blockerDamage: number,
  onComplete?: () => void
): void {
  'worklet';
  
  const attackerIntensity = Math.min(blockerDamage * 2, 10);
  const blockerIntensity = Math.min(attackerDamage * 2, 10);
  
  // Both creatures shake simultaneously
  if (blockerDamage > 0) {
    attackerShake.value = withSequence(
      withTiming(attackerIntensity, { duration: 50 }),
      withTiming(-attackerIntensity, { duration: 50 }),
      withTiming(attackerIntensity * 0.5, { duration: 50 }),
      withTiming(0, { duration: 50 })
    );
    attackerFlash.value = withSequence(
      withTiming(0.6, { duration: 100 }),
      withTiming(0, { duration: 300 })
    );
  }
  
  if (attackerDamage > 0) {
    blockerShake.value = withSequence(
      withTiming(blockerIntensity, { duration: 50 }),
      withTiming(-blockerIntensity, { duration: 50 }),
      withTiming(blockerIntensity * 0.5, { duration: 50 }),
      withTiming(0, { duration: 50 }, (finished) => {
        if (finished && onComplete) {
          runOnJS(onComplete)();
        }
      })
    );
    blockerFlash.value = withSequence(
      withTiming(0.6, { duration: 100 }),
      withTiming(0, { duration: 300 })
    );
  } else if (onComplete) {
    // If no blocker damage, complete after attacker animation
    runOnJS(onComplete)();
  }
}

// =============================================================================
// COMBAT PHASE INDICATOR
// =============================================================================

/**
 * Animate combat phase transition
 */
export function animateCombatPhase(
  opacity: SharedValue<number>,
  scale: SharedValue<number>,
  translateY: SharedValue<number>,
  onComplete?: () => void
): void {
  'worklet';
  
  // Reset
  opacity.value = 0;
  scale.value = 0.8;
  translateY.value = -20;
  
  // Animate in
  opacity.value = withTiming(1, TIMING_CONFIG.fast);
  scale.value = withSpring(1, SPRING_CONFIG.bouncy);
  translateY.value = withSpring(0, SPRING_CONFIG.medium);
  
  // Hold, then fade out
  opacity.value = withDelay(
    1500,
    withTiming(0, TIMING_CONFIG.normal, (finished) => {
      if (finished && onComplete) {
        runOnJS(onComplete)();
      }
    })
  );
}

// =============================================================================
// FIRST STRIKE / DOUBLE STRIKE INDICATOR
// =============================================================================

/**
 * Animate first strike damage phase
 */
export function animateFirstStrike(
  glow: SharedValue<number>,
  pulse: SharedValue<number>,
  onComplete?: () => void
): void {
  'worklet';
  
  // Quick bright flash
  glow.value = withSequence(
    withTiming(1, { duration: 100 }),
    withTiming(0.5, { duration: 200 })
  );
  
  // Pulse effect
  pulse.value = withSequence(
    withSpring(1.15, SPRING_CONFIG.snappy),
    withSpring(1, SPRING_CONFIG.soft, (finished) => {
      if (finished && onComplete) {
        runOnJS(onComplete)();
      }
    })
  );
}

// =============================================================================
// TRAMPLE DAMAGE ANIMATION
// =============================================================================

/**
 * Animate trample damage going through to player
 */
export function animateTrampleDamage(
  translateY: SharedValue<number>,
  opacity: SharedValue<number>,
  scale: SharedValue<number>,
  damageAmount: number,
  onComplete?: () => void
): void {
  'worklet';
  
  // Damage indicator appears and moves toward player
  opacity.value = 1;
  scale.value = 1;
  translateY.value = 0;
  
  translateY.value = withTiming(
    -100,
    { duration: 600, easing: Easing.out(Easing.ease) }
  );
  
  scale.value = withDelay(
    300,
    withTiming(1.5, { duration: 300 })
  );
  
  opacity.value = withDelay(
    400,
    withTiming(0, { duration: 200 }, (finished) => {
      if (finished && onComplete) {
        runOnJS(onComplete)();
      }
    })
  );
}

export default {
  animateAttack,
  resetAttackPosition,
  animateBlock,
  resetBlockPosition,
  animateCombatDamage,
  animateCombatPhase,
  animateFirstStrike,
  animateTrampleDamage,
};
