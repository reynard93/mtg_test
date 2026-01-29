import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  Pressable,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  FadeIn,
  FadeInDown,
  Layout,
  interpolate,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { theme } from '../components/ui/theme';
import { Button } from '../components/ui/Button';
import { IconButton } from '../components/ui/IconButton';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - 48 - 16) / 3; // 3 columns with gaps
const CARD_HEIGHT = CARD_WIDTH * 1.4;

// =============================================================================
// TYPES
// =============================================================================

interface DeckBuilderProps {
  onBack: () => void;
}

interface CardData {
  id: string;
  name: string;
  manaCost: string;
  type: string;
  colors: string[];
}

interface DeckCard extends CardData {
  quantity: number;
}

// =============================================================================
// MOCK DATA
// =============================================================================

const MOCK_CARDS: CardData[] = [
  { id: '1', name: 'Lightning Bolt', manaCost: '{R}', type: 'Instant', colors: ['R'] },
  { id: '2', name: 'Counterspell', manaCost: '{U}{U}', type: 'Instant', colors: ['U'] },
  { id: '3', name: 'Giant Growth', manaCost: '{G}', type: 'Instant', colors: ['G'] },
  { id: '4', name: 'Dark Ritual', manaCost: '{B}', type: 'Instant', colors: ['B'] },
  { id: '5', name: 'Swords to Plowshares', manaCost: '{W}', type: 'Instant', colors: ['W'] },
  { id: '6', name: 'Llanowar Elves', manaCost: '{G}', type: 'Creature', colors: ['G'] },
  { id: '7', name: 'Grizzly Bears', manaCost: '{1}{G}', type: 'Creature', colors: ['G'] },
  { id: '8', name: 'Serra Angel', manaCost: '{3}{W}{W}', type: 'Creature', colors: ['W'] },
  { id: '9', name: 'Shivan Dragon', manaCost: '{4}{R}{R}', type: 'Creature', colors: ['R'] },
  { id: '10', name: 'Air Elemental', manaCost: '{3}{U}{U}', type: 'Creature', colors: ['U'] },
  { id: '11', name: 'Sol Ring', manaCost: '{1}', type: 'Artifact', colors: [] },
  { id: '12', name: 'Forest', manaCost: '', type: 'Land', colors: ['G'] },
  { id: '13', name: 'Island', manaCost: '', type: 'Land', colors: ['U'] },
  { id: '14', name: 'Mountain', manaCost: '', type: 'Land', colors: ['R'] },
  { id: '15', name: 'Plains', manaCost: '', type: 'Land', colors: ['W'] },
  { id: '16', name: 'Swamp', manaCost: '', type: 'Land', colors: ['B'] },
];

const COLOR_FILTERS = [
  { key: 'W', label: 'W', color: theme.colors.mana.white },
  { key: 'U', label: 'U', color: theme.colors.mana.blue },
  { key: 'B', label: 'B', color: theme.colors.mana.black },
  { key: 'R', label: 'R', color: theme.colors.mana.red },
  { key: 'G', label: 'G', color: theme.colors.mana.green },
  { key: 'C', label: 'C', color: theme.colors.mana.colorless },
];

// =============================================================================
// COMPONENTS
// =============================================================================

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface CardItemProps {
  card: CardData;
  onAdd: (card: CardData) => void;
  index: number;
}

function CardItem({ card, onAdd, index }: CardItemProps) {
  const pressed = useSharedValue(0);
  
  const handlePressIn = useCallback(() => {
    pressed.value = withSpring(1, { damping: 15, stiffness: 400 });
  }, [pressed]);
  
  const handlePressOut = useCallback(() => {
    pressed.value = withSpring(0, { damping: 15, stiffness: 300 });
  }, [pressed]);
  
  const handlePress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onAdd(card);
  }, [card, onAdd]);
  
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(pressed.value, [0, 1], [1, 0.95]) }],
  }));
  
  const cardColor = card.colors[0] 
    ? theme.colors.mana[card.colors[0].toLowerCase() as keyof typeof theme.colors.mana] 
    : theme.colors.mana.colorless;
  
  return (
    <Animated.View 
      entering={FadeInDown.delay(index * 50).duration(300)}
      layout={Layout.springify()}
    >
      <AnimatedPressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        style={[styles.cardItem, animatedStyle]}
      >
        <LinearGradient
          colors={['#3D3347', '#2D2636']}
          style={styles.cardGradient}
        >
          {/* Color indicator */}
          <View style={[styles.cardColorBar, { backgroundColor: cardColor }]} />
          
          {/* Card content */}
          <View style={styles.cardContent}>
            <Text style={styles.cardName} numberOfLines={2}>
              {card.name}
            </Text>
            <Text style={styles.cardType} numberOfLines={1}>
              {card.type}
            </Text>
            {card.manaCost && (
              <Text style={styles.cardMana}>{card.manaCost}</Text>
            )}
          </View>
          
          {/* Add button */}
          <View style={styles.addButton}>
            <Text style={styles.addButtonText}>+</Text>
          </View>
        </LinearGradient>
      </AnimatedPressable>
    </Animated.View>
  );
}

interface DeckListItemProps {
  card: DeckCard;
  onRemove: (cardId: string) => void;
}

function DeckListItem({ card, onRemove }: DeckListItemProps) {
  const handleRemove = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onRemove(card.id);
  }, [card.id, onRemove]);
  
  return (
    <Animated.View 
      entering={FadeIn.duration(200)}
      layout={Layout.springify()}
      style={styles.deckListItem}
    >
      <View style={styles.deckListQuantity}>
        <Text style={styles.deckListQuantityText}>{card.quantity}x</Text>
      </View>
      <Text style={styles.deckListName} numberOfLines={1}>
        {card.name}
      </Text>
      <Pressable onPress={handleRemove} style={styles.removeButton}>
        <Text style={styles.removeButtonText}>−</Text>
      </Pressable>
    </Animated.View>
  );
}

interface FilterButtonProps {
  label: string;
  color: string;
  active: boolean;
  onPress: () => void;
}

function FilterButton({ label, color, active, onPress }: FilterButtonProps) {
  return (
    <Pressable
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
      style={[
        styles.filterButton,
        active && styles.filterButtonActive,
        { borderColor: active ? color : theme.colors.border.subtle },
      ]}
    >
      <View style={[styles.filterDot, { backgroundColor: color }]} />
      <Text style={[styles.filterLabel, active && { color }]}>{label}</Text>
    </Pressable>
  );
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export function DeckBuilder({ onBack }: DeckBuilderProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [deck, setDeck] = useState<DeckCard[]>([]);
  
  // Filter cards based on search and color filters
  const filteredCards = useMemo(() => {
    return MOCK_CARDS.filter((card) => {
      // Search filter
      if (searchQuery && !card.name.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }
      
      // Color filter
      if (activeFilters.length > 0) {
        const cardColors = card.colors.length === 0 ? ['C'] : card.colors;
        if (!activeFilters.some((f) => cardColors.includes(f))) {
          return false;
        }
      }
      
      return true;
    });
  }, [searchQuery, activeFilters]);
  
  // Deck stats
  const deckStats = useMemo(() => {
    const total = deck.reduce((sum, card) => sum + card.quantity, 0);
    const creatures = deck.filter((c) => c.type === 'Creature').reduce((sum, c) => sum + c.quantity, 0);
    const spells = deck.filter((c) => c.type === 'Instant' || c.type === 'Sorcery').reduce((sum, c) => sum + c.quantity, 0);
    const lands = deck.filter((c) => c.type === 'Land').reduce((sum, c) => sum + c.quantity, 0);
    
    return { total, creatures, spells, lands };
  }, [deck]);
  
  const toggleFilter = useCallback((filter: string) => {
    setActiveFilters((prev) =>
      prev.includes(filter)
        ? prev.filter((f) => f !== filter)
        : [...prev, filter]
    );
  }, []);
  
  const addToDeck = useCallback((card: CardData) => {
    setDeck((prev) => {
      const existing = prev.find((c) => c.id === card.id);
      if (existing) {
        if (existing.quantity >= 4 && card.type !== 'Land') {
          // Can't add more than 4 of a non-land card
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          return prev;
        }
        return prev.map((c) =>
          c.id === card.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { ...card, quantity: 1 }];
    });
  }, []);
  
  const removeFromDeck = useCallback((cardId: string) => {
    setDeck((prev) => {
      const existing = prev.find((c) => c.id === cardId);
      if (existing && existing.quantity > 1) {
        return prev.map((c) =>
          c.id === cardId ? { ...c, quantity: c.quantity - 1 } : c
        );
      }
      return prev.filter((c) => c.id !== cardId);
    });
  }, []);
  
  const clearSearch = useCallback(() => {
    setSearchQuery('');
  }, []);
  
  const renderCardItem = useCallback(
    ({ item, index }: { item: CardData; index: number }) => (
      <CardItem card={item} onAdd={addToDeck} index={index} />
    ),
    [addToDeck]
  );
  
  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[theme.colors.background.primary, '#0a0a1a']}
        style={styles.gradient}
      >
        {/* Header */}
        <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
          <IconButton
            icon={<Text style={styles.backIcon}>←</Text>}
            onPress={onBack}
            variant="ghost"
            size="sm"
            accessibilityLabel="Go back"
          />
          <Text style={styles.headerTitle}>Deck Builder</Text>
          <View style={styles.headerSpacer} />
        </Animated.View>
        
        {/* Search and Filters */}
        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.searchSection}>
          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search cards..."
              placeholderTextColor={theme.colors.text.tertiary}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={clearSearch} style={styles.clearButton}>
                <Text style={styles.clearButtonText}>✕</Text>
              </Pressable>
            )}
          </View>
          
          <View style={styles.filters}>
            {COLOR_FILTERS.map((filter) => (
              <FilterButton
                key={filter.key}
                label={filter.label}
                color={filter.color}
                active={activeFilters.includes(filter.key)}
                onPress={() => toggleFilter(filter.key)}
              />
            ))}
          </View>
        </Animated.View>
        
        {/* Main Content */}
        <View style={styles.content}>
          {/* Card Grid */}
          <View style={styles.cardGrid}>
            <FlatList
              data={filteredCards}
              renderItem={renderCardItem}
              keyExtractor={(item) => item.id}
              numColumns={3}
              contentContainerStyle={styles.cardGridContent}
              showsVerticalScrollIndicator={false}
              columnWrapperStyle={styles.cardRow}
            />
          </View>
          
          {/* Deck Sidebar */}
          <Animated.View 
            entering={FadeInDown.delay(200).duration(400)} 
            style={styles.deckSidebar}
          >
            <LinearGradient
              colors={['#2D2636', '#1A1520']}
              style={styles.deckSidebarGradient}
            >
              {/* Deck Header */}
              <View style={styles.deckHeader}>
                <Text style={styles.deckTitle}>Deck</Text>
                <Text style={styles.deckCount}>{deckStats.total} / 60</Text>
              </View>
              
              {/* Deck Stats */}
              <View style={styles.deckStats}>
                <View style={styles.deckStat}>
                  <Text style={styles.deckStatValue}>{deckStats.creatures}</Text>
                  <Text style={styles.deckStatLabel}>Creatures</Text>
                </View>
                <View style={styles.deckStat}>
                  <Text style={styles.deckStatValue}>{deckStats.spells}</Text>
                  <Text style={styles.deckStatLabel}>Spells</Text>
                </View>
                <View style={styles.deckStat}>
                  <Text style={styles.deckStatValue}>{deckStats.lands}</Text>
                  <Text style={styles.deckStatLabel}>Lands</Text>
                </View>
              </View>
              
              {/* Deck List */}
              <FlatList
                data={deck}
                renderItem={({ item }) => (
                  <DeckListItem card={item} onRemove={removeFromDeck} />
                )}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.deckList}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                  <Text style={styles.emptyDeckText}>
                    Tap cards to add them to your deck
                  </Text>
                }
              />
              
              {/* Save Button */}
              {deck.length > 0 && (
                <View style={styles.saveButtonContainer}>
                  <Button
                    variant="primary"
                    size="sm"
                    onPress={() => {
                      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                    }}
                  >
                    Save Deck
                  </Button>
                </View>
              )}
            </LinearGradient>
          </Animated.View>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
}

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  gradient: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.subtle,
  },
  backIcon: {
    color: theme.colors.text.primary,
    fontSize: 20,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  headerSpacer: {
    width: 32,
  },
  searchSection: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.subtle,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background.elevated,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    height: 40,
    color: theme.colors.text.primary,
    fontSize: 14,
  },
  clearButton: {
    padding: 4,
  },
  clearButtonText: {
    color: theme.colors.text.tertiary,
    fontSize: 14,
  },
  filters: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    gap: 4,
  },
  filterButtonActive: {
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  filterDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  filterLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.text.tertiary,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
  },
  cardGrid: {
    flex: 2,
  },
  cardGridContent: {
    padding: 12,
  },
  cardRow: {
    gap: 8,
    marginBottom: 8,
  },
  cardItem: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.border.subtle,
  },
  cardGradient: {
    flex: 1,
    padding: 8,
  },
  cardColorBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
  },
  cardContent: {
    flex: 1,
    justifyContent: 'center',
  },
  cardName: {
    fontSize: 11,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  cardType: {
    fontSize: 9,
    color: theme.colors.text.tertiary,
    marginBottom: 2,
  },
  cardMana: {
    fontSize: 10,
    color: theme.colors.text.gold,
    fontFamily: theme.typography.fontFamily.mono,
  },
  addButton: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: theme.colors.accent.gold,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    lineHeight: 16,
  },
  deckSidebar: {
    flex: 1,
    borderLeftWidth: 1,
    borderLeftColor: theme.colors.border.subtle,
  },
  deckSidebarGradient: {
    flex: 1,
    padding: 12,
  },
  deckHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  deckTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  deckCount: {
    fontSize: 14,
    color: theme.colors.text.gold,
    fontFamily: theme.typography.fontFamily.mono,
  },
  deckStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 8,
    marginBottom: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: theme.colors.border.subtle,
  },
  deckStat: {
    alignItems: 'center',
  },
  deckStatValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    fontFamily: theme.typography.fontFamily.mono,
  },
  deckStatLabel: {
    fontSize: 9,
    color: theme.colors.text.tertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  deckList: {
    flexGrow: 1,
  },
  deckListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.subtle,
  },
  deckListQuantity: {
    width: 28,
  },
  deckListQuantityText: {
    fontSize: 12,
    color: theme.colors.text.gold,
    fontFamily: theme.typography.fontFamily.mono,
  },
  deckListName: {
    flex: 1,
    fontSize: 12,
    color: theme.colors.text.primary,
  },
  removeButton: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeButtonText: {
    fontSize: 18,
    color: theme.colors.semantic.danger,
    fontWeight: 'bold',
  },
  emptyDeckText: {
    fontSize: 12,
    color: theme.colors.text.tertiary,
    textAlign: 'center',
    marginTop: 20,
    paddingHorizontal: 8,
  },
  saveButtonContainer: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.subtle,
  },
});

export default DeckBuilder;
