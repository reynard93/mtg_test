import React, { useEffect } from 'react';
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
  Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from './theme';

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

export function TurnIndicator({
  turn,
  activePlayer,
  isYourTurn = false,
}: TurnIndicatorProps): React.ReactElement {
  const turnScale = useSharedValue(1);
  const glowOpacity = useSharedValue(0);
  const prevTurn = useSharedValue(turn);

  // Animate turn number changes
  useEffect(() => {
    if (turn !== prevTurn.value) {
      turnScale.value = withSequence(
        withSpring(1.2, { damping: 8, stiffness: 400 }),
        withSpring(1, { damping: 12, stiffness: 300 })
      );
      prevTurn.value = turn;
    }
  }, [turn, turnScale, prevTurn]);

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

  return (
    <View style={styles.container}>
      {/* Background */}
      <LinearGradient
        colors={['#241E2B', '#1A1520']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.background}
      />

      {/* Your turn glow */}
      <Animated.View style={[styles.yourTurnGlow, animatedGlowStyle]} />

      {/* Border */}
      <View style={[styles.border, isYourTurn && styles.borderActive]} />

      {/* Content */}
      <View style={styles.content}>
        {/* Turn number section */}
        <View style={styles.turnSection}>
          <Text style={styles.turnLabel}>TURN</Text>
          <Animated.Text style={[styles.turnNumber, animatedTurnStyle]}>
            {turn}
          </Animated.Text>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Active player section */}
        <View style={styles.playerSection}>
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
  border: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
  } as ViewStyle,
  borderActive: {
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

export default TurnIndicator;
