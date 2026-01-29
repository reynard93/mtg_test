/**
 * Animation hooks for MTG game
 * Provides easy-to-use hooks for common animations
 */

import { useCallback, useRef } from 'react';
import {
  useSharedValue,
  useAnimatedStyle,
  SharedValue,
} from 'react-native-reanimated';
import {
  animateCardDraw,
  animateCardPlay,
  animateTap,
  animateUntap,
  animateDamage,
  animateDeath,
  animateFlip,
  animateSpellCast,
} from '../animations/cardAnimations';
import {
  animateAttack,
  resetAttackPosition,
  animateBlock,
  resetBlockPosition,
  animateCombatDamage,
} from '../animations/combatAnimations';
import {
  animateLifeChange,
  animateManaGain,
  animateManaSpend,
} from '../animations/uiAnimations';

// =============================================================================
// CARD ANIMATION HOOK
// =============================================================================

interface UseCardAnimationReturn {
  translateX: SharedValue<number>;
  translateY: SharedValue<number>;
  scale: SharedValue<number>;
  rotation: SharedValue<number>;
  opacity: SharedValue<number>;
  glow: SharedValue<number>;
  flash: SharedValue<number>;
  shake: SharedValue<number>;
  animatedStyle: ReturnType<typeof useAnimatedStyle>;
  draw: (startX: number, startY: number, endX: number, endY: number, onComplete?: () => void) => void;
  play: (onComplete?: () => void) => void;
  tap: (onComplete?: () => void) => void;
  untap: (onComplete?: () => void) => void;
  takeDamage: (amount: number, onComplete?: () => void) => void;
  die: (onComplete?: () => void) => void;
  flip: (toFront: boolean, onComplete?: () => void) => void;
  castSpell: (onComplete?: () => void) => void;
}

export function useCardAnimation(): UseCardAnimationReturn {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const scale = useSharedValue(1);
  const rotation = useSharedValue(0);
  const opacity = useSharedValue(1);
  const glow = useSharedValue(0);
  const flash = useSharedValue(0);
  const shake = useSharedValue(0);
  const showFront = useSharedValue(true);
  const particleOpacity = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value + shake.value },
      { translateY: translateY.value },
      { scale: scale.value },
      { rotate: `${rotation.value}deg` },
    ],
    opacity: opacity.value,
  }));

  const draw = useCallback((
    startX: number,
    startY: number,
    endX: number,
    endY: number,
    onComplete?: () => void
  ) => {
    animateCardDraw(translateX, translateY, scale, opacity, startX, startY, endX, endY, onComplete);
  }, []);

  const play = useCallback((onComplete?: () => void) => {
    animateCardPlay(translateY, scale, glow, onComplete);
  }, []);

  const tap = useCallback((onComplete?: () => void) => {
    animateTap(rotation, onComplete);
  }, []);

  const untap = useCallback((onComplete?: () => void) => {
    animateUntap(rotation, onComplete);
  }, []);

  const takeDamage = useCallback((amount: number, onComplete?: () => void) => {
    animateDamage(shake, flash, amount, onComplete);
  }, []);

  const die = useCallback((onComplete?: () => void) => {
    animateDeath(scale, opacity, translateY, onComplete);
  }, []);

  const flip = useCallback((toFront: boolean, onComplete?: () => void) => {
    const rotateY = useSharedValue(toFront ? 180 : 0);
    animateFlip(rotateY, showFront, toFront, onComplete);
  }, []);

  const castSpell = useCallback((onComplete?: () => void) => {
    animateSpellCast(glow, scale, particleOpacity, onComplete);
  }, []);

  return {
    translateX,
    translateY,
    scale,
    rotation,
    opacity,
    glow,
    flash,
    shake,
    animatedStyle,
    draw,
    play,
    tap,
    untap,
    takeDamage,
    die,
    flip,
    castSpell,
  };
}

// =============================================================================
// COMBAT ANIMATION HOOK
// =============================================================================

interface UseCombatAnimationReturn {
  attackerTranslateY: SharedValue<number>;
  attackerGlow: SharedValue<number>;
  blockerScale: SharedValue<number>;
  blockerGlow: SharedValue<number>;
  attackerShake: SharedValue<number>;
  blockerShake: SharedValue<number>;
  attackerFlash: SharedValue<number>;
  blockerFlash: SharedValue<number>;
  attackerStyle: ReturnType<typeof useAnimatedStyle>;
  blockerStyle: ReturnType<typeof useAnimatedStyle>;
  attack: (onComplete?: () => void) => void;
  resetAttack: (onComplete?: () => void) => void;
  block: (onComplete?: () => void) => void;
  resetBlock: (onComplete?: () => void) => void;
  dealCombatDamage: (attackerDamage: number, blockerDamage: number, onComplete?: () => void) => void;
}

export function useCombatAnimation(): UseCombatAnimationReturn {
  const attackerTranslateY = useSharedValue(0);
  const attackerGlow = useSharedValue(0);
  const blockerScale = useSharedValue(1);
  const blockerGlow = useSharedValue(0);
  const attackerShake = useSharedValue(0);
  const blockerShake = useSharedValue(0);
  const attackerFlash = useSharedValue(0);
  const blockerFlash = useSharedValue(0);

  const attackerStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: attackerTranslateY.value },
      { translateX: attackerShake.value },
    ],
  }));

  const blockerStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: blockerScale.value },
      { translateX: blockerShake.value },
    ],
  }));

  const attack = useCallback((onComplete?: () => void) => {
    animateAttack(attackerTranslateY, attackerGlow, onComplete);
  }, []);

  const resetAttack = useCallback((onComplete?: () => void) => {
    resetAttackPosition(attackerTranslateY, attackerGlow, onComplete);
  }, []);

  const block = useCallback((onComplete?: () => void) => {
    animateBlock(blockerScale, blockerGlow, onComplete);
  }, []);

  const resetBlock = useCallback((onComplete?: () => void) => {
    resetBlockPosition(blockerScale, blockerGlow, onComplete);
  }, []);

  const dealCombatDamage = useCallback((
    attackerDamage: number,
    blockerDamage: number,
    onComplete?: () => void
  ) => {
    animateCombatDamage(
      attackerShake,
      blockerShake,
      attackerFlash,
      blockerFlash,
      attackerDamage,
      blockerDamage,
      onComplete
    );
  }, []);

  return {
    attackerTranslateY,
    attackerGlow,
    blockerScale,
    blockerGlow,
    attackerShake,
    blockerShake,
    attackerFlash,
    blockerFlash,
    attackerStyle,
    blockerStyle,
    attack,
    resetAttack,
    block,
    resetBlock,
    dealCombatDamage,
  };
}

// =============================================================================
// LIFE ANIMATION HOOK
// =============================================================================

interface UseLifeAnimationReturn {
  scale: SharedValue<number>;
  colorValue: SharedValue<number>;
  animatedStyle: ReturnType<typeof useAnimatedStyle>;
  animateChange: (delta: number, onComplete?: () => void) => void;
}

export function useLifeAnimation(): UseLifeAnimationReturn {
  const scale = useSharedValue(1);
  const colorValue = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const animateChange = useCallback((delta: number, onComplete?: () => void) => {
    animateLifeChange(scale, colorValue, delta, onComplete);
  }, []);

  return {
    scale,
    colorValue,
    animatedStyle,
    animateChange,
  };
}

// =============================================================================
// MANA ANIMATION HOOK
// =============================================================================

interface UseManaAnimationReturn {
  scale: SharedValue<number>;
  glow: SharedValue<number>;
  opacity: SharedValue<number>;
  animatedStyle: ReturnType<typeof useAnimatedStyle>;
  gain: (onComplete?: () => void) => void;
  spend: (onComplete?: () => void) => void;
}

export function useManaAnimation(): UseManaAnimationReturn {
  const scale = useSharedValue(1);
  const glow = useSharedValue(0);
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const gain = useCallback((onComplete?: () => void) => {
    animateManaGain(scale, glow, onComplete);
  }, []);

  const spend = useCallback((onComplete?: () => void) => {
    animateManaSpend(scale, opacity, onComplete);
  }, []);

  return {
    scale,
    glow,
    opacity,
    animatedStyle,
    gain,
    spend,
  };
}

export default {
  useCardAnimation,
  useCombatAnimation,
  useLifeAnimation,
  useManaAnimation,
};
