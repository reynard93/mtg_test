import { create } from 'zustand';
import { Phase, Step, StackItem } from '../types';

interface GameStore {
  gameId: string | null;
  phase: Phase;
  step: Step | null;
  turn: number;
  activePlayerId: string;
  priorityPlayerId: string;
  stack: StackItem[];
  
  startGame: (playerIds: string[]) => void;
  endGame: () => void;
  nextPhase: () => void;
  nextStep: () => void;
  addToStack: (item: StackItem) => void;
  resolveStack: () => StackItem | undefined;
  passPriority: (nextPlayerId: string) => void;
  setActivePlayer: (playerId: string) => void;
  setPriorityPlayer: (playerId: string) => void;
}

const PHASE_ORDER: Phase[] = [
  Phase.Beginning,
  Phase.PrecombatMain,
  Phase.Combat,
  Phase.PostcombatMain,
  Phase.Ending,
];

const STEP_MAP: Record<Phase, Step[]> = {
  [Phase.Beginning]: [Step.Untap, Step.Upkeep, Step.Draw],
  [Phase.PrecombatMain]: [],
  [Phase.Combat]: [Step.BeginCombat, Step.DeclareAttackers, Step.DeclareBlockers, Step.CombatDamage, Step.EndCombat],
  [Phase.PostcombatMain]: [],
  [Phase.Ending]: [Step.EndStep, Step.Cleanup],
};

export const useGameStore = create<GameStore>((set, get) => ({
  gameId: null,
  phase: Phase.Beginning,
  step: Step.Untap,
  turn: 0,
  activePlayerId: '',
  priorityPlayerId: '',
  stack: [],
  
  startGame: (playerIds) => set({
    gameId: `game_${Date.now()}`,
    phase: Phase.Beginning,
    step: Step.Untap,
    turn: 1,
    activePlayerId: playerIds[0],
    priorityPlayerId: playerIds[0],
    stack: [],
  }),
  
  endGame: () => set({
    gameId: null,
    turn: 0,
    stack: [],
  }),
  
  nextPhase: () => {
    const { phase } = get();
    const currentIndex = PHASE_ORDER.indexOf(phase);
    const nextIndex = (currentIndex + 1) % PHASE_ORDER.length;
    const nextPhase = PHASE_ORDER[nextIndex];
    const steps = STEP_MAP[nextPhase];
    
    set({
      phase: nextPhase,
      step: steps.length > 0 ? steps[0] : null,
      turn: nextIndex === 0 ? get().turn + 1 : get().turn,
    });
  },
  
  nextStep: () => {
    const { phase, step } = get();
    const steps = STEP_MAP[phase];
    if (steps.length === 0 || step === null) {
      get().nextPhase();
      return;
    }
    const currentIndex = steps.indexOf(step);
    if (currentIndex === steps.length - 1) {
      get().nextPhase();
    } else {
      set({ step: steps[currentIndex + 1] });
    }
  },
  
  addToStack: (item) => set((state) => ({
    stack: [item, ...state.stack],
  })),
  
  resolveStack: () => {
    const { stack } = get();
    if (stack.length === 0) return undefined;
    const [resolved, ...rest] = stack;
    set({ stack: rest });
    return resolved;
  },
  
  passPriority: (nextPlayerId) => set({ priorityPlayerId: nextPlayerId }),
  
  setActivePlayer: (playerId) => set({ activePlayerId: playerId }),
  
  setPriorityPlayer: (playerId) => set({ priorityPlayerId: playerId }),
}));
