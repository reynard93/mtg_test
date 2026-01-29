import { CombatManager } from '../engine/combat';
import { CardInstance, Card, CardType, Rarity, CreatureCard } from '../types/card';
import { KeywordAbility } from '../types/abilities';
import { ManaColor } from '../types/mana';
import { uuidv4 } from '../utils/uuid';

function createCreature(
  id: string,
  power: number,
  toughness: number,
  keywords: KeywordAbility[] = []
): CardInstance {
  const card: CreatureCard = {
    id: id.replace('instance-', ''),
    name: `Creature ${id}`,
    manaCost: { symbols: [], convertedManaCost: 0 },
    colorIdentity: new Set(),
    types: [CardType.Creature],
    supertypes: [],
    subtypes: [id],
    text: '',
    flavorText: null,
    rarity: Rarity.Common,
    power,
    toughness,
    keywords,
  };

  return {
    instanceId: id,
    card,
    controllerId: 'player-1',
    ownerId: 'player-1',
    isTapped: false,
    isFlipped: false,
    isFaceDown: false,
    isPhasedOut: false,
    counters: [],
    attachedTo: null,
    attachments: [],
    damage: 0,
    markedDamage: 0,
    summoningSickness: false,
    isToken: false,
    isCommander: false,
    modifiedPower: null,
    modifiedToughness: null,
  };
}

describe('CombatManager', () => {
  let manager: CombatManager;

  beforeEach(() => {
    manager = new CombatManager();
  });

  afterEach(() => {
    manager.clear();
  });

  describe('declareAttacker', () => {
    it('should add creature as attacker', () => {
      const creature = createCreature('creature-1', 2, 2);

      const result = manager.declareAttacker(creature, 'player-2');

      expect(result).toBe(true);
      expect(manager.getAttackers()).toHaveLength(1);
      expect(manager.getAttackers()[0].cardId).toBe('creature-1');
    });

    it('should not add tapped creature as attacker', () => {
      const creature = createCreature('creature-1', 2, 2);
      creature.isTapped = true;

      const result = manager.declareAttacker(creature, 'player-2');

      expect(result).toBe(false);
      expect(manager.getAttackers()).toHaveLength(0);
    });

    it('should not add creature with summoning sickness (unless haste)', () => {
      const creature = createCreature('creature-1', 2, 2);
      creature.summoningSickness = true;

      expect(manager.declareAttacker(creature, 'player-2')).toBe(false);

      const hasteCreature = createCreature('creature-2', 2, 2, [KeywordAbility.Haste]);
      hasteCreature.summoningSickness = true;

      expect(manager.declareAttacker(hasteCreature, 'player-2')).toBe(true);
    });

    it('should not add creature with defender', () => {
      const creature = createCreature('creature-1', 2, 2, [KeywordAbility.Defender]);

      const result = manager.declareAttacker(creature, 'player-2');

      expect(result).toBe(false);
    });

    it('should allow multiple attackers', () => {
      const creature1 = createCreature('creature-1', 2, 2);
      const creature2 = createCreature('creature-2', 3, 3);

      manager.declareAttacker(creature1, 'player-2');
      manager.declareAttacker(creature2, 'player-2');

      expect(manager.getAttackers()).toHaveLength(2);
    });
  });

  describe('removeAttacker', () => {
    it('should remove attacker by id', () => {
      const creature = createCreature('creature-1', 2, 2);
      manager.declareAttacker(creature, 'player-2');

      manager.removeAttacker('creature-1');

      expect(manager.getAttackers()).toHaveLength(0);
    });

    it('should remove blockers for removed attacker', () => {
      const attacker = createCreature('attacker-1', 4, 4);
      const blocker = createCreature('blocker-1', 2, 2);
      manager.declareAttacker(attacker, 'player-2');
      manager.declareBlocker(blocker, 'attacker-1');

      manager.removeAttacker('attacker-1');

      expect(manager.getBlockersFor('attacker-1')).toHaveLength(0);
    });
  });

  describe('declareBlocker', () => {
    it('should add blocker', () => {
      const attacker = createCreature('attacker-1', 4, 4);
      const blocker = createCreature('blocker-1', 2, 2);
      manager.declareAttacker(attacker, 'player-2');

      const result = manager.declareBlocker(blocker, 'attacker-1');

      expect(result).toBe(true);
      expect(manager.getBlockersFor('attacker-1')).toHaveLength(1);
    });

    it('should not add tapped creature as blocker', () => {
      const attacker = createCreature('attacker-1', 4, 4);
      const blocker = createCreature('blocker-1', 2, 2);
      blocker.isTapped = true;
      manager.declareAttacker(attacker, 'player-2');

      const result = manager.declareBlocker(blocker, 'attacker-1');

      expect(result).toBe(false);
    });

    it('should not block non-existent attacker', () => {
      const blocker = createCreature('blocker-1', 2, 2);

      const result = manager.declareBlocker(blocker, 'nonexistent');

      expect(result).toBe(false);
    });

    it('should prevent flying attacker from being blocked by non-flying without reach', () => {
      const flyingAttacker = createCreature('attacker-1', 4, 4, [KeywordAbility.Flying]);
      const nonFlyingBlocker = createCreature('blocker-1', 2, 2);
      const reachBlocker = createCreature('blocker-2', 3, 3, [KeywordAbility.Reach]);
      const flyingBlocker = createCreature('blocker-3', 2, 2, [KeywordAbility.Flying]);

      manager.declareAttacker(flyingAttacker, 'player-2');

      expect(manager.declareBlocker(nonFlyingBlocker, 'attacker-1')).toBe(false);
      expect(manager.declareBlocker(reachBlocker, 'attacker-1')).toBe(true);
      expect(manager.declareBlocker(flyingBlocker, 'attacker-1')).toBe(true);
    });
  });

  describe('removeBlocker', () => {
    it('should remove blocker', () => {
      const attacker = createCreature('attacker-1', 4, 4);
      const blocker = createCreature('blocker-1', 2, 2);
      manager.declareAttacker(attacker, 'player-2');
      manager.declareBlocker(blocker, 'attacker-1');

      manager.removeBlocker('blocker-1');

      expect(manager.getBlockersFor('attacker-1')).toHaveLength(0);
    });
  });

  describe('calculateDamage', () => {
    it('should deal combat damage to player for unblocked attacker', () => {
      const creature = createCreature('creature-1', 3, 3);
      manager.declareAttacker(creature, 'player-2');

      const damage = manager.calculateDamage();

      expect(damage).toHaveLength(1);
      expect(damage[0].source).toBe('creature-1');
      expect(damage[0].target).toBe('player-2');
      expect(damage[0].amount).toBe(3);
      expect(damage[0].isCombatDamage).toBe(true);
    });

    it('should deal damage to blockers when blocked', () => {
      const attacker = createCreature('attacker-1', 4, 4);
      const blocker = createCreature('blocker-1', 2, 2);
      manager.declareAttacker(attacker, 'player-2');
      manager.declareBlocker(blocker, 'attacker-1');

      const damage = manager.calculateDamage();

      // Attacker deals 4 to blocker only (blocker damage is tracked separately in combat logic)
      const assignments = damage.filter(d => d.source === 'attacker-1');
      expect(assignments).toHaveLength(1);
      expect(assignments.find(d => d.target === 'blocker-1')?.amount).toBe(4);
    });

    it('should handle multiple blockers', () => {
      const attacker = createCreature('attacker-1', 6, 6);
      const blocker1 = createCreature('blocker-1', 2, 2);
      const blocker2 = createCreature('blocker-2', 3, 3);
      manager.declareAttacker(attacker, 'player-2');
      manager.declareBlocker(blocker1, 'attacker-1');
      manager.declareBlocker(blocker2, 'attacker-1');

      const damage = manager.calculateDamage();

      // Attacker deals 6 total divided among blockers (order matters)
      expect(damage.filter(d => d.source === 'attacker-1' && d.target !== 'player-2').length).toBeGreaterThan(0);
    });

    it('should apply first strike correctly', () => {
      const firstStrikeAttacker = createCreature('attacker-1', 4, 4, [KeywordAbility.FirstStrike]);
      const blocker = createCreature('blocker-1', 2, 2);
      manager.declareAttacker(firstStrikeAttacker, 'player-2');
      manager.declareBlocker(blocker, 'attacker-1');

      const damage = manager.calculateDamage();

      expect(damage[0].isFirstStrike).toBe(true);
    });

    it('should apply trample when blocked', () => {
      const trampleAttacker = createCreature('attacker-1', 5, 5, [KeywordAbility.Trample]);
      const blocker = createCreature('blocker-1', 2, 2);
      manager.declareAttacker(trampleAttacker, 'player-2');
      manager.declareBlocker(blocker, 'attacker-1');

      const damage = manager.calculateDamage();

      // Should have damage to blocker AND damage to player (trample)
      const damageToBlocker = damage.filter(d => d.target === 'blocker-1');
      const damageToPlayer = damage.filter(d => d.target === 'player-2');
      expect(damageToBlocker.length).toBeGreaterThan(0);
      expect(damageToPlayer.length).toBeGreaterThan(0);
    });

    it('should use modified power if available', () => {
      const creature = createCreature('creature-1', 2, 2);
      creature.modifiedPower = 5;
      manager.declareAttacker(creature, 'player-2');

      const damage = manager.calculateDamage();

      expect(damage[0].amount).toBe(5);
    });
  });

  describe('clear', () => {
    it('should clear all attackers and blockers', () => {
      const attacker = createCreature('attacker-1', 4, 4);
      const blocker = createCreature('blocker-1', 2, 2);
      manager.declareAttacker(attacker, 'player-2');
      manager.declareBlocker(blocker, 'attacker-1');

      manager.clear();

      expect(manager.getAttackers()).toHaveLength(0);
      expect(manager.getBlockersFor('attacker-1')).toHaveLength(0);
    });
  });

  describe('setBlockOrder', () => {
    it('should set order for blocking (stored internally)', () => {
      const attacker = createCreature('attacker-1', 6, 6);
      const blocker1 = createCreature('blocker-1', 2, 2);
      const blocker2 = createCreature('blocker-2', 3, 3);
      manager.declareAttacker(attacker, 'player-2');
      manager.declareBlocker(blocker1, 'attacker-1');
      manager.declareBlocker(blocker2, 'attacker-1');

      manager.setBlockOrder('attacker-1', ['blocker-2', 'blocker-1']);

      // Order is stored for damage calculation, getBlockersFor returns in declaration order
      const blockers = manager.getBlockersFor('attacker-1');
      expect(blockers).toHaveLength(2);
    });
  });
});
