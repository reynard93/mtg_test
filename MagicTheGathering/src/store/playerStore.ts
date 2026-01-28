import { create } from 'zustand';
import { Player, ManaColor, Zone, CardInstance, ManaPool, createEmptyPlayer, createEmptyManaPool } from '../types';

interface PlayerStore {
  players: Record<string, Player>;
  
  addPlayer: (player: Player) => void;
  removePlayer: (playerId: string) => void;
  updateLife: (playerId: string, delta: number) => void;
  setLife: (playerId: string, life: number) => void;
  addMana: (playerId: string, color: ManaColor, amount: number) => void;
  removeMana: (playerId: string, color: ManaColor, amount: number) => void;
  emptyManaPool: (playerId: string) => void;
  drawCard: (playerId: string) => CardInstance | undefined;
  discardCard: (playerId: string, cardId: string) => void;
  addToHand: (playerId: string, card: CardInstance) => void;
  moveCard: (playerId: string, cardId: string, from: Zone, to: Zone) => void;
  getPlayer: (playerId: string) => Player | undefined;
}

export const usePlayerStore = create<PlayerStore>((set, get) => ({
  players: {},
  
  addPlayer: (player) => set((state) => ({
    players: { ...state.players, [player.id]: player },
  })),
  
  removePlayer: (playerId) => set((state) => {
    const { [playerId]: _, ...rest } = state.players;
    return { players: rest };
  }),
  
  updateLife: (playerId, delta) => set((state) => {
    const player = state.players[playerId];
    if (!player) return state;
    return {
      players: {
        ...state.players,
        [playerId]: { ...player, life: player.life + delta },
      },
    };
  }),
  
  setLife: (playerId, life) => set((state) => {
    const player = state.players[playerId];
    if (!player) return state;
    return {
      players: {
        ...state.players,
        [playerId]: { ...player, life },
      },
    };
  }),
  
  addMana: (playerId, color, amount) => set((state) => {
    const player = state.players[playerId];
    if (!player) return state;
    // Generic mana can't be stored in pool, only paid with colored/colorless
    if (color === ManaColor.Generic) return state;
    const newPool = { ...player.manaPool };
    const poolColor = color as keyof ManaPool;
    newPool[poolColor] = (newPool[poolColor] || 0) + amount;
    return {
      players: {
        ...state.players,
        [playerId]: { ...player, manaPool: newPool },
      },
    };
  }),
  
  removeMana: (playerId, color, amount) => set((state) => {
    const player = state.players[playerId];
    if (!player) return state;
    if (color === ManaColor.Generic) return state;
    const newPool = { ...player.manaPool };
    const poolColor = color as keyof ManaPool;
    newPool[poolColor] = Math.max(0, (newPool[poolColor] || 0) - amount);
    return {
      players: {
        ...state.players,
        [playerId]: { ...player, manaPool: newPool },
      },
    };
  }),
  
  emptyManaPool: (playerId) => set((state) => {
    const player = state.players[playerId];
    if (!player) return state;
    return {
      players: {
        ...state.players,
        [playerId]: { ...player, manaPool: createEmptyManaPool() },
      },
    };
  }),
  
  drawCard: (playerId) => {
    const state = get();
    const player = state.players[playerId];
    if (!player || player.library.length === 0) return undefined;
    
    const [card, ...rest] = player.library;
    // Cards are tracked by which zone array they're in, no need to set zone property
    
    set({
      players: {
        ...state.players,
        [playerId]: {
          ...player,
          library: rest,
          hand: [...player.hand, card],
        },
      },
    });
    
    return card;
  },
  
  discardCard: (playerId, cardId) => set((state) => {
    const player = state.players[playerId];
    if (!player) return state;
    
    const cardIndex = player.hand.findIndex((c) => c.instanceId === cardId);
    if (cardIndex === -1) return state;
    
    const card = player.hand[cardIndex];
    
    const newHand = [...player.hand];
    newHand.splice(cardIndex, 1);
    
    return {
      players: {
        ...state.players,
        [playerId]: {
          ...player,
          hand: newHand,
          graveyard: [...player.graveyard, card],
        },
      },
    };
  }),
  
  addToHand: (playerId, card) => set((state) => {
    const player = state.players[playerId];
    if (!player) return state;
    return {
      players: {
        ...state.players,
        [playerId]: { ...player, hand: [...player.hand, card] },
      },
    };
  }),
  
  moveCard: (playerId, cardId, from, to) => set((state) => {
    const player = state.players[playerId];
    if (!player) return state;
    
    // Map zone enum to player property name
    const zoneToProperty: Record<Zone, keyof Player | null> = {
      [Zone.Library]: 'library',
      [Zone.Hand]: 'hand',
      [Zone.Battlefield]: 'battlefield',
      [Zone.Graveyard]: 'graveyard',
      [Zone.Exile]: 'exile',
      [Zone.Command]: 'commandZone',
      [Zone.Stack]: null,
      [Zone.Ante]: null,
      [Zone.Sideboard]: 'sideboard',
    };
    
    const fromProp = zoneToProperty[from];
    const toProp = zoneToProperty[to];
    if (!fromProp || !toProp) return state;
    
    const fromZone = player[fromProp] as CardInstance[];
    if (!Array.isArray(fromZone)) return state;
    
    const cardIndex = fromZone.findIndex((c) => c.instanceId === cardId);
    if (cardIndex === -1) return state;
    
    const card = fromZone[cardIndex];
    
    const newFromZone = [...fromZone];
    newFromZone.splice(cardIndex, 1);
    
    const toZone = player[toProp] as CardInstance[];
    if (!Array.isArray(toZone)) return state;
    
    return {
      players: {
        ...state.players,
        [playerId]: {
          ...player,
          [fromProp]: newFromZone,
          [toProp]: [...toZone, card],
        },
      },
    };
  }),
  
  getPlayer: (playerId) => get().players[playerId],
}));
