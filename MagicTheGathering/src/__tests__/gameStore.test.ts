// Mock the store modules to avoid module caching issues
jest.mock('../store/gameStore', () => {
  const actual = jest.requireActual('../store/gameStore');
  return {
    ...actual,
    useGameStore: actual.useGameStore,
  };
});

import { useGameStore } from '../store/gameStore';
import { Phase, Step, StackItem } from '../types/game';

describe('GameStore', () => {
  // Reset store before each test
  beforeEach(() => {
    useGameStore.setState({
      gameId: null,
      phase: Phase.Beginning,
      step: Step.Untap,
      turn: 0,
      activePlayerId: '',
      priorityPlayerId: '',
      stack: [],
    });
  });

  describe('initial state', () => {
    it('should start with null game', () => {
      const state = useGameStore.getState();
      expect(state.gameId).toBeNull();
      expect(state.turn).toBe(0);
      expect(state.stack).toHaveLength(0);
    });
  });

  describe('startGame', () => {
    it('should initialize game with players', () => {
      const playerIds = ['player-1', 'player-2'];

      useGameStore.getState().startGame(playerIds);

      const state = useGameStore.getState();
      expect(state.gameId).not.toBeNull();
      expect(state.phase).toBe(Phase.Beginning);
      expect(state.step).toBe(Step.Untap);
      expect(state.turn).toBe(1);
      expect(state.activePlayerId).toBe('player-1');
      expect(state.priorityPlayerId).toBe('player-1');
    });
  });

  describe('endGame', () => {
    it('should reset game state', () => {
      const playerIds = ['player-1', 'player-2'];
      useGameStore.getState().startGame(playerIds);
      useGameStore.getState().nextPhase();
      useGameStore.getState().nextPhase();

      useGameStore.getState().endGame();

      const state = useGameStore.getState();
      expect(state.gameId).toBeNull();
      expect(state.turn).toBe(0);
      expect(state.stack).toHaveLength(0);
    });
  });

  describe('nextPhase', () => {
    it('should advance to next phase', () => {
      useGameStore.setState({
        phase: Phase.Beginning,
        step: Step.Draw,
      });

      useGameStore.getState().nextPhase();

      const state = useGameStore.getState();
      expect(state.phase).toBe(Phase.PrecombatMain);
      expect(state.step).toBeNull();
    });

    it('should increment turn when wrapping to Beginning', () => {
      useGameStore.setState({
        phase: Phase.Ending,
        step: Step.Cleanup,
        turn: 1,
      });

      useGameStore.getState().nextPhase();

      const state = useGameStore.getState();
      expect(state.phase).toBe(Phase.Beginning);
      expect(state.turn).toBe(2);
    });

    it('should advance through all phases', () => {
      useGameStore.setState({ phase: Phase.Beginning, step: Step.Draw });

      useGameStore.getState().nextPhase();
      expect(useGameStore.getState().phase).toBe(Phase.PrecombatMain);

      useGameStore.getState().nextPhase();
      expect(useGameStore.getState().phase).toBe(Phase.Combat);

      useGameStore.getState().nextPhase();
      expect(useGameStore.getState().phase).toBe(Phase.PostcombatMain);

      useGameStore.getState().nextPhase();
      expect(useGameStore.getState().phase).toBe(Phase.Ending);
    });
  });

  describe('nextStep', () => {
    it('should advance to next step', () => {
      useGameStore.setState({
        phase: Phase.Beginning,
        step: Step.Untap,
      });

      useGameStore.getState().nextStep();

      expect(useGameStore.getState().step).toBe(Step.Upkeep);
    });

    it('should advance to next phase at end of steps', () => {
      useGameStore.setState({
        phase: Phase.Beginning,
        step: Step.Draw,
      });

      useGameStore.getState().nextStep();

      expect(useGameStore.getState().phase).toBe(Phase.PrecombatMain);
      expect(useGameStore.getState().step).toBeNull();
    });

    it('should call nextPhase for main phases', () => {
      useGameStore.setState({
        phase: Phase.PrecombatMain,
        step: null,
      });

      useGameStore.getState().nextStep();

      expect(useGameStore.getState().phase).toBe(Phase.Combat);
    });
  });

  describe('stack operations', () => {
    it('should add item to top of stack', () => {
      const item: StackItem = {
        type: 'spell',
        id: 'spell-1',
        cardInstance: {} as any,
        controllerId: 'player-1',
        targets: [],
        timestamp: Date.now(),
      };

      useGameStore.getState().addToStack(item);

      expect(useGameStore.getState().stack).toHaveLength(1);
      expect(useGameStore.getState().stack[0].id).toBe('spell-1');
    });

    it('should add multiple items in correct order', () => {
      const item1 = { type: 'spell' as const, id: 'spell-1', cardInstance: {} as any, controllerId: 'player-1', targets: [], timestamp: Date.now() };
      const item2 = { type: 'spell' as const, id: 'spell-2', cardInstance: {} as any, controllerId: 'player-2', targets: [], timestamp: Date.now() };

      useGameStore.getState().addToStack(item1);
      useGameStore.getState().addToStack(item2);

      expect(useGameStore.getState().stack[0].id).toBe('spell-2');
      expect(useGameStore.getState().stack[1].id).toBe('spell-1');
    });

    it('should resolve and remove top item', () => {
      const item = { type: 'spell' as const, id: 'spell-1', cardInstance: {} as any, controllerId: 'player-1', targets: [], timestamp: Date.now() };
      useGameStore.getState().addToStack(item);

      const resolved = useGameStore.getState().resolveStack();

      expect(resolved?.id).toBe('spell-1');
      expect(useGameStore.getState().stack).toHaveLength(0);
    });

    it('should return undefined for empty stack', () => {
      const resolved = useGameStore.getState().resolveStack();
      expect(resolved).toBeUndefined();
    });
  });

  describe('priority and player management', () => {
    it('should pass priority', () => {
      useGameStore.setState({ priorityPlayerId: 'player-1' });

      useGameStore.getState().passPriority('player-2');

      expect(useGameStore.getState().priorityPlayerId).toBe('player-2');
    });

    it('should set active player', () => {
      useGameStore.setState({ activePlayerId: 'player-1' });

      useGameStore.getState().setActivePlayer('player-2');

      expect(useGameStore.getState().activePlayerId).toBe('player-2');
    });

    it('should set priority player', () => {
      useGameStore.setState({ priorityPlayerId: 'player-1' });

      useGameStore.getState().setPriorityPlayer('player-2');

      expect(useGameStore.getState().priorityPlayerId).toBe('player-2');
    });
  });
});
