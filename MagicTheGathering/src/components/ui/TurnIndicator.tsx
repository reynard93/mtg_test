import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
  withRepeat,
  withDelay,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { theme } from './theme';

// =============================================================================
// PARTICLE CONFIG
// =============================================================================

const PARTICLE_COUNT = 8;
const PARTICLE_ANGLES = Array.from({ length: PARTICLE_COUNT }, (_, i) => (i * 360) / PARTICLE_COUNT);

// =============================================================================
// TYPES
// =============================================================================

interface TurnIndicatorProps {
  turn: number;
  activePlayer: string;
  isYourTurn?: boolean;
}

// =============================================================================
// COMPONENT
// =============================================================================

// Particle component for celebration effect
const CelebrationParticle = React.memo(function CelebrationParticleComponent({ angle, trigger }: { angle: number; trigger: { value: number } }) {
  const animatedStyle = useAnimatedStyle(() => {
    const progress = trigger.value;
    const distance = interpolate(progress, [0, 1], [0, 60]);
    const opacity = interpolate(progress, [0, 0.3, 1], [0, 1, 0]);
    const scale = interpolate(progress, [0, 0.5, 1], [0.5, 1, 0.3]);
    
    const radians = (angle * Math.PI) / 180;
    const translateX = Math.cos(radians) * distance;
    const translateY = Math.sin(radians) * distance;
    
    return {
      opacity,
      transform: [
        { translateX },
        { translateY },
        { scale },
      ],
    };
  });
  
  return (
    <Animated.View style={[styles.particle, animatedStyle]} />
  );
});

// Burst ring effect
const BurstRing = React.memo(function BurstRingComponent({ trigger }: { trigger: { value: number } }) {
  const animatedStyle = useAnimatedStyle(() => {
    const progress = trigger.value;
    const scale = interpolate(progress, [0, 1], [0.5, 2]);
    const opacity = interpolate(progress, [0, 0.3, 1], [0, 0.6, 0]);
    
    return {
      opacity,
      transform: [{ scale }],
    };
  });
  
  return (
    <Animated.View style={[styles.burstRing, animatedStyle]} />
  );
});

function TurnIndicatorComponent({
  turn,
  activePlayer,
  isYourTurn = false,
}: TurnIndicatorProps): React.ReactElement {
  const turnScale = useSharedValue(1);
  const glowOpacity = useSharedValue(0);
  const prevTurn = useSharedValue(turn);
  const prevIsYourTurn = useRef(isYourTurn);
  
  // Celebration animation triggers
  const celebrationTrigger = useSharedValue(0);
  const shimmerPosition = useSharedValue(0);

  // Animate turn number changes
  useEffect(() => {
    if (turn !== prevTurn.value) {
      turnScale.value = withSequence(
        withSpring(1.3, { damping: 8, stiffness: 400 }),
        withSpring(1, { damping: 12, stiffness: 300 })
      );
      
      // Trigger burst effect on turn change
      celebrationTrigger.value = 0;
      celebrationTrigger.value = withTiming(1, { duration: 600, easing: Easing.out(Easing.ease) });
      
      prevTurn.value = turn;
    }
  }, [turn, turnScale, prevTurn, celebrationTrigger]);

  // Celebration when it becomes your turn
  useEffect(() => {
    if (isYourTurn && !prevIsYourTurn.current) {
      // Haptic feedback
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      // Particles and burst
      celebrationTrigger.value = 0;
      celebrationTrigger.value = withTiming(1, { duration: 800, easing: Easing.out(Easing.ease) });
      
      // Shimmer sweep
      shimmerPosition.value = 0;
      shimmerPosition.value = withDelay(
        200,
        withTiming(1, { duration: 600, easing: Easing.inOut(Easing.ease) })
      );
      
      // Extra scale bounce
      turnScale.value = withSequence(
        withSpring(1.15, { damping: 6, stiffness: 300 }),
        withSpring(1, { damping: 10, stiffness: 200 })
      );
    }
    prevIsYourTurn.current = isYourTurn;
  }, [isYourTurn, celebrationTrigger, shimmerPosition, turnScale]);

  // Glow animation when it's your turn
  useEffect(() => {
    if (isYourTurn) {
      glowOpacity.value = withRepeat(
        withSequence(
          withTiming(0.6, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.2, { duration: 1000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
    } else {
      glowOpacity.value = withTiming(0, { duration: 300 });
    }
  }, [isYourTurn, glowOpacity]);

  const animatedTurnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: turnScale.value }],
  }));

  const animatedGlowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));
  
  const animatedShimmerStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(shimmerPosition.value, [0, 1], [-100, 200]) },
    ],
    opacity: interpolate(shimmerPosition.value, [0, 0.5, 1], [0, 0.4, 0]),
  }));

    return (
      <View 
        style={styles.container}
        accessible
        accessibilityLabel={`Turn ${turn}, ${activePlayer}'s turn${isYourTurn ? ' - Your turn' : ''}`}
      >
      {/* Background */}
      <LinearGradient
        colors={['#241E2B', '#1A1520']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.background}
      />

      {/* Your turn glow */}
      <Animated.View style={[styles.yourTurnGlow, animatedGlowStyle]} />
      
      {/* Shimmer effect */}
      <Animated.View style={[styles.shimmer, animatedShimmerStyle]}>
        <LinearGradient
          colors={['transparent', 'rgba(201, 162, 39, 0.4)', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.shimmerGradient}
        />
      </Animated.View>

      {/* Border */}
      <View style={[styles.border, isYourTurn && styles.borderActive]} />

      {/* Content */}
      <View style={styles.content}>
         {/* Turn number section */}
         <View 
           style={styles.turnSection}
           accessible
           accessibilityLabel={`Turn number: ${turn}`}
         >
          <Text style={styles.turnLabel}>TURN</Text>
          <Animated.Text style={[styles.turnNumber, animatedTurnStyle]}>
            {turn}
          </Animated.Text>
          
          {/* Celebration effects - particles */}
          <View style={styles.particleContainer}>
            {PARTICLE_ANGLES.map((angle, index) => (
              <CelebrationParticle 
                key={index} 
                angle={angle} 
                trigger={celebrationTrigger} 
              />
            ))}
            <BurstRing trigger={celebrationTrigger} />
          </View>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

         {/* Active player section */}
         <View 
           style={styles.playerSection}
           accessible
           accessibilityLabel={`Active player: ${activePlayer}${isYourTurn ? ' - Your turn' : ''}`}
         >
          <Text style={styles.playerLabel}>
            {isYourTurn ? 'YOUR TURN' : 'ACTIVE'}
          </Text>
          <Text
            style={[
              styles.playerName,
              isYourTurn && styles.playerNameActive,
            ]}
            numberOfLines={1}
          >
            {activePlayer}
          </Text>
        </View>
      </View>

      {/* Decorative corners */}
      <View style={[styles.corner, styles.cornerTopLeft]} />
      <View style={[styles.corner, styles.cornerTopRight]} />
      <View style={[styles.corner, styles.cornerBottomLeft]} />
      <View style={[styles.corner, styles.cornerBottomRight]} />
    </View>
  );
}

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    height: 56,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    ...theme.shadows.md,
  } as ViewStyle,
  background: {
    ...StyleSheet.absoluteFillObject,
  } as ViewStyle,
  yourTurnGlow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: theme.colors.accent.gold,
  } as ViewStyle,
  shimmer: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: 60,
  } as ViewStyle,
  shimmerGradient: {
    flex: 1,
  } as ViewStyle,
  border: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
  } as ViewStyle,
  borderActive: {
    borderColor: theme.colors.accent.gold,
  } as ViewStyle,
  particleContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 0,
    height: 0,
    alignItems: 'center',
    justifyContent: 'center',
  } as ViewStyle,
  particle: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: theme.colors.accent.gold,
  } as ViewStyle,
  burstRing: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: theme.colors.accent.gold,
  } as ViewStyle,
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing[4],
  } as ViewStyle,
  turnSection: {
    alignItems: 'center',
    minWidth: 50,
  } as ViewStyle,
  turnLabel: {
    fontSize: theme.typography.fontSize.xs,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.text.tertiary,
    letterSpacing: theme.typography.letterSpacing.widest,
  } as TextStyle,
  turnNumber: {
    fontSize: theme.typography.fontSize['2xl'],
    fontWeight: theme.typography.fontWeight.bold,
    fontFamily: theme.typography.fontFamily.mono,
    color: theme.colors.text.gold,
    marginTop: -2,
  } as TextStyle,
  divider: {
    width: 1,
    height: 32,
    backgroundColor: theme.colors.border.subtle,
    marginHorizontal: theme.spacing[4],
  } as ViewStyle,
  playerSection: {
    flex: 1,
    justifyContent: 'center',
  } as ViewStyle,
  playerLabel: {
    fontSize: theme.typography.fontSize.xs,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.text.tertiary,
    letterSpacing: theme.typography.letterSpacing.wide,
  } as TextStyle,
  playerName: {
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text.primary,
    marginTop: 2,
  } as TextStyle,
  playerNameActive: {
    color: theme.colors.text.gold,
  } as TextStyle,
  corner: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderColor: theme.colors.border.goldMuted,
  } as ViewStyle,
  cornerTopLeft: {
    top: 4,
    left: 4,
    borderTopWidth: 1,
    borderLeftWidth: 1,
  } as ViewStyle,
  cornerTopRight: {
    top: 4,
    right: 4,
    borderTopWidth: 1,
    borderRightWidth: 1,
  } as ViewStyle,
  cornerBottomLeft: {
    bottom: 4,
    left: 4,
    borderBottomWidth: 1,
    borderLeftWidth: 1,
  } as ViewStyle,
  cornerBottomRight: {
    bottom: 4,
    right: 4,
    borderBottomWidth: 1,
    borderRightWidth: 1,
  } as ViewStyle,
});

export const TurnIndicator = React.memo(TurnIndicatorComponent);

export default TurnIndicator;
