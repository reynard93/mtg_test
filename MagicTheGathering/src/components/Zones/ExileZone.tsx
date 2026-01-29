import React, { useState, useCallback } from 'react';
import { View, StyleSheet, Pressable, Modal, FlatList } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { CardInstance } from '../../types';
import { usePlayerStore } from '../../store/playerStore';
import { colors, spacing, borderRadius, shadows, typography } from '../ui/theme';

interface ExileZoneProps {
  playerId: string;
  onCardPress?: (card: CardInstance) => void;
}

/**
 * Exile zone - similar to graveyard but with distinct styling
 */
export const ExileZone: React.FC<ExileZoneProps> = ({
  playerId,
  onCardPress,
}) => {
  const [isBrowsing, setIsBrowsing] = useState(false);
  const player = usePlayerStore((state) => state.getPlayer(playerId));
  const exile = player?.exile || [];
  
  const scale = useSharedValue(1);

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(0.95);
  }, []);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1);
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const renderBrowseItem = useCallback(({ item }: { item: CardInstance }) => (
    <Pressable
      style={styles.browseItem}
      onPress={() => {
        onCardPress?.(item);
        setIsBrowsing(false);
      }}
      accessibilityRole="button"
      accessibilityLabel={item.card.name}
    >
      <Animated.Text style={styles.browseItemName}>{item.card.name}</Animated.Text>
      <Animated.Text style={styles.browseItemType}>
        {item.card.types.join(' ')}
      </Animated.Text>
    </Pressable>
  ), [onCardPress]);

  return (
    <>
      <Pressable
        onPress={() => setIsBrowsing(true)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessibilityRole="button"
        accessibilityLabel={`Exile with ${exile.length} cards`}
        accessibilityHint="Tap to browse exile"
      >
        <Animated.View style={[styles.container, animatedStyle]}>
          <View style={styles.stackPreview}>
            {exile.slice(-3).map((card, index) => (
              <View
                key={card.instanceId}
                style={[
                  styles.stackedCard,
                  { top: index * 2, left: index * 2, zIndex: index },
                ]}
              />
            ))}
          </View>
          <View style={styles.labelContainer}>
            <Animated.Text style={styles.label}>Exile</Animated.Text>
            <Animated.Text style={styles.count}>{exile.length}</Animated.Text>
          </View>
        </Animated.View>
      </Pressable>

      <Modal
        visible={isBrowsing}
        transparent
        animationType="slide"
        onRequestClose={() => setIsBrowsing(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Animated.Text style={styles.modalTitle}>Exile</Animated.Text>
              <Pressable
                onPress={() => setIsBrowsing(false)}
                style={styles.closeButton}
                accessibilityRole="button"
                accessibilityLabel="Close"
              >
                <Animated.Text style={styles.closeButtonText}>✕</Animated.Text>
              </Pressable>
            </View>
            
            {exile.length === 0 ? (
              <View style={styles.emptyState}>
                <Animated.Text style={styles.emptyText}>Empty</Animated.Text>
              </View>
            ) : (
              <FlatList
                data={[...exile].reverse()}
                renderItem={renderBrowseItem}
                keyExtractor={(item) => item.instanceId}
                contentContainerStyle={styles.browseList}
              />
            )}
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 60,
    height: 80,
    backgroundColor: colors.background.primary,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.accent.arcane,
    padding: spacing[1],
    justifyContent: 'space-between',
    ...shadows.glowArcane,
  },
  stackPreview: {
    flex: 1,
    position: 'relative',
  },
  stackedCard: {
    position: 'absolute',
    width: 40,
    height: 50,
    backgroundColor: colors.background.tertiary,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.accent.arcane,
    opacity: 0.8,
  },
  labelContainer: {
    alignItems: 'center',
  },
  label: {
    fontSize: typography.fontSize.xs,
    color: colors.accent.arcaneBright,
  },
  count: {
    fontSize: typography.fontSize.sm,
    fontWeight: 'bold',
    color: colors.text.primary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay.heavy,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    maxHeight: '80%',
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.accent.arcane,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: colors.accent.arcane,
  },
  modalTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: 'bold',
    color: colors.accent.arcaneBright,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.background.elevated,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    color: colors.text.secondary,
  },
  browseList: {
    padding: spacing[2],
  },
  browseItem: {
    padding: spacing[3],
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.md,
    marginBottom: spacing[2],
    borderWidth: 1,
    borderColor: colors.accent.arcane,
  },
  browseItemName: {
    fontSize: typography.fontSize.md,
    fontWeight: '600',
    color: colors.text.primary,
  },
  browseItemType: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: spacing[1],
  },
  emptyState: {
    padding: spacing[8],
    alignItems: 'center',
  },
  emptyText: {
    fontSize: typography.fontSize.lg,
    color: colors.text.tertiary,
  },
});

export default ExileZone;
