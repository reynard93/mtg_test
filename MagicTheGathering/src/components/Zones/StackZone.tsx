import React, { useCallback } from 'react';
import { View, StyleSheet, Pressable, ScrollView } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { StackItem, AbilityStackItem, SpellStackItem } from '../../types/game';
import { colors, spacing, borderRadius, shadows, typography, animation } from '../ui/theme';

interface StackZoneProps {
  items: StackItem[];
  onItemPress?: (item: StackItem) => void;
  currentPriorityPlayer?: string;
}

interface StackItemCardProps {
  item: StackItem;
  index: number;
  isTop: boolean;
  onPress: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * Individual item on the stack
 */
const StackItemCard: React.FC<StackItemCardProps> = ({
  item,
  index,
  isTop,
  onPress,
}) => {
  const scale = useSharedValue(1);
  const glowOpacity = useSharedValue(isTop ? 0.6 : 0);

  React.useEffect(() => {
    if (isTop) {
      glowOpacity.value = withRepeat(
        withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
        -1,
        true
      );
    } else {
      glowOpacity.value = withTiming(0);
    }
  }, [isTop]);

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(0.95);
  }, []);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1);
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const isSpell = item.type === 'spell';
  const itemName = isSpell 
    ? (item as SpellStackItem).cardInstance.card.name 
    : (item as AbilityStackItem).abilityInstance.ability.text?.slice(0, 30) || 'Ability';
  // For abilities, we'd need to look up the source card by sourceInstanceId
  // For now, just show null
  const itemSource: string | null = null;

  return (
    <AnimatedPressable
      style={[styles.stackItem, animatedStyle]}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="button"
      accessibilityLabel={`${itemName}${itemSource ? ` from ${itemSource}` : ''}, position ${index + 1} on stack${isTop ? ', resolving next' : ''}`}
    >
      {isTop && (
        <Animated.View style={[styles.glowOverlay, glowStyle]} />
      )}
      
      <View style={styles.itemContent}>
        <View style={[styles.itemIcon, isSpell ? styles.spellIcon : styles.abilityIcon]}>
          <Animated.Text style={styles.iconText}>
            {isSpell ? '📜' : '✨'}
          </Animated.Text>
        </View>
        
        <View style={styles.itemInfo}>
          <Animated.Text style={styles.itemName} numberOfLines={1}>
            {itemName}
          </Animated.Text>
          {itemSource && (
            <Animated.Text style={styles.itemSource} numberOfLines={1}>
              from {itemSource}
            </Animated.Text>
          )}
        </View>

        <View style={styles.targetInfo}>
          {item.targets && item.targets.length > 0 && (
            <Animated.Text style={styles.targetText}>
              → {item.targets.length} target{item.targets.length > 1 ? 's' : ''}
            </Animated.Text>
          )}
        </View>
      </View>

      {isTop && (
        <View style={styles.resolvingBadge}>
          <Animated.Text style={styles.resolvingText}>NEXT</Animated.Text>
        </View>
      )}
    </AnimatedPressable>
  );
};

/**
 * Stack zone showing spells and abilities waiting to resolve
 */
export const StackZone: React.FC<StackZoneProps> = ({
  items,
  onItemPress,
  currentPriorityPlayer,
}) => {
  if (items.length === 0) {
    return (
      <View 
        style={styles.emptyContainer}
        accessible={true}
        accessibilityLabel="Stack is empty"
      >
        <Animated.Text style={styles.emptyText}>Stack Empty</Animated.Text>
      </View>
    );
  }

  return (
    <View 
      style={styles.container}
      accessible={true}
      accessibilityLabel={`Stack with ${items.length} items`}
    >
      <View style={styles.header}>
        <Animated.Text style={styles.headerText}>
          Stack ({items.length})
        </Animated.Text>
        {currentPriorityPlayer && (
          <Animated.Text style={styles.priorityText}>
            Priority: {currentPriorityPlayer}
          </Animated.Text>
        )}
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Items displayed in LIFO order - top of stack first */}
        {[...items].reverse().map((item, index) => (
          <StackItemCard
            key={item.id}
            item={item}
            index={index}
            isTop={index === 0}
            onPress={() => onItemPress?.(item)}
          />
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.lg,
    padding: spacing[2],
    maxHeight: 250,
    ...shadows.md,
  },
  emptyContainer: {
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    alignItems: 'center',
    opacity: 0.6,
  },
  emptyText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing[2],
    paddingBottom: spacing[2],
    borderBottomWidth: 1,
    borderBottomColor: colors.border.subtle,
  },
  headerText: {
    fontSize: typography.fontSize.md,
    fontWeight: 'bold',
    color: colors.text.primary,
  },
  priorityText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: spacing[2],
    gap: spacing[2],
  },
  stackItem: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.md,
    padding: spacing[2],
    borderWidth: 1,
    borderColor: colors.border.default,
    overflow: 'hidden',
  },
  glowOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.accent.gold,
    opacity: 0.1,
  },
  itemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  itemIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  spellIcon: {
    backgroundColor: colors.mana.blue,
  },
  abilityIcon: {
    backgroundColor: colors.accent.arcane,
  },
  iconText: {
    fontSize: 16,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: typography.fontSize.md,
    fontWeight: '600',
    color: colors.text.primary,
  },
  itemSource: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  targetInfo: {
    alignItems: 'flex-end',
  },
  targetText: {
    fontSize: typography.fontSize.sm,
    color: colors.accent.frost,
  },
  resolvingBadge: {
    position: 'absolute',
    top: -1,
    right: -1,
    backgroundColor: colors.accent.gold,
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    borderBottomLeftRadius: borderRadius.md,
    borderTopRightRadius: borderRadius.md,
  },
  resolvingText: {
    fontSize: typography.fontSize.xs,
    fontWeight: 'bold',
    color: colors.text.inverse,
  },
});

export default StackZone;
