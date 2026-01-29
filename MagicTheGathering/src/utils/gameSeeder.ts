import { v4 as uuidv4 } from 'uuid';
import { Card, CardInstance, Player, Phase, Step, ManaColor, Counter } from '../types';
import { createStarterDeck } from '../data/cards';
import { useGameStore } from '../store/gameStore';
import { usePlayerStore } from '../store/playerStore';

export interface SeededGame {
  playerId: string;
  opponentId: string;
}

/**
 * Creates a card instance from a card template
 */
export function createCardInstance(card: Card, ownerId: string): CardInstance {
  return {
    instanceId: uuidv4(),
    card,
    controllerId: ownerId,
    ownerId: ownerId,
    isTapped: false,
    isFlipped: false,
    isFaceDown: false,
    isPhasedOut: false,
    counters: [] as Counter[],
    attachedTo: null,
    attachments: [],
    damage: 0,
    markedDamage: 0,
    summoningSickness: true,
    isToken: false,
    isCommander: false,
    modifiedPower: null,
    modifiedToughness: null,
  };
}

/**
 * Shuffles an array using Fisher-Yates algorithm
 */
export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Creates a starter deck with 40 cards (20 lands, 20 spells/creatures)
 */
export function createPlayerDeck(ownerId: string): CardInstance[] {
  const cards = createStarterDeck();
  const shuffled = shuffleArray(cards);
  return shuffled.map(card => createCardInstance(card, ownerId));
}

/**
 * Creates a new player with a deck
 */
export function createPlayer(name: string): Player {
  const playerId = uuidv4();
  const deck = createPlayerDeck(playerId);
  const library = deck.slice(7); // Remove first 7 cards for hand
  const hand = deck.slice(0, 7); // First 7 cards go to hand
  
  return {
    id: playerId,
    name,
    life: 20,
    startingLife: 20,
    manaPool: {
      [ManaColor.White]: 0,
      [ManaColor.Blue]: 0,
      [ManaColor.Black]: 0,
      [ManaColor.Red]: 0,
      [ManaColor.Green]: 0,
      [ManaColor.Colorless]: 0,
    },
    library,
    hand,
    battlefield: [],
    graveyard: [],
    exile: [],
    commandZone: [],
    sideboard: [],
    isActive: false,
    hasPriority: false,
    hasLost: false,
    hasWon: false,
    hasConceded: false,
    poisonCounters: 0,
    energyCounters: 0,
    experienceCounters: 0,
    ticketCounters: 0,
    radCounters: 0,
    commanderDamageReceived: new Map(),
    landsPlayedThisTurn: 0,
    maxLandsPerTurn: 1,
    hasPlayedLandThisTurn: false,
    spellsCastThisTurn: 0,
    lifeLostThisTurn: 0,
    lifeGainedThisTurn: 0,
    damageDealtThisTurn: 0,
    creaturesDealtCombatDamageThisTurn: new Set(),
    cardsDrawnThisTurn: 0,
    mulligansTaken: 0,
    passedPriorityInSuccession: false,
  };
}

/**
 * Seeds a new game with two players
 */
export function seedGame(playerName: string = 'Player', opponentName: string = 'Opponent'): SeededGame {
  const player = createPlayer(playerName);
  const opponent = createPlayer(opponentName);

  return {
    playerId: player.id,
    opponentId: opponent.id,
  };
}

/**
 * Initializes the game stores with a seeded game
 */
export function initializeGameStores(
  playerName: string = 'Player',
  opponentName: string = 'Opponent'
): { playerId: string; opponentId: string } {
  // Get stores
  const gameStore = useGameStore.getState();
  const playerStore = usePlayerStore.getState();

  // Create players
  const player = createPlayer(playerName);
  const opponent = createPlayer(opponentName);

  // Add players to store
  playerStore.addPlayer(player);
  playerStore.addPlayer(opponent);

  // Start the game with the players
  gameStore.startGame([player.id, opponent.id]);

  return { playerId: player.id, opponentId: opponent.id };
}

/**
 * Draw cards from library to hand
 */
export function drawCards(playerId: string, count: number): CardInstance[] {
  const playerStore = usePlayerStore.getState();
  const player = playerStore.getPlayer(playerId);
  
  if (!player) return [];
  
  const drawn: CardInstance[] = [];
  for (let i = 0; i < count; i++) {
    if (player.library.length > 0) {
      const card = player.library.shift()!;
      player.hand.push(card);
      drawn.push(card);
    } else {
      // Deck out - player loses
      break;
    }
  }
  
  return drawn;
}

/**
 * Mill cards from library to graveyard
 */
export function millCards(playerId: string, count: number): CardInstance[] {
  const playerStore = usePlayerStore.getState();
  const player = playerStore.getPlayer(playerId);
  
  if (!player) return [];
  
  const milled: CardInstance[] = [];
  for (let i = 0; i < count; i++) {
    if (player.library.length > 0) {
      const card = player.library.shift()!;
      player.graveyard.push(card);
      milled.push(card);
    }
  }
  
  return milled;
}

export default {
  seedGame,
  initializeGameStores,
  createPlayer,
  createCardInstance,
  createPlayerDeck,
  drawCards,
  millCards,
};
