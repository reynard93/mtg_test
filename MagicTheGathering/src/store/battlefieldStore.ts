import { create } from 'zustand';
import { CardInstance, Zone } from '../types';

interface BattlefieldStore {
  permanents: Record<string, CardInstance[]>;
  
  addPermanent: (playerId: string, card: CardInstance) => void;
  removePermanent: (playerId: string, cardId: string) => CardInstance | undefined;
  tapPermanent: (cardId: string) => void;
  untapPermanent: (cardId: string) => void;
  untapAll: (playerId: string) => void;
  addCounter: (cardId: string, counterType: string, amount: number) => void;
  removeCounter: (cardId: string, counterType: string, amount: number) => void;
  attachCard: (cardId: string, targetId: string) => void;
  detachCard: (cardId: string) => void;
  getPermanent: (cardId: string) => CardInstance | undefined;
  getPlayerPermanents: (playerId: string) => CardInstance[];
}

export const useBattlefieldStore = create<BattlefieldStore>((set, get) => ({
  permanents: {},
  
  addPermanent: (playerId, card) => set((state) => {
    // Reset tap state when entering battlefield
    const cardOnBattlefield: CardInstance = {
      ...card,
      isTapped: false,
    };
    const playerPermanents = state.permanents[playerId] || [];
    return {
      permanents: {
        ...state.permanents,
        [playerId]: [...playerPermanents, cardOnBattlefield],
      },
    };
  }),
  
  removePermanent: (playerId, cardId) => {
    const state = get();
    const playerPermanents = state.permanents[playerId] || [];
    const cardIndex = playerPermanents.findIndex((c) => c.instanceId === cardId);
    if (cardIndex === -1) return undefined;
    
    const card = playerPermanents[cardIndex];
    const newPermanents = [...playerPermanents];
    newPermanents.splice(cardIndex, 1);
    
    set({
      permanents: {
        ...state.permanents,
        [playerId]: newPermanents,
      },
    });
    
    return card;
  },
  
  tapPermanent: (cardId) => set((state) => {
    const newPermanents: Record<string, CardInstance[]> = {};
    for (const [playerId, cards] of Object.entries(state.permanents)) {
      newPermanents[playerId] = cards.map((c) =>
        c.instanceId === cardId ? { ...c, isTapped: true } : c
      );
    }
    return { permanents: newPermanents };
  }),
  
  untapPermanent: (cardId) => set((state) => {
    const newPermanents: Record<string, CardInstance[]> = {};
    for (const [playerId, cards] of Object.entries(state.permanents)) {
      newPermanents[playerId] = cards.map((c) =>
        c.instanceId === cardId ? { ...c, isTapped: false } : c
      );
    }
    return { permanents: newPermanents };
  }),
  
  untapAll: (playerId) => set((state) => {
    const playerPermanents = state.permanents[playerId] || [];
    return {
      permanents: {
        ...state.permanents,
        [playerId]: playerPermanents.map((c) => ({ ...c, isTapped: false })),
      },
    };
  }),
  
  addCounter: (cardId, counterType, amount) => set((state) => {
    const newPermanents: Record<string, CardInstance[]> = {};
    for (const [playerId, cards] of Object.entries(state.permanents)) {
      newPermanents[playerId] = cards.map((c) => {
        if (c.instanceId !== cardId) return c;
        // counters is Counter[] - find existing or add new
        const existingIndex = c.counters.findIndex((counter) => counter.type === counterType);
        let newCounters = [...c.counters];
        if (existingIndex >= 0) {
          newCounters[existingIndex] = {
            ...newCounters[existingIndex],
            amount: newCounters[existingIndex].amount + amount,
          };
        } else {
          newCounters.push({ type: counterType as any, amount });
        }
        return { ...c, counters: newCounters };
      });
    }
    return { permanents: newPermanents };
  }),
  
  removeCounter: (cardId, counterType, amount) => set((state) => {
    const newPermanents: Record<string, CardInstance[]> = {};
    for (const [playerId, cards] of Object.entries(state.permanents)) {
      newPermanents[playerId] = cards.map((c) => {
        if (c.instanceId !== cardId) return c;
        const existingIndex = c.counters.findIndex((counter) => counter.type === counterType);
        if (existingIndex < 0) return c;
        let newCounters = [...c.counters];
        const newAmount = Math.max(0, newCounters[existingIndex].amount - amount);
        if (newAmount === 0) {
          newCounters.splice(existingIndex, 1);
        } else {
          newCounters[existingIndex] = { ...newCounters[existingIndex], amount: newAmount };
        }
        return { ...c, counters: newCounters };
      });
    }
    return { permanents: newPermanents };
  }),
  
  attachCard: (cardId, targetId) => set((state) => {
    const newPermanents: Record<string, CardInstance[]> = {};
    for (const [playerId, cards] of Object.entries(state.permanents)) {
      newPermanents[playerId] = cards.map((c) => {
        if (c.instanceId === cardId) {
          return { ...c, attachedTo: targetId };
        }
        if (c.instanceId === targetId) {
          return { ...c, attachments: [...c.attachments, cardId] };
        }
        return c;
      });
    }
    return { permanents: newPermanents };
  }),
  
  detachCard: (cardId) => set((state) => {
    const newPermanents: Record<string, CardInstance[]> = {};
    for (const [playerId, cards] of Object.entries(state.permanents)) {
      newPermanents[playerId] = cards.map((c) => {
        if (c.instanceId === cardId) {
          return { ...c, attachedTo: null };
        }
        if (c.attachments.includes(cardId)) {
          return { ...c, attachments: c.attachments.filter((a) => a !== cardId) };
        }
        return c;
      });
    }
    return { permanents: newPermanents };
  }),
  
  getPermanent: (cardId) => {
    const state = get();
    for (const cards of Object.values(state.permanents)) {
      const card = cards.find((c) => c.instanceId === cardId);
      if (card) return card;
    }
    return undefined;
  },
  
  getPlayerPermanents: (playerId) => get().permanents[playerId] || [],
}));
