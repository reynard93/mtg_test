import { create } from 'zustand';

interface Attacker {
  cardId: string;
  targetId: string; // Player or planeswalker
}

interface Blocker {
  cardId: string;
  blockingId: string; // Attacker being blocked
}

interface DamageAssignment {
  source: string;
  target: string;
  amount: number;
}

interface CombatStore {
  attackers: Attacker[];
  blockers: Blocker[];
  damageAssignments: DamageAssignment[];
  inCombat: boolean;
  
  startCombat: () => void;
  endCombat: () => void;
  declareAttacker: (cardId: string, targetId: string) => void;
  removeAttacker: (cardId: string) => void;
  declareBlocker: (cardId: string, attackerId: string) => void;
  removeBlocker: (cardId: string) => void;
  getBlockersFor: (attackerId: string) => string[];
  assignDamage: (source: string, target: string, amount: number) => void;
  clearDamageAssignments: () => void;
  clearCombat: () => void;
}

export const useCombatStore = create<CombatStore>((set, get) => ({
  attackers: [],
  blockers: [],
  damageAssignments: [],
  inCombat: false,
  
  startCombat: () => set({ inCombat: true }),
  
  endCombat: () => set({
    attackers: [],
    blockers: [],
    damageAssignments: [],
    inCombat: false,
  }),
  
  declareAttacker: (cardId, targetId) => set((state) => ({
    attackers: [...state.attackers, { cardId, targetId }],
  })),
  
  removeAttacker: (cardId) => set((state) => ({
    attackers: state.attackers.filter((a) => a.cardId !== cardId),
    blockers: state.blockers.filter((b) => b.blockingId !== cardId),
  })),
  
  declareBlocker: (cardId, attackerId) => set((state) => ({
    blockers: [...state.blockers, { cardId, blockingId: attackerId }],
  })),
  
  removeBlocker: (cardId) => set((state) => ({
    blockers: state.blockers.filter((b) => b.cardId !== cardId),
  })),
  
  getBlockersFor: (attackerId) => {
    return get().blockers
      .filter((b) => b.blockingId === attackerId)
      .map((b) => b.cardId);
  },
  
  assignDamage: (source, target, amount) => set((state) => ({
    damageAssignments: [...state.damageAssignments, { source, target, amount }],
  })),
  
  clearDamageAssignments: () => set({ damageAssignments: [] }),
  
  clearCombat: () => set({
    attackers: [],
    blockers: [],
    damageAssignments: [],
    inCombat: false,
  }),
}));
