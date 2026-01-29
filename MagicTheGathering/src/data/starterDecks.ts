/**
 * Starter Decks for Magic: The Gathering
 * Pre-built 60-card decks for new players
 */

import { Card } from '../types/card';
import {
  sampleCreatures,
  sampleInstants,
  sampleSorceries,
  sampleLands,
  sampleArtifacts,
} from './sampleCards';

/**
 * Deck configuration
 */
export interface DeckConfig {
  id: string;
  name: string;
  description: string;
  colors: string[];
  cards: DeckEntry[];
}

/**
 * Entry in a deck (card + count)
 */
export interface DeckEntry {
  cardId: string;
  count: number;
}

/**
 * Get a card by ID from sample cards
 */
function getCardById(id: string): Card | undefined {
  const allCards = [
    ...sampleCreatures,
    ...sampleInstants,
    ...sampleSorceries,
    ...sampleLands,
    ...sampleArtifacts,
  ];
  return allCards.find(card => card.id === id);
}

/**
 * Red/Green Aggro Starter Deck
 * Fast creatures and burn spells
 */
export const redGreenAggroDeck: DeckConfig = {
  id: 'rg-aggro',
  name: 'Gruul Smash',
  description: 'Fast aggressive deck with efficient creatures and pump spells',
  colors: ['R', 'G'],
  cards: [
    // Creatures (24)
    { cardId: 'goblin-guide', count: 4 },      // 1-drop hasty
    { cardId: 'llanowar-elves', count: 4 },    // Mana dork
    { cardId: 'savannah-lions', count: 2 },    // Efficient beater (splash)
    { cardId: 'shivan-dragon', count: 2 },     // Finisher

    // Instants (12)
    { cardId: 'lightning-bolt', count: 4 },    // Burn
    { cardId: 'giant-growth', count: 4 },      // Pump
    { cardId: 'dark-ritual', count: 2 },       // Mana burst (splash)

    // Lands (24)
    { cardId: 'mountain', count: 10 },
    { cardId: 'forest', count: 10 },
    { cardId: 'swamp', count: 2 },             // For Dark Ritual
    { cardId: 'plains', count: 2 },            // For Savannah Lions
  ],
};

/**
 * White/Blue Control Starter Deck
 * Removal, counters, and card advantage
 */
export const whiteBlueControlDeck: DeckConfig = {
  id: 'wu-control',
  name: 'Azorius Control',
  description: 'Control deck with removal, counters, and powerful finishers',
  colors: ['W', 'U'],
  cards: [
    // Creatures (8)
    { cardId: 'serra-angel', count: 4 },       // Finisher
    { cardId: 'air-elemental', count: 4 },     // Finisher

    // Instants (16)
    { cardId: 'swords-to-plowshares', count: 4 }, // Removal
    { cardId: 'counterspell', count: 4 },      // Counter
    { cardId: 'brainstorm', count: 4 },        // Card selection
    { cardId: 'doom-blade', count: 2 },        // Removal (splash)

    // Sorceries (4)
    { cardId: 'wrath-of-god', count: 4 },      // Board wipe

    // Artifacts (4)
    { cardId: 'sol-ring', count: 2 },          // Mana acceleration
    { cardId: 'lightning-greaves', count: 2 }, // Protection

    // Lands (26)
    { cardId: 'plains', count: 10 },
    { cardId: 'island', count: 12 },
    { cardId: 'swamp', count: 4 },             // For Doom Blade
  ],
};

/**
 * Black/Green Midrange Starter Deck
 * Value creatures and removal
 */
export const blackGreenMidrangeDeck: DeckConfig = {
  id: 'bg-midrange',
  name: 'Golgari Value',
  description: 'Midrange deck with efficient creatures and versatile removal',
  colors: ['B', 'G'],
  cards: [
    // Creatures (20)
    { cardId: 'llanowar-elves', count: 4 },    // Mana dork
    { cardId: 'birds-of-paradise', count: 4 }, // Mana dork + flying
    { cardId: 'vampire-nighthawk', count: 4 }, // Value creature
    { cardId: 'shivan-dragon', count: 2 },     // Finisher (splash)

    // Instants (12)
    { cardId: 'doom-blade', count: 4 },        // Removal
    { cardId: 'giant-growth', count: 4 },      // Pump
    { cardId: 'dark-ritual', count: 4 },       // Mana burst

    // Artifacts (2)
    { cardId: 'sol-ring', count: 2 },          // Mana acceleration

    // Lands (24)
    { cardId: 'swamp', count: 10 },
    { cardId: 'forest', count: 10 },
    { cardId: 'mountain', count: 4 },          // For Shivan Dragon
  ],
};

/**
 * All starter decks
 */
export const starterDecks: DeckConfig[] = [
  redGreenAggroDeck,
  whiteBlueControlDeck,
  blackGreenMidrangeDeck,
];

/**
 * Get a starter deck by ID
 */
export function getStarterDeck(id: string): DeckConfig | undefined {
  return starterDecks.find(deck => deck.id === id);
}

/**
 * Validate a deck configuration
 */
export function validateDeck(deck: DeckConfig): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Check total card count
  const totalCards = deck.cards.reduce((sum, entry) => sum + entry.count, 0);
  if (totalCards !== 60) {
    errors.push(`Deck has ${totalCards} cards, expected 60`);
  }

  // Check that all cards exist
  for (const entry of deck.cards) {
    const card = getCardById(entry.cardId);
    if (!card) {
      errors.push(`Card not found: ${entry.cardId}`);
    }
  }

  // Check max 4 copies (except basic lands)
  for (const entry of deck.cards) {
    const card = getCardById(entry.cardId);
    if (card && !card.supertypes.includes('Basic' as any) && entry.count > 4) {
      errors.push(`Too many copies of ${entry.cardId}: ${entry.count} (max 4)`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Expand a deck config into full card list
 */
export function expandDeck(deck: DeckConfig): Card[] {
  const cards: Card[] = [];

  for (const entry of deck.cards) {
    const card = getCardById(entry.cardId);
    if (card) {
      for (let i = 0; i < entry.count; i++) {
        cards.push(card);
      }
    }
  }

  return cards;
}

/**
 * Shuffle an array in place (Fisher-Yates)
 */
export function shuffleDeck<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Create a shuffled deck from a config
 */
export function createShuffledDeck(deckConfig: DeckConfig): Card[] {
  const cards = expandDeck(deckConfig);
  return shuffleDeck(cards);
}

/**
 * Get deck statistics
 */
export function getDeckStats(deck: DeckConfig): DeckStats {
  const cards = deck.cards;
  let creatures = 0;
  let instants = 0;
  let sorceries = 0;
  let lands = 0;
  let artifacts = 0;
  let other = 0;

  for (const entry of cards) {
    const card = getCardById(entry.cardId);
    if (!card) continue;

    const type = card.types[0];
    switch (type) {
      case 'Creature':
        creatures += entry.count;
        break;
      case 'Instant':
        instants += entry.count;
        break;
      case 'Sorcery':
        sorceries += entry.count;
        break;
      case 'Land':
        lands += entry.count;
        break;
      case 'Artifact':
        artifacts += entry.count;
        break;
      default:
        other += entry.count;
    }
  }

  return {
    totalCards: creatures + instants + sorceries + lands + artifacts + other,
    creatures,
    instants,
    sorceries,
    lands,
    artifacts,
    other,
    colors: deck.colors,
  };
}

export interface DeckStats {
  totalCards: number;
  creatures: number;
  instants: number;
  sorceries: number;
  lands: number;
  artifacts: number;
  other: number;
  colors: string[];
}
