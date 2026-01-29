import React, { useCallback, useMemo } from 'react';
import { View, StyleSheet, Pressable, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { CardInstance } from '../../types';
import { usePlayerStore } from '../../store/playerStore';
import { theme, colors, spacing, borderRadius, shadows } from '../ui/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = 80;
const CARD_HEIGHT = 112;
const MAX_FAN_ANGLE = 30; // degrees

interface HandZoneProps {
  playerId: string;
  onCardPress?: (card: CardInstance) => void;
  onCardLongPress?: (card: CardInstance) => void;
  onCardDrag?: (card: CardInstance, position: { x: number; y: number }) => void;
  onCardDrop?: (card: CardInstance, position: { x: number; y: number }) => void;
  selectedCardId?: string | null;
  isOpponentHand?: boolean;
}

interface CardInHandProps {
  card: CardInstance;
  index: number;
  totalCards: number;
  isSelected: boolean;
  isHidden: boolean;
  onPress: () => void;
  onLongPress: () => void;
  onDrag?: (position: { x: number; y: number }) => void;
  onDrop?: (position: { x: number; y: number }) => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * Individual card in hand with fan layout positioning
 */
const CardInHand: React.FC<CardInHandProps> = ({
  card,
  index,
  totalCards,
  isSelected,
  isHidden,
  onPress,
  onLongPress,
  onDrag,
  onDrop,
}) => {
  const translateY = useSharedValue(0);
  const translateX = useSharedValue(0);
  const scale = useSharedValue(1);
  const zIndex = useSharedValue(index);
  const isDragging = useSharedValue(false);

  // Calculate fan layout position
  const fanPosition = useMemo(() => {
    const centerIndex = (totalCards - 1) / 2;
    const offset = index - centerIndex;
    const maxOffset = Math.max(1, (totalCards - 1) / 2);
    
    // Normalize offset to -1 to 1 range
    const normalizedOffset = offset / maxOffset;
    
    // Calculate rotation (cards fan out from center)
    const rotation = normalizedOffset * MAX_FAN_ANGLE;
    
    // Calculate horizontal offset for overlapping cards
    const overlapFactor = Math.min(1, SCREEN_WIDTH / (totalCards * CARD_WIDTH * 0.6));
    const horizontalOffset = offset * CARD_WIDTH * 0.5 * overlapFactor;
    
    // Cards at edges are slightly lower (arc effect)
    const verticalOffset = Math.abs(normalizedOffset) * 15;
    
    return { rotation, horizontalOffset, verticalOffset };
  }, [index, totalCards]);

  const handlePressIn = useCallback(() => {
    if (!isHidden) {
      scale.value = withSpring(1.1);
      translateY.value = withSpring(-20);
      zIndex.value = 100;
    }
  }, [isHidden]);

  const handlePressOut = useCallback(() => {
    if (!isDragging.value) {
      scale.value = withSpring(1);
      translateY.value = withSpring(0);
      zIndex.value = index;
    }
  }, [index]);

  const dragGesture = Gesture.Pan()
    .onStart(() => {
      if (!isHidden) {
        isDragging.value = true;
        zIndex.value = 100;
      }
    })
    .onUpdate((event) => {
      if (!isHidden) {
        translateX.value = event.translationX;
        translateY.value = event.translationY - 20;
        onDrag?.({ x: event.absoluteX, y: event.absoluteY });
      }
    })
    .onEnd((event) => {
      if (!isHidden) {
        isDragging.value = false;
        onDrop?.({ x: event.absoluteX, y: event.absoluteY });
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
        scale.value = withSpring(1);
        zIndex.value = index;
      }
    });

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: fanPosition.horizontalOffset + translateX.value },
        { translateY: fanPosition.verticalOffset + translateY.value },
        { rotate: `${fanPosition.rotation}deg` },
        { scale: scale.value },
      ],
      zIndex: zIndex.value,
    };
  });

  return (
    <GestureDetector gesture={dragGesture}>
      <AnimatedPressable
        style={[
          styles.cardContainer,
          animatedStyle,
          isSelected && styles.cardSelected,
        ]}
        onPress={onPress}
        onLongPress={onLongPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessibilityRole="button"
        accessibilityLabel={isHidden ? 'Hidden card' : card.card.name}
        accessibilityHint={isHidden ? undefined : 'Tap to select, drag to play'}
      >
        {isHidden ? (
          <View style={styles.cardBack}>
            <View style={styles.cardBackPattern} />
          </View>
        ) : (
          <View style={styles.cardFront}>
            <Animated.Text style={styles.cardName} numberOfLines={2}>
              {card.card.name}
            </Animated.Text>
            <Animated.Text style={styles.cardCost} numberOfLines={1}>
              {card.card.manaCost ? String(card.card.manaCost) : ''}
            </Animated.Text>
            {'power' in card.card && 'toughness' in card.card && (
              <Animated.Text style={styles.cardStats}>
                {(card.card as { power: number; toughness: number }).power}/
                {(card.card as { power: number; toughness: number }).toughness}
              </Animated.Text>
            )}
          </View>
        )}
      </AnimatedPressable>
    </GestureDetector>
  );
};

/**
 * Hand zone displaying cards in a fan layout
 */
export const HandZone: React.FC<HandZoneProps> = ({
  playerId,
  onCardPress,
  onCardLongPress,
  onCardDrag,
  onCardDrop,
  selectedCardId,
  isOpponentHand = false,
}) => {
  const player = usePlayerStore((state) => state.getPlayer(playerId));
  const hand = player?.hand || [];

  const handleCardPress = useCallback((card: CardInstance) => {
    if (!isOpponentHand) {
      onCardPress?.(card);
    }
  }, [isOpponentHand, onCardPress]);

  const handleCardLongPress = useCallback((card: CardInstance) => {
    if (!isOpponentHand) {
      onCardLongPress?.(card);
    }
  }, [isOpponentHand, onCardLongPress]);

  const handleCardDrag = useCallback((card: CardInstance, position: { x: number; y: number }) => {
    if (!isOpponentHand) {
      onCardDrag?.(card, position);
    }
  }, [isOpponentHand, onCardDrag]);

  const handleCardDrop = useCallback((card: CardInstance, position: { x: number; y: number }) => {
    if (!isOpponentHand) {
      onCardDrop?.(card, position);
    }
  }, [isOpponentHand, onCardDrop]);

  return (
    <View 
      style={styles.container}
      accessible={true}
      accessibilityLabel={`${isOpponentHand ? 'Opponent' : 'Your'} hand with ${hand.length} cards`}
    >
      <View style={styles.handIndicator}>
        <Animated.Text style={styles.handCount}>
          {hand.length}
        </Animated.Text>
      </View>
      
      <View style={styles.cardsContainer}>
        {hand.map((card, index) => (
          <CardInHand
            key={card.instanceId}
            card={card}
            index={index}
            totalCards={hand.length}
            isSelected={selectedCardId === card.instanceId}
            isHidden={isOpponentHand}
            onPress={() => handleCardPress(card)}
            onLongPress={() => handleCardLongPress(card)}
            onDrag={(pos) => handleCardDrag(card, pos)}
            onDrop={(pos) => handleCardDrop(card, pos)}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: CARD_HEIGHT + 40,
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[2],
  },
  cardsContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  handIndicator: {
    position: 'absolute',
    left: spacing[2],
    top: spacing[2],
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.background.elevated,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border.gold,
    zIndex: 10,
  },
  handCount: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.text.gold,
  },
  cardContainer: {
    position: 'absolute',
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: borderRadius.md,
    backgroundColor: colors.background.card,
    borderWidth: 1,
    borderColor: colors.border.default,
    ...shadows.md,
  },
  cardSelected: {
    borderColor: colors.accent.gold,
    borderWidth: 2,
    ...shadows.glow,
  },
  cardBack: {
    flex: 1,
    borderRadius: borderRadius.md - 1,
    backgroundColor: colors.accent.arcane,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardBackPattern: {
    width: '80%',
    height: '80%',
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderColor: colors.accent.gold,
    opacity: 0.5,
  },
  cardFront: {
    flex: 1,
    padding: spacing[1],
    justifyContent: 'space-between',
  },
  cardName: {
    fontSize: 9,
    fontWeight: '600',
    color: colors.text.primary,
  },
  cardCost: {
    fontSize: 10,
    color: colors.text.secondary,
    textAlign: 'right',
  },
  cardStats: {
    fontSize: 10,
    fontWeight: 'bold',
    color: colors.text.primary,
    textAlign: 'right',
  },
});

export default HandZone;
