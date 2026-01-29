/**
 * Particle effects system for MTG React Native app
 * Uses react-native-reanimated for smooth 60fps animations
 */

import React, { useEffect, useMemo, useCallback } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withSequence,
  withDelay,
  withRepeat,
  interpolate,
  Easing,
  runOnJS,
  SharedValue,
  cancelAnimation,
} from 'react-native-reanimated';

// =============================================================================
// TYPES
// =============================================================================

export type ManaParticleColor = 'white' | 'blue' | 'black' | 'red' | 'green' | 'colorless' | 'gold';
export type ParticleEffectType = 'burst' | 'sparkle' | 'trail' | 'rain' | 'spiral';

export interface ParticleConfig {
  count: number;
  color: string | string[];
  size: number;
  speed: 'slow' | 'normal' | 'fast';
  spread: number;
  duration: number;
  fadeOut?: boolean;
  gravity?: number;
}

export interface ParticleEmitterProps {
  active: boolean;
  type: ParticleEffectType;
  config?: Partial<ParticleConfig>;
  position?: { x: number; y: number };
  onComplete?: () => void;
  style?: ViewStyle;
}

// =============================================================================
// MANA COLORS
// =============================================================================

export const MANA_PARTICLE_COLORS: Record<ManaParticleColor, string[]> = {
  white: ['#FFFEF0', '#F5E6C8', '#D4C5A0'],
  blue: ['#0E68AB', '#4A9BD9', '#85C1E9'],
  black: ['#4A0080', '#1A1A2E', '#8B5CF6'],
  red: ['#FF4500', '#FF6B35', '#FFB347'],
  green: ['#00A86B', '#4CAF50', '#8BC34A'],
  colorless: ['#C0C0C0', '#A8A8A8', '#808080'],
  gold: ['#C9A227', '#FFD700', '#FFA500'],
};

const SPEED_MULTIPLIERS = {
  slow: 1.5,
  normal: 1,
  fast: 0.6,
};

// =============================================================================
// DEFAULT CONFIGS
// =============================================================================

const DEFAULT_CONFIGS: Record<ParticleEffectType, ParticleConfig> = {
  burst: {
    count: 12,
    color: MANA_PARTICLE_COLORS.gold,
    size: 6,
    speed: 'normal',
    spread: 60,
    duration: 800,
    fadeOut: true,
  },
  sparkle: {
    count: 8,
    color: MANA_PARTICLE_COLORS.white,
    size: 4,
    speed: 'fast',
    spread: 30,
    duration: 600,
    fadeOut: true,
  },
  trail: {
    count: 6,
    color: MANA_PARTICLE_COLORS.blue,
    size: 5,
    speed: 'slow',
    spread: 10,
    duration: 1000,
    fadeOut: true,
    gravity: 0.5,
  },
  rain: {
    count: 10,
    color: MANA_PARTICLE_COLORS.colorless,
    size: 3,
    speed: 'normal',
    spread: 100,
    duration: 1200,
    fadeOut: true,
    gravity: 2,
  },
  spiral: {
    count: 8,
    color: MANA_PARTICLE_COLORS.gold,
    size: 5,
    speed: 'normal',
    spread: 40,
    duration: 1000,
    fadeOut: true,
  },
};

// =============================================================================
// PARTICLE COMPONENT
// =============================================================================

interface ParticleProps {
  index: number;
  trigger: SharedValue<number>;
  type: ParticleEffectType;
  config: ParticleConfig;
  totalCount: number;
}

const Particle = React.memo(({ index, trigger, type, config, totalCount }: ParticleProps) => {
  const angle = (index / totalCount) * 360;
  const radians = (angle * Math.PI) / 180;
  const colorArray = Array.isArray(config.color) ? config.color : [config.color];
  const particleColor = colorArray[index % colorArray.length];
  const speedMultiplier = SPEED_MULTIPLIERS[config.speed];
  const randomOffset = useMemo(() => Math.random() * 20 - 10, []);
  
  const animatedStyle = useAnimatedStyle(() => {
    const progress = trigger.value;
    
    if (type === 'burst') {
      const distance = interpolate(progress, [0, 1], [0, config.spread + randomOffset]);
      const opacity = config.fadeOut 
        ? interpolate(progress, [0, 0.3, 1], [0, 1, 0])
        : interpolate(progress, [0, 0.1, 1], [0, 1, 1]);
      const scale = interpolate(progress, [0, 0.5, 1], [0.5, 1.2, 0.3]);
      
      return {
        opacity,
        transform: [
          { translateX: Math.cos(radians) * distance },
          { translateY: Math.sin(radians) * distance },
          { scale },
        ],
      };
    }
    
    if (type === 'sparkle') {
      const twinkle = interpolate(
        progress,
        [0, 0.25, 0.5, 0.75, 1],
        [0, 1, 0.5, 1, 0]
      );
      const drift = interpolate(progress, [0, 1], [0, (Math.random() - 0.5) * config.spread]);
      
      return {
        opacity: twinkle,
        transform: [
          { translateX: drift },
          { translateY: -interpolate(progress, [0, 1], [0, config.spread * 0.5]) },
          { scale: interpolate(progress, [0, 0.5, 1], [0.3, 1, 0.3]) },
        ],
      };
    }
    
    if (type === 'trail') {
      const delay = index * 0.1;
      const adjustedProgress = Math.max(0, Math.min(1, (progress - delay) / (1 - delay)));
      const gravity = config.gravity || 0;
      
      return {
        opacity: interpolate(adjustedProgress, [0, 0.2, 1], [0, 1, 0]),
        transform: [
          { translateX: interpolate(adjustedProgress, [0, 1], [0, config.spread * Math.cos(radians)]) },
          { translateY: interpolate(adjustedProgress, [0, 1], [0, config.spread * Math.sin(radians) + adjustedProgress * gravity * 50]) },
          { scale: interpolate(adjustedProgress, [0, 0.3, 1], [0.2, 1, 0.1]) },
        ],
      };
    }
    
    if (type === 'rain') {
      const startX = (index / totalCount - 0.5) * config.spread;
      const gravity = config.gravity || 1;
      
      return {
        opacity: interpolate(progress, [0, 0.1, 0.9, 1], [0, 1, 1, 0]),
        transform: [
          { translateX: startX + interpolate(progress, [0, 1], [0, (Math.random() - 0.5) * 10]) },
          { translateY: interpolate(progress, [0, 1], [0, config.spread * gravity]) },
          { scale: interpolate(progress, [0, 0.5, 1], [0.5, 1, 0.5]) },
        ],
      };
    }
    
    if (type === 'spiral') {
      const spiralAngle = radians + progress * Math.PI * 4;
      const distance = interpolate(progress, [0, 1], [0, config.spread]);
      
      return {
        opacity: interpolate(progress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]),
        transform: [
          { translateX: Math.cos(spiralAngle) * distance },
          { translateY: Math.sin(spiralAngle) * distance },
          { scale: interpolate(progress, [0, 0.5, 1], [0.3, 1, 0.3]) },
        ],
      };
    }
    
    return { opacity: 0 };
  });
  
  return (
    <Animated.View
      style={[
        styles.particle,
        {
          width: config.size,
          height: config.size,
          borderRadius: config.size / 2,
          backgroundColor: particleColor,
        },
        animatedStyle,
      ]}
    />
  );
});

// =============================================================================
// PARTICLE EMITTER
// =============================================================================

export function ParticleEmitter({
  active,
  type,
  config: customConfig,
  position,
  onComplete,
  style,
}: ParticleEmitterProps): React.ReactElement | null {
  const defaultConfig = DEFAULT_CONFIGS[type];
  const config: ParticleConfig = useMemo(() => ({
    ...defaultConfig,
    ...customConfig,
  }), [defaultConfig, customConfig]);
  
  const trigger = useSharedValue(0);
  
  const handleComplete = useCallback(() => {
    onComplete?.();
  }, [onComplete]);
  
  useEffect(() => {
    if (active) {
      trigger.value = 0;
      const speedMultiplier = SPEED_MULTIPLIERS[config.speed];
      const duration = config.duration * speedMultiplier;
      
      trigger.value = withTiming(1, { 
        duration, 
        easing: Easing.out(Easing.ease) 
      }, (finished) => {
        if (finished && onComplete) {
          runOnJS(handleComplete)();
        }
      });
    } else {
      cancelAnimation(trigger);
      trigger.value = 0;
    }
    
    return () => {
      cancelAnimation(trigger);
    };
  }, [active, config.duration, config.speed, trigger, handleComplete, onComplete]);
  
  const containerStyle = useMemo(() => [
    styles.emitterContainer,
    position && { left: position.x, top: position.y },
    style,
  ], [position, style]);
  
  // Memoize particle count and config only - trigger is a SharedValue (mutable ref)
  const particleCount = config.count;
  const particles = useMemo(() => 
    Array.from({ length: particleCount }, (_, i) => (
      <Particle
        key={i}
        index={i}
        trigger={trigger}
        type={type}
        config={config}
        totalCount={particleCount}
      />
    )), [particleCount, type, config]);
  
  if (!active) return null;
  
  return (
    <View style={containerStyle} pointerEvents="none">
      {particles}
    </View>
  );
}

// =============================================================================
// HOOKS
// =============================================================================

export interface UseParticleEffectReturn {
  trigger: () => void;
  reset: () => void;
  active: boolean;
  Emitter: React.FC;
}

/**
 * Hook for easy particle effect usage
 */
export function useParticleEffect(
  type: ParticleEffectType,
  config?: Partial<ParticleConfig>
): UseParticleEffectReturn {
  const [active, setActive] = React.useState(false);
  
  // Memoize config to prevent infinite re-renders
  const stableConfig = useMemo(() => config, [JSON.stringify(config)]);
  
  const trigger = useCallback(() => {
    setActive(true);
  }, []);
  
  const reset = useCallback(() => {
    setActive(false);
  }, []);
  
  const handleComplete = useCallback(() => {
    setActive(false);
  }, []);
  
  // Return a render function instead of a JSX element to avoid memo issues
  const Emitter = useCallback(() => (
    <ParticleEmitter
      active={active}
      type={type}
      config={stableConfig}
      onComplete={handleComplete}
    />
  ), [active, type, stableConfig, handleComplete]);
  
  return { trigger, reset, active, Emitter };
}

/**
 * Hook for mana-colored particle effects
 */
export function useManaParticles(
  manaColor: ManaParticleColor,
  effectType: ParticleEffectType = 'burst'
): UseParticleEffectReturn {
  const config = useMemo(() => ({
    color: MANA_PARTICLE_COLORS[manaColor],
  }), [manaColor]);
  
  return useParticleEffect(effectType, config);
}

/**
 * Hook for spell casting particles
 */
export function useSpellParticles(
  colors: ManaParticleColor[] = ['gold']
): UseParticleEffectReturn {
  const config = useMemo(() => ({
    color: colors.flatMap(c => MANA_PARTICLE_COLORS[c]),
    count: 16,
    spread: 80,
    duration: 1000,
  }), [colors]);
  
  return useParticleEffect('spiral', config);
}

/**
 * Hook for damage effect particles
 */
export function useDamageParticles(): UseParticleEffectReturn {
  const config = useMemo(() => ({
    color: MANA_PARTICLE_COLORS.red,
    count: 10,
    spread: 40,
    duration: 600,
  }), []);
  
  return useParticleEffect('burst', config);
}

/**
 * Hook for heal effect particles
 */
export function useHealParticles(): UseParticleEffectReturn {
  const config = useMemo(() => ({
    color: MANA_PARTICLE_COLORS.green,
    count: 8,
    spread: 30,
    duration: 800,
  }), []);
  
  return useParticleEffect('sparkle', config);
}

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  emitterContainer: {
    position: 'absolute',
    width: 0,
    height: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  particle: {
    position: 'absolute',
    shadowColor: '#FFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
  },
});

export default {
  ParticleEmitter,
  useParticleEffect,
  useManaParticles,
  useSpellParticles,
  useDamageParticles,
  useHealParticles,
  MANA_PARTICLE_COLORS,
};
