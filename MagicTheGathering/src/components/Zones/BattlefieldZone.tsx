import React, { useCallback, useMemo } from 'react';
import { View, StyleSheet, Pressable, ScrollView } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import { CardInstance, CardType } from '../../types';
import { useBattlefieldStore } from '../../store/battlefieldStore';
import { theme, colors, spacing, borderRadius, shadows } from '../ui/theme';

// Stable empty array reference to prevent infinite re-renders
const EMPTY_ARRAY: CardInstance[] = [];

interface BattlefieldZoneProps {
  playerId: string;
  isOpponent?: boolean;
  onCardPress?: (card: CardInstance) => void;
  onCardLongPress?: (card: CardInstance) => void;
  selectedCardId?: string | null;
  attackingCreatureIds?: string[];
  blockingCreatureIds?: string[];
}

interface CardOnBattlefieldProps {
  card: CardInstance;
  isSelected: boolean;
  isAttacking: boolean;
  isBlocking: boolean;
  onPress: () => void;
  onLongPress: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * Individual card on the battlefield with tap/attack animations
 */
const CardOnBattlefield: React.FC<CardOnBattlefieldProps> = ({
  card,
  isSelected,
  isAttacking,
  isBlocking,
  onPress,
  onLongPress,
}) => {
  const tapRotation = useSharedValue(card.isTapped ? 1 : 0);
  const attackOffset = useSharedValue(isAttacking ? 1 : 0);
  const scale = useSharedValue(1);

  React.useEffect(() => {
    tapRotation.value = withSpring(card.isTapped ? 1 : 0, {
      damping: 15,
      stiffness: 150,
    });
  }, [card.isTapped]);

  React.useEffect(() => {
    attackOffset.value = withSpring(isAttacking ? 1 : 0, {
      damping: 12,
      stiffness: 100,
    });
  }, [isAttacking]);

  const animatedStyle = useAnimatedStyle(() => {
    const rotation = interpolate(tapRotation.value, [0, 1], [0, 90]);
    const translateY = interpolate(attackOffset.value, [0, 1], [0, -20]);

    return {
      transform: [
        { rotate: `${rotation}deg` },
        { translateY },
        { scale: scale.value },
      ],
    };
  });

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(0.95);
  }, []);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1);
  }, []);

  const isCreature = card.card.types.includes(CardType.Creature);
  const isLand = card.card.types.includes(CardType.Land);

  return (
    <AnimatedPressable
      style={[
        styles.cardContainer,
        animatedStyle,
        isSelected && styles.cardSelected,
        isAttacking && styles.cardAttacking,
        isBlocking && styles.cardBlocking,
      ]}
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="button"
      accessibilityLabel={`${card.card.name}${card.isTapped ? ', tapped' : ''}${isAttacking ? ', attacking' : ''}${isBlocking ? ', blocking' : ''}`}
      accessibilityHint="Tap to select, long press for options"
    >
      <View style={[styles.cardInner, isLand && styles.landCard]}>
        <Animated.Text style={styles.cardName} numberOfLines={1}>
          {card.card.name}
        </Animated.Text>
        {isCreature && 'power' in card.card && (
          <View style={styles.ptBox}>
            <Animated.Text style={styles.ptText}>
              {card.modifiedPower ?? card.card.power}/{card.modifiedToughness ?? card.card.toughness}
            </Animated.Text>
          </View>
        )}
        {card.counters.length > 0 && (
          <View style={styles.countersContainer}>
            {card.counters.map((counter, idx) => (
              <View key={`${counter.type}-${idx}`} style={styles.counterBadge}>
                <Animated.Text style={styles.counterText}>
                  {counter.amount}
                </Animated.Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </AnimatedPressable>
  );
};

/**
 * Battlefield zone displaying all permanents for a player
 */
export const BattlefieldZone: React.FC<BattlefieldZoneProps> = ({
  playerId,
  isOpponent = false,
  onCardPress,
  onCardLongPress,
  selectedCardId,
  attackingCreatureIds = [],
  blockingCreatureIds = [],
}) => {
  const permanents = useBattlefieldStore((state) => state.permanents[playerId] ?? EMPTY_ARRAY);

  // Separate permanents by type for organized display - memoized to prevent re-renders
  const creatures = useMemo(() => permanents.filter((p) => p.card.types.includes(CardType.Creature)), [permanents]);
  const lands = useMemo(() => permanents.filter((p) => p.card.types.includes(CardType.Land)), [permanents]);
  const artifacts = useMemo(() => permanents.filter((p) => 
    p.card.types.includes(CardType.Artifact) && !p.card.types.includes(CardType.Creature)
  ), [permanents]);
  const enchantments = useMemo(() => permanents.filter((p) => 
    p.card.types.includes(CardType.Enchantment) && !p.card.types.includes(CardType.Creature)
  ), [permanents]);
  const other = useMemo(() => permanents.filter((p) => 
    !p.card.types.includes(CardType.Creature) &&
    !p.card.types.includes(CardType.Land) &&
    !p.card.types.includes(CardType.Artifact) &&
    !p.card.types.includes(CardType.Enchantment)
  ), [permanents]);

  const handleCardPress = useCallback((card: CardInstance) => {
    onCardPress?.(card);
  }, [onCardPress]);

  const handleCardLongPress = useCallback((card: CardInstance) => {
    onCardLongPress?.(card);
  }, [onCardLongPress]);

  const renderCardRow = (cards: CardInstance[], label: string) => {
    if (cards.length === 0) return null;

    return (
      <View style={styles.row}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.rowContent}
        >
          {cards.map((card) => (
            <CardOnBattlefield
              key={card.instanceId}
              card={card}
              isSelected={selectedCardId === card.instanceId}
              isAttacking={attackingCreatureIds.includes(card.instanceId)}
              isBlocking={blockingCreatureIds.includes(card.instanceId)}
              onPress={() => handleCardPress(card)}
              onLongPress={() => handleCardLongPress(card)}
            />
          ))}
        </ScrollView>
      </View>
    );
  };

  return (
    <View 
      style={[styles.container, isOpponent && styles.opponentContainer]}
      accessible={true}
      accessibilityLabel={`${isOpponent ? 'Opponent' : 'Your'} battlefield with ${permanents.length} permanents`}
    >
      {/* Creatures in the front/center */}
      {renderCardRow(creatures, 'Creatures')}
      
      {/* Other permanents */}
      <View style={styles.nonCreatureSection}>
        {renderCardRow([...artifacts, ...enchantments, ...other], 'Other Permanents')}
      </View>
      
      {/* Lands at the bottom */}
      {renderCardRow(lands, 'Lands')}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing[2],
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.lg,
    ...shadows.sm,
  },
  opponentContainer: {
    transform: [{ scaleY: -1 }],
  },
  row: {
    marginVertical: spacing[1],
  },
  rowContent: {
    flexDirection: 'row',
    gap: spacing[2],
    paddingHorizontal: spacing[1],
  },
  nonCreatureSection: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cardContainer: {
    width: 70,
    height: 95,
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
  cardAttacking: {
    borderColor: colors.semantic.danger,
    borderWidth: 2,
    ...shadows.glowDanger,
  },
  cardBlocking: {
    borderColor: colors.accent.frost,
    borderWidth: 2,
  },
  cardInner: {
    flex: 1,
    padding: spacing[1],
    justifyContent: 'space-between',
  },
  landCard: {
    backgroundColor: colors.background.tertiary,
  },
  cardName: {
    fontSize: 8,
    fontWeight: '600',
    color: colors.text.primary,
  },
  ptBox: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    backgroundColor: colors.background.elevated,
    borderRadius: borderRadius.sm,
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: colors.border.gold,
  },
  ptText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: colors.text.primary,
  },
  countersContainer: {
    position: 'absolute',
    top: 2,
    right: 2,
    flexDirection: 'row',
    gap: 2,
  },
  counterBadge: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.accent.gold,
    justifyContent: 'center',
    alignItems: 'center',
  },
  counterText: {
    fontSize: 8,
    fontWeight: 'bold',
    color: colors.text.inverse,
  },
});

export default BattlefieldZone;
