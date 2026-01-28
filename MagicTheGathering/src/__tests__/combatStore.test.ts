import { useCombatStore } from '../store/combatStore';

describe('CombatStore', () => {
  beforeEach(() => {
    useCombatStore.setState({
      attackers: [],
      blockers: [],
      damageAssignments: [],
      inCombat: false,
    });
  });

  describe('initial state', () => {
    it('should start empty', () => {
      const state = useCombatStore.getState();
      expect(state.attackers).toHaveLength(0);
      expect(state.blockers).toHaveLength(0);
      expect(state.damageAssignments).toHaveLength(0);
      expect(state.inCombat).toBe(false);
    });
  });

  describe('startCombat / endCombat', () => {
    it('should start combat', () => {
      useCombatStore.getState().startCombat();
      expect(useCombatStore.getState().inCombat).toBe(true);
    });

    it('should end combat and clear all data', () => {
      useCombatStore.setState({
        attackers: [{ cardId: 'c1', targetId: 'p1' }],
        blockers: [{ cardId: 'b1', blockingId: 'c1' }],
        damageAssignments: [{ source: 'c1', target: 'p1', amount: 3 }],
        inCombat: true,
      });

      useCombatStore.getState().endCombat();

      const state = useCombatStore.getState();
      expect(state.inCombat).toBe(false);
      expect(state.attackers).toHaveLength(0);
      expect(state.blockers).toHaveLength(0);
      expect(state.damageAssignments).toHaveLength(0);
    });
  });

  describe('declareAttacker', () => {
    it('should add attacker', () => {
      useCombatStore.getState().declareAttacker('creature-1', 'player-2');

      expect(useCombatStore.getState().attackers).toHaveLength(1);
      expect(useCombatStore.getState().attackers[0]).toEqual({
        cardId: 'creature-1',
        targetId: 'player-2',
      });
    });

    it('should allow multiple attackers', () => {
      useCombatStore.getState().declareAttacker('c1', 'p1');
      useCombatStore.getState().declareAttacker('c2', 'p1');

      expect(useCombatStore.getState().attackers).toHaveLength(2);
    });
  });

  describe('removeAttacker', () => {
    it('should remove attacker', () => {
      useCombatStore.setState({
        attackers: [
          { cardId: 'c1', targetId: 'p1' },
          { cardId: 'c2', targetId: 'p1' },
        ],
        blockers: [
          { cardId: 'b1', blockingId: 'c1' },
        ],
      });

      useCombatStore.getState().removeAttacker('c1');

      expect(useCombatStore.getState().attackers).toHaveLength(1);
      expect(useCombatStore.getState().attackers[0].cardId).toBe('c2');
      // Should also remove blockers for that attacker
      expect(useCombatStore.getState().blockers).toHaveLength(0);
    });
  });

  describe('declareBlocker', () => {
    it('should add blocker', () => {
      useCombatStore.getState().declareBlocker('blocker-1', 'attacker-1');

      expect(useCombatStore.getState().blockers).toHaveLength(1);
      expect(useCombatStore.getState().blockers[0]).toEqual({
        cardId: 'blocker-1',
        blockingId: 'attacker-1',
      });
    });
  });

  describe('removeBlocker', () => {
    it('should remove blocker', () => {
      useCombatStore.setState({
        blockers: [
          { cardId: 'b1', blockingId: 'a1' },
          { cardId: 'b2', blockingId: 'a1' },
        ],
      });

      useCombatStore.getState().removeBlocker('b1');

      expect(useCombatStore.getState().blockers).toHaveLength(1);
      expect(useCombatStore.getState().blockers[0].cardId).toBe('b2');
    });
  });

  describe('getBlockersFor', () => {
    it('should return blockers for specific attacker', () => {
      useCombatStore.setState({
        blockers: [
          { cardId: 'b1', blockingId: 'a1' },
          { cardId: 'b2', blockingId: 'a2' },
          { cardId: 'b3', blockingId: 'a1' },
        ],
      });

      const blockers = useCombatStore.getState().getBlockersFor('a1');

      expect(blockers).toEqual(['b1', 'b3']);
    });

    it('should return empty array for attacker with no blockers', () => {
      useCombatStore.setState({
        blockers: [
          { cardId: 'b1', blockingId: 'a1' },
        ],
      });

      const blockers = useCombatStore.getState().getBlockersFor('a2');

      expect(blockers).toEqual([]);
    });
  });

  describe('damage assignments', () => {
    it('should assign damage', () => {
      useCombatStore.getState().assignDamage('c1', 'p1', 3);

      expect(useCombatStore.getState().damageAssignments).toHaveLength(1);
      expect(useCombatStore.getState().damageAssignments[0]).toEqual({
        source: 'c1',
        target: 'p1',
        amount: 3,
      });
    });

    it('should clear damage assignments', () => {
      useCombatStore.setState({
        damageAssignments: [
          { source: 'c1', target: 'p1', amount: 3 },
          { source: 'c2', target: 'p2', amount: 2 },
        ],
      });

      useCombatStore.getState().clearDamageAssignments();

      expect(useCombatStore.getState().damageAssignments).toHaveLength(0);
    });
  });

  describe('clearCombat', () => {
    it('should clear all combat data', () => {
      useCombatStore.setState({
        attackers: [{ cardId: 'c1', targetId: 'p1' }],
        blockers: [{ cardId: 'b1', blockingId: 'c1' }],
        damageAssignments: [{ source: 'c1', target: 'p1', amount: 3 }],
        inCombat: true,
      });

      useCombatStore.getState().clearCombat();

      const state = useCombatStore.getState();
      expect(state.inCombat).toBe(false);
      expect(state.attackers).toHaveLength(0);
      expect(state.blockers).toHaveLength(0);
      expect(state.damageAssignments).toHaveLength(0);
    });
  });
});
