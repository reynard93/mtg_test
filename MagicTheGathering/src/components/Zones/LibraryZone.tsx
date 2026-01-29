import React, { useCallback } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { usePlayerStore } from '../../store/playerStore';
import { colors, spacing, borderRadius, shadows, typography } from '../ui/theme';

interface LibraryZoneProps {
  playerId: string;
  onPress?: () => void;
  onLongPress?: () => void;
}

/**
 * Library (deck) zone showing card count with draw animation capability
 */
export const LibraryZone: React.FC<LibraryZoneProps> = ({
  playerId,
  onPress,
  onLongPress,
}) => {
  const player = usePlayerStore((state) => state.getPlayer(playerId));
  const libraryCount = player?.library.length || 0;
  
  const scale = useSharedValue(1);
  const topCardOffset = useSharedValue(0);

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(0.95);
  }, []);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1);
  }, []);

  const handlePress = useCallback(() => {
    // Animate top card sliding off
    topCardOffset.value = withSequence(
      withTiming(-30, { duration: 150 }),
      withTiming(0, { duration: 150 })
    );
    onPress?.();
  }, [onPress]);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const topCardStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: topCardOffset.value }],
  }));

  // Calculate stack height based on library size
  const stackHeight = Math.min(libraryCount * 0.5, 10);

  return (
    <Pressable
      onPress={handlePress}
      onLongPress={onLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="button"
      accessibilityLabel={`Library with ${libraryCount} cards`}
      accessibilityHint="Tap to draw a card"
    >
      <Animated.View style={[styles.container, containerStyle]}>
        {/* Stack effect */}
        <View style={[styles.stackBase, { height: stackHeight }]} />
        
        {/* Deck representation */}
        <View style={styles.deckContainer}>
          {libraryCount > 0 && (
            <>
              {/* Bottom cards of stack */}
              {libraryCount > 2 && (
                <View style={[styles.stackedCard, styles.stackCard3]} />
              )}
              {libraryCount > 1 && (
                <View style={[styles.stackedCard, styles.stackCard2]} />
              )}
              
              {/* Top card */}
              <Animated.View style={[styles.topCard, topCardStyle]}>
                <View style={styles.cardBack}>
                  <View style={styles.cardBackInner}>
                    <View style={styles.cardBackOrnament} />
                  </View>
                </View>
              </Animated.View>
            </>
          )}
        </View>

        {/* Count display */}
        <View style={styles.countContainer}>
          <Animated.Text style={styles.count}>{libraryCount}</Animated.Text>
        </View>
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 70,
    height: 100,
    alignItems: 'center',
  },
  stackBase: {
    position: 'absolute',
    bottom: 20,
    width: 64,
    backgroundColor: colors.background.tertiary,
    borderRadius: borderRadius.sm,
  },
  deckContainer: {
    flex: 1,
    width: 64,
    justifyContent: 'flex-end',
    paddingBottom: 20,
  },
  stackedCard: {
    position: 'absolute',
    width: 64,
    height: 88,
    backgroundColor: colors.accent.arcane,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  stackCard2: {
    bottom: 2,
    left: 1,
  },
  stackCard3: {
    bottom: 4,
    left: 2,
  },
  topCard: {
    width: 64,
    height: 88,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
    ...shadows.md,
  },
  cardBack: {
    flex: 1,
    backgroundColor: colors.accent.arcane,
    padding: 4,
  },
  cardBackInner: {
    flex: 1,
    borderWidth: 2,
    borderColor: colors.accent.gold,
    borderRadius: borderRadius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardBackOrnament: {
    width: 30,
    height: 40,
    borderWidth: 2,
    borderColor: colors.border.goldMuted,
    borderRadius: borderRadius.md,
  },
  countContainer: {
    position: 'absolute',
    bottom: 0,
    width: 32,
    height: 20,
    backgroundColor: colors.background.elevated,
    borderRadius: borderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border.gold,
  },
  count: {
    fontSize: typography.fontSize.sm,
    fontWeight: 'bold',
    color: colors.text.gold,
  },
});

export default LibraryZone;
