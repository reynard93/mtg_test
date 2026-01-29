/**
 * Deck Store - Manages deck building and persistence
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Card, CardType } from '../types/card';
import { uuidv4 } from '../utils/uuid';

// =============================================================================
// TYPES
// =============================================================================

export interface DeckCard {
  cardId: string;
  count: number;
}

export interface Deck {
  id: string;
  name: string;
  description?: string;
  format: DeckFormat;
  cards: DeckCard[];
  sideboardCards: DeckCard[];
  createdAt: number;
  updatedAt: number;
  colorIdentity: string[];
  isValid: boolean;
}

export type DeckFormat = 
  | 'standard'
  | 'modern'
  | 'legacy'
  | 'vintage'
  | 'commander'
  | 'pioneer'
  | 'pauper'
  | 'casual';

export interface DeckValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export interface DeckStats {
  totalCards: number;
  creatures: number;
  instants: number;
  sorceries: number;
  enchantments: number;
  artifacts: number;
  lands: number;
  planeswalkers: number;
  averageCmc: number;
  manaCurve: Record<number, number>;
  colorDistribution: Record<string, number>;
}

// =============================================================================
// VALIDATION RULES
// =============================================================================

const FORMAT_RULES: Record<DeckFormat, { minCards: number; maxCards?: number; maxCopies: number; sideboardSize: number }> = {
  standard: { minCards: 60, maxCopies: 4, sideboardSize: 15 },
  modern: { minCards: 60, maxCopies: 4, sideboardSize: 15 },
  legacy: { minCards: 60, maxCopies: 4, sideboardSize: 15 },
  vintage: { minCards: 60, maxCopies: 4, sideboardSize: 15 },
  pioneer: { minCards: 60, maxCopies: 4, sideboardSize: 15 },
  pauper: { minCards: 60, maxCopies: 4, sideboardSize: 15 },
  commander: { minCards: 100, maxCards: 100, maxCopies: 1, sideboardSize: 0 },
  casual: { minCards: 40, maxCopies: 4, sideboardSize: 15 },
};

const BASIC_LAND_NAMES = ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest', 'Wastes'];

// =============================================================================
// STORE
// =============================================================================

interface DeckStore {
  decks: Deck[];
  activeDeckId: string | null;
  cardDatabase: Map<string, Card>;
  
  // CRUD operations
  createDeck: (name: string, format?: DeckFormat) => Deck;
  updateDeck: (id: string, updates: Partial<Omit<Deck, 'id'>>) => void;
  deleteDeck: (id: string) => void;
  duplicateDeck: (id: string) => Deck | null;
  
  // Card operations
  addCard: (deckId: string, cardId: string, count?: number) => boolean;
  removeCard: (deckId: string, cardId: string, count?: number) => boolean;
  setCardCount: (deckId: string, cardId: string, count: number) => void;
  addToSideboard: (deckId: string, cardId: string, count?: number) => boolean;
  removeFromSideboard: (deckId: string, cardId: string, count?: number) => boolean;
  
  // Active deck
  setActiveDeck: (id: string | null) => void;
  getActiveDeck: () => Deck | null;
  
  // Validation
  validateDeck: (id: string) => DeckValidationResult;
  getDeckStats: (id: string) => DeckStats | null;
  
  // Import/Export
  exportDeckList: (id: string) => string;
  importDeckList: (deckList: string, name: string, format?: DeckFormat) => Deck | null;
  
  // Card database
  setCardDatabase: (cards: Card[]) => void;
  getCard: (cardId: string) => Card | undefined;
  
  // Queries
  getDeck: (id: string) => Deck | undefined;
  getDecksForFormat: (format: DeckFormat) => Deck[];
  getTotalCardCount: (deckId: string) => number;
  getCardCount: (deckId: string, cardId: string) => number;
}

export const useDeckStore = create<DeckStore>()(
  persist(
    (set, get) => ({
      decks: [],
      activeDeckId: null,
      cardDatabase: new Map(),
      
      // CRUD
      createDeck: (name, format = 'casual') => {
        const deck: Deck = {
          id: uuidv4(),
          name,
          format,
          cards: [],
          sideboardCards: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
          colorIdentity: [],
          isValid: false,
        };
        
        set((state) => ({ decks: [...state.decks, deck] }));
        return deck;
      },
      
      updateDeck: (id, updates) => {
        set((state) => ({
          decks: state.decks.map((deck) =>
            deck.id === id
              ? { ...deck, ...updates, updatedAt: Date.now() }
              : deck
          ),
        }));
        
        // Revalidate after update
        const validation = get().validateDeck(id);
        set((state) => ({
          decks: state.decks.map((deck) =>
            deck.id === id ? { ...deck, isValid: validation.isValid } : deck
          ),
        }));
      },
      
      deleteDeck: (id) => {
        set((state) => ({
          decks: state.decks.filter((deck) => deck.id !== id),
          activeDeckId: state.activeDeckId === id ? null : state.activeDeckId,
        }));
      },
      
      duplicateDeck: (id) => {
        const deck = get().getDeck(id);
        if (!deck) return null;
        
        const newDeck: Deck = {
          ...deck,
          id: uuidv4(),
          name: `${deck.name} (Copy)`,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        
        set((state) => ({ decks: [...state.decks, newDeck] }));
        return newDeck;
      },
      
      // Card operations
      addCard: (deckId, cardId, count = 1) => {
        const deck = get().getDeck(deckId);
        const card = get().getCard(cardId);
        if (!deck || !card) return false;
        
        const rules = FORMAT_RULES[deck.format];
        const isBasicLand = BASIC_LAND_NAMES.includes(card.name);
        const currentCount = get().getCardCount(deckId, cardId);
        
        // Check copy limit (except for basic lands)
        if (!isBasicLand && currentCount + count > rules.maxCopies) {
          return false;
        }
        
        set((state) => ({
          decks: state.decks.map((d) => {
            if (d.id !== deckId) return d;
            
            const existingIndex = d.cards.findIndex((c) => c.cardId === cardId);
            let newCards: DeckCard[];
            
            if (existingIndex >= 0) {
              newCards = d.cards.map((c, i) =>
                i === existingIndex ? { ...c, count: c.count + count } : c
              );
            } else {
              newCards = [...d.cards, { cardId, count }];
            }
            
            return { ...d, cards: newCards, updatedAt: Date.now() };
          }),
        }));
        
        // Revalidate
        const validation = get().validateDeck(deckId);
        set((state) => ({
          decks: state.decks.map((d) =>
            d.id === deckId ? { ...d, isValid: validation.isValid } : d
          ),
        }));
        
        return true;
      },
      
      removeCard: (deckId, cardId, count = 1) => {
        const deck = get().getDeck(deckId);
        if (!deck) return false;
        
        set((state) => ({
          decks: state.decks.map((d) => {
            if (d.id !== deckId) return d;
            
            const existingIndex = d.cards.findIndex((c) => c.cardId === cardId);
            if (existingIndex < 0) return d;
            
            const existing = d.cards[existingIndex];
            const newCount = existing.count - count;
            
            let newCards: DeckCard[];
            if (newCount <= 0) {
              newCards = d.cards.filter((_, i) => i !== existingIndex);
            } else {
              newCards = d.cards.map((c, i) =>
                i === existingIndex ? { ...c, count: newCount } : c
              );
            }
            
            return { ...d, cards: newCards, updatedAt: Date.now() };
          }),
        }));
        
        return true;
      },
      
      setCardCount: (deckId, cardId, count) => {
        if (count <= 0) {
          get().removeCard(deckId, cardId, Infinity);
          return;
        }
        
        const currentCount = get().getCardCount(deckId, cardId);
        const diff = count - currentCount;
        
        if (diff > 0) {
          get().addCard(deckId, cardId, diff);
        } else if (diff < 0) {
          get().removeCard(deckId, cardId, -diff);
        }
      },
      
      addToSideboard: (deckId, cardId, count = 1) => {
        const deck = get().getDeck(deckId);
        if (!deck) return false;
        
        const rules = FORMAT_RULES[deck.format];
        const sideboardCount = deck.sideboardCards.reduce((sum, c) => sum + c.count, 0);
        
        if (sideboardCount + count > rules.sideboardSize) {
          return false;
        }
        
        set((state) => ({
          decks: state.decks.map((d) => {
            if (d.id !== deckId) return d;
            
            const existingIndex = d.sideboardCards.findIndex((c) => c.cardId === cardId);
            let newSideboard: DeckCard[];
            
            if (existingIndex >= 0) {
              newSideboard = d.sideboardCards.map((c, i) =>
                i === existingIndex ? { ...c, count: c.count + count } : c
              );
            } else {
              newSideboard = [...d.sideboardCards, { cardId, count }];
            }
            
            return { ...d, sideboardCards: newSideboard, updatedAt: Date.now() };
          }),
        }));
        
        return true;
      },
      
      removeFromSideboard: (deckId, cardId, count = 1) => {
        set((state) => ({
          decks: state.decks.map((d) => {
            if (d.id !== deckId) return d;
            
            const existingIndex = d.sideboardCards.findIndex((c) => c.cardId === cardId);
            if (existingIndex < 0) return d;
            
            const existing = d.sideboardCards[existingIndex];
            const newCount = existing.count - count;
            
            let newSideboard: DeckCard[];
            if (newCount <= 0) {
              newSideboard = d.sideboardCards.filter((_, i) => i !== existingIndex);
            } else {
              newSideboard = d.sideboardCards.map((c, i) =>
                i === existingIndex ? { ...c, count: newCount } : c
              );
            }
            
            return { ...d, sideboardCards: newSideboard, updatedAt: Date.now() };
          }),
        }));
        
        return true;
      },
      
      // Active deck
      setActiveDeck: (id) => set({ activeDeckId: id }),
      
      getActiveDeck: () => {
        const { decks, activeDeckId } = get();
        return decks.find((d) => d.id === activeDeckId) ?? null;
      },
      
      // Validation
      validateDeck: (id) => {
        const deck = get().getDeck(id);
        if (!deck) {
          return { isValid: false, errors: ['Deck not found'], warnings: [] };
        }
        
        const rules = FORMAT_RULES[deck.format];
        const errors: string[] = [];
        const warnings: string[] = [];
        const totalCards = get().getTotalCardCount(id);
        
        // Check minimum cards
        if (totalCards < rules.minCards) {
          errors.push(`Deck must have at least ${rules.minCards} cards (currently ${totalCards})`);
        }
        
        // Check maximum cards (for formats like Commander)
        if (rules.maxCards && totalCards > rules.maxCards) {
          errors.push(`Deck must have exactly ${rules.maxCards} cards (currently ${totalCards})`);
        }
        
        // Check card copy limits
        for (const deckCard of deck.cards) {
          const card = get().getCard(deckCard.cardId);
          if (!card) continue;
          
          const isBasicLand = BASIC_LAND_NAMES.includes(card.name);
          if (!isBasicLand && deckCard.count > rules.maxCopies) {
            errors.push(`${card.name} exceeds maximum of ${rules.maxCopies} copies`);
          }
        }
        
        // Warnings
        const landCount = deck.cards.reduce((sum, dc) => {
          const card = get().getCard(dc.cardId);
          if (card?.types.includes(CardType.Land)) return sum + dc.count;
          return sum;
        }, 0);
        
        const landRatio = landCount / totalCards;
        if (landRatio < 0.3 && totalCards >= rules.minCards) {
          warnings.push('Low land count - consider adding more lands');
        }
        if (landRatio > 0.5 && totalCards >= rules.minCards) {
          warnings.push('High land count - consider adding more spells');
        }
        
        return {
          isValid: errors.length === 0,
          errors,
          warnings,
        };
      },
      
      getDeckStats: (id) => {
        const deck = get().getDeck(id);
        if (!deck) return null;
        
        const stats: DeckStats = {
          totalCards: 0,
          creatures: 0,
          instants: 0,
          sorceries: 0,
          enchantments: 0,
          artifacts: 0,
          lands: 0,
          planeswalkers: 0,
          averageCmc: 0,
          manaCurve: { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 },
          colorDistribution: { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 },
        };
        
        let totalCmc = 0;
        let nonLandCount = 0;
        
        for (const deckCard of deck.cards) {
          const card = get().getCard(deckCard.cardId) as Card | undefined;
          if (!card) continue;
          
          stats.totalCards += deckCard.count;
          
          // Type counts
          if (card.types.includes(CardType.Creature)) stats.creatures += deckCard.count;
          if (card.types.includes(CardType.Instant)) stats.instants += deckCard.count;
          if (card.types.includes(CardType.Sorcery)) stats.sorceries += deckCard.count;
          if (card.types.includes(CardType.Enchantment)) stats.enchantments += deckCard.count;
          if (card.types.includes(CardType.Artifact)) stats.artifacts += deckCard.count;
          if (card.types.includes(CardType.Land)) stats.lands += deckCard.count;
          if (card.types.includes(CardType.Planeswalker)) stats.planeswalkers += deckCard.count;
          
          // Mana curve (for non-lands)
          const manaCost = card.manaCost;
          if (!card.types.includes(CardType.Land) && manaCost) {
            const cmc = typeof manaCost === 'object' && 'convertedManaCost' in manaCost
              ? manaCost.convertedManaCost 
              : 0;
            const cmcBucket = Math.min(cmc, 6);
            stats.manaCurve[cmcBucket] = (stats.manaCurve[cmcBucket] || 0) + deckCard.count;
            totalCmc += cmc * deckCard.count;
            nonLandCount += deckCard.count;
          }
          
          // Color distribution
          if (card.colorIdentity) {
            for (const color of card.colorIdentity) {
              stats.colorDistribution[color] = (stats.colorDistribution[color] || 0) + deckCard.count;
            }
          }
        }
        
        stats.averageCmc = nonLandCount > 0 ? totalCmc / nonLandCount : 0;
        
        return stats;
      },
      
      // Import/Export
      exportDeckList: (id) => {
        const deck = get().getDeck(id);
        if (!deck) return '';
        
        const lines: string[] = [];
        lines.push(`// ${deck.name}`);
        lines.push(`// Format: ${deck.format}`);
        lines.push('');
        
        // Main deck
        for (const deckCard of deck.cards) {
          const card = get().getCard(deckCard.cardId);
          if (card) {
            lines.push(`${deckCard.count} ${card.name}`);
          }
        }
        
        // Sideboard
        if (deck.sideboardCards.length > 0) {
          lines.push('');
          lines.push('// Sideboard');
          for (const deckCard of deck.sideboardCards) {
            const card = get().getCard(deckCard.cardId);
            if (card) {
              lines.push(`${deckCard.count} ${card.name}`);
            }
          }
        }
        
        return lines.join('\n');
      },
      
      importDeckList: (deckList, name, format = 'casual') => {
        const deck = get().createDeck(name, format);
        const lines = deckList.split('\n');
        let inSideboard = false;
        
        for (const line of lines) {
          const trimmed = line.trim();
          
          // Skip empty lines and comments
          if (!trimmed || trimmed.startsWith('//')) {
            if (trimmed.toLowerCase().includes('sideboard')) {
              inSideboard = true;
            }
            continue;
          }
          
          // Parse "count name" format
          const match = trimmed.match(/^(\d+)\s+(.+)$/);
          if (!match) continue;
          
          const count = parseInt(match[1], 10);
          const cardName = match[2];
          
          // Find card in database by name
          const cardDatabase = get().cardDatabase;
          let foundCardId: string | null = null;
          
          for (const [cardId, card] of cardDatabase.entries()) {
            if (card.name.toLowerCase() === cardName.toLowerCase()) {
              foundCardId = cardId;
              break;
            }
          }
          
          if (foundCardId) {
            if (inSideboard) {
              get().addToSideboard(deck.id, foundCardId, count);
            } else {
              get().addCard(deck.id, foundCardId, count);
            }
          }
        }
        
        return get().getDeck(deck.id) ?? null;
      },
      
      // Card database
      setCardDatabase: (cards) => {
        const database = new Map<string, Card>();
        for (const card of cards) {
          database.set(card.id, card);
        }
        set({ cardDatabase: database });
      },
      
      getCard: (cardId) => get().cardDatabase.get(cardId),
      
      // Queries
      getDeck: (id) => get().decks.find((d) => d.id === id),
      
      getDecksForFormat: (format) => get().decks.filter((d) => d.format === format),
      
      getTotalCardCount: (deckId) => {
        const deck = get().getDeck(deckId);
        if (!deck) return 0;
        return deck.cards.reduce((sum, c) => sum + c.count, 0);
      },
      
      getCardCount: (deckId, cardId) => {
        const deck = get().getDeck(deckId);
        if (!deck) return 0;
        const card = deck.cards.find((c) => c.cardId === cardId);
        return card?.count ?? 0;
      },
    }),
    {
      name: 'mtg-deck-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        decks: state.decks,
        activeDeckId: state.activeDeckId,
      }),
    }
  )
);

export default useDeckStore;
