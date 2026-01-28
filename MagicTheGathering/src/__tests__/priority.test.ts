import { PriorityManager } from '../engine/priority';

describe('PriorityManager', () => {
  const players = ['player-1', 'player-2', 'player-3', 'player-4'];

  describe('constructor', () => {
    it('should initialize with active player having priority', () => {
      const manager = new PriorityManager(players, 'player-1');

      expect(manager.getActivePlayer()).toBe('player-1');
      expect(manager.getPriorityPlayer()).toBe('player-1');
    });

    it('should store all players', () => {
      const manager = new PriorityManager(players, 'player-2');
      expect(manager.getPlayers()).toEqual(players);
    });
  });

  describe('hasPriority', () => {
    it('should return true for player with priority', () => {
      const manager = new PriorityManager(players, 'player-1');

      expect(manager.hasPriority('player-1')).toBe(true);
      expect(manager.hasPriority('player-2')).toBe(false);
    });

    it('should update after pass', () => {
      const manager = new PriorityManager(players, 'player-1');
      manager.pass();

      expect(manager.hasPriority('player-1')).toBe(false);
      expect(manager.hasPriority('player-2')).toBe(true);
    });
  });

  describe('pass', () => {
    it('should move priority to next player', () => {
      const manager = new PriorityManager(players, 'player-1');
      manager.pass();

      expect(manager.getPriorityPlayer()).toBe('player-2');
    });

    it('should cycle through all players', () => {
      const manager = new PriorityManager(players, 'player-1');

      manager.pass(); // p1 -> p2
      expect(manager.getPriorityPlayer()).toBe('player-2');

      manager.pass(); // p2 -> p3
      expect(manager.getPriorityPlayer()).toBe('player-3');

      manager.pass(); // p3 -> p4
      expect(manager.getPriorityPlayer()).toBe('player-4');

      manager.pass(); // p4 -> p1
      expect(manager.getPriorityPlayer()).toBe('player-1');
    });

    it('should track passed players', () => {
      const manager = new PriorityManager(players, 'player-1');
      manager.pass();

      expect(manager.allPassed()).toBe(false);

      manager.pass(); // p2 passes
      expect(manager.allPassed()).toBe(false);

      manager.pass(); // p3 passes
      manager.pass(); // p4 passes

      expect(manager.allPassed()).toBe(true);
    });
  });

  describe('takeAction', () => {
    it('should clear passed players when action is taken', () => {
      const manager = new PriorityManager(players, 'player-1');
      manager.pass();
      manager.pass();

      expect(manager.allPassed()).toBe(false);

      manager.takeAction();

      // After taking an action, passed set is cleared
      // Since allPassed checks if passed set size == all players, it should be false
      expect(manager.allPassed()).toBe(false);
      // Priority player should still be where it was
      expect(manager.hasPriority('player-3')).toBe(true);
    });
  });

  describe('allPassed', () => {
    it('should return false when not all have passed', () => {
      const manager = new PriorityManager(players, 'player-1');
      manager.pass();

      expect(manager.allPassed()).toBe(false);
    });

    it('should return true when all have passed', () => {
      const manager = new PriorityManager(players, 'player-1');
      manager.pass();
      manager.pass();
      manager.pass();
      manager.pass();

      expect(manager.allPassed()).toBe(true);
    });

    it('should return true for two-player game after both pass', () => {
      const twoPlayer = new PriorityManager(['p1', 'p2'], 'p1');
      twoPlayer.pass(); // p1 passes
      expect(twoPlayer.allPassed()).toBe(false);
      twoPlayer.pass(); // p2 passes
      expect(twoPlayer.allPassed()).toBe(true);
    });
  });

  describe('setActivePlayer', () => {
    it('should change active player and reset priority', () => {
      const manager = new PriorityManager(players, 'player-1');
      manager.pass();
      manager.pass();

      manager.setActivePlayer('player-3');

      expect(manager.getActivePlayer()).toBe('player-3');
      expect(manager.getPriorityPlayer()).toBe('player-3');
      expect(manager.allPassed()).toBe(false);
    });
  });

  describe('setPriority', () => {
    it('should set priority to specific player', () => {
      const manager = new PriorityManager(players, 'player-1');
      manager.pass();

      manager.setPriority('player-3');

      expect(manager.getPriorityPlayer()).toBe('player-3');
      expect(manager.hasPriority('player-3')).toBe(true);
      expect(manager.hasPriority('player-2')).toBe(false);
    });
  });

  describe('reset', () => {
    it('should reset priority to active player', () => {
      const manager = new PriorityManager(players, 'player-1');
      manager.pass();
      manager.pass();
      manager.pass();

      manager.reset();

      expect(manager.getPriorityPlayer()).toBe('player-1');
      expect(manager.allPassed()).toBe(false);
    });
  });

  describe('getNextPlayer', () => {
    it('should return next player in rotation', () => {
      const manager = new PriorityManager(players, 'player-1');

      expect(manager.getNextPlayer('player-1')).toBe('player-2');
      expect(manager.getNextPlayer('player-2')).toBe('player-3');
      expect(manager.getNextPlayer('player-3')).toBe('player-4');
      expect(manager.getNextPlayer('player-4')).toBe('player-1');
    });
  });
});
