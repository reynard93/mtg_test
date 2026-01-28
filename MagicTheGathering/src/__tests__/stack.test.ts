import { GameStack } from '../engine/stack';
import { StackItem, SpellStackItem, AbilityStackItem } from '../types/game';
import { CardInstance, Card, CardType, Rarity } from '../types/card';
import { ManaColor } from '../types/mana';

// Helper to create a mock spell stack item
function createSpellStackItem(id: string, controllerId: string, targets: { targetId: string; targetType: 'player' | 'permanent' }[] = []): SpellStackItem {
  const mockCard: Card = {
    id: 'mock-card',
    name: 'Mock Spell',
    manaCost: { symbols: [], convertedManaCost: 0 },
    colorIdentity: new Set([ManaColor.Blue]),
    types: [CardType.Instant],
    supertypes: [],
    subtypes: [],
    text: 'Mock spell text',
    flavorText: null,
    rarity: Rarity.Common,
  };

  const mockCardInstance: CardInstance = {
    instanceId: `instance-${id}`,
    card: mockCard,
    controllerId,
    ownerId: controllerId,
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

  return {
    type: 'spell',
    id,
    cardInstance: mockCardInstance,
    controllerId,
    targets,
    timestamp: Date.now(),
  };
}

// Helper to create a mock ability stack item
function createAbilityStackItem(id: string, controllerId: string): AbilityStackItem {
  return {
    type: 'ability',
    id,
    abilityInstance: {
      instanceId: `ability-instance-${id}`,
      ability: {
        id: `ability-${id}`,
        sourceCardId: 'source-card',
        text: 'Ability text',
        type: 'Activated' as any,
        cost: { components: [] },
        effects: [],
      },
      sourceInstanceId: 'source-1',
      controllerId,
      targets: [],
      xValue: undefined,
    },
    controllerId,
    targets: [],
    timestamp: Date.now(),
  };
}

describe('GameStack', () => {
  let stack: GameStack;

  beforeEach(() => {
    stack = new GameStack();
  });

  describe('basic operations', () => {
    it('should start empty', () => {
      expect(stack.isEmpty()).toBe(true);
      expect(stack.size()).toBe(0);
    });

    it('should push items to the top (LIFO)', () => {
      const item1 = createSpellStackItem('spell-1', 'player-1');
      const item2 = createSpellStackItem('spell-2', 'player-2');

      stack.push(item1);
      stack.push(item2);

      expect(stack.size()).toBe(2);
      expect(stack.peek()?.id).toBe('spell-2');
    });

    it('should pop items from the top', () => {
      const item1 = createSpellStackItem('spell-1', 'player-1');
      const item2 = createSpellStackItem('spell-2', 'player-2');

      stack.push(item1);
      stack.push(item2);

      const popped = stack.pop();
      expect(popped?.id).toBe('spell-2');
      expect(stack.size()).toBe(1);
      expect(stack.peek()?.id).toBe('spell-1');
    });

    it('should return undefined when popping empty stack', () => {
      expect(stack.pop()).toBeUndefined();
    });

    it('should return undefined when peeking empty stack', () => {
      expect(stack.peek()).toBeUndefined();
    });
  });

  describe('getItems', () => {
    it('should return a copy of items', () => {
      const item1 = createSpellStackItem('spell-1', 'player-1');
      stack.push(item1);

      const items = stack.getItems();
      expect(items).toHaveLength(1);
      expect(items[0].id).toBe('spell-1');

      // Verify it's a copy
      items.push(createSpellStackItem('spell-2', 'player-2'));
      expect(stack.size()).toBe(1);
    });
  });

  describe('clear', () => {
    it('should remove all items', () => {
      stack.push(createSpellStackItem('spell-1', 'player-1'));
      stack.push(createSpellStackItem('spell-2', 'player-2'));

      stack.clear();

      expect(stack.isEmpty()).toBe(true);
      expect(stack.size()).toBe(0);
    });
  });

  describe('findByController', () => {
    it('should find items by controller id', () => {
      stack.push(createSpellStackItem('spell-1', 'player-1'));
      stack.push(createSpellStackItem('spell-2', 'player-2'));
      stack.push(createSpellStackItem('spell-3', 'player-1'));

      const player1Items = stack.findByController('player-1');
      expect(player1Items).toHaveLength(2);
      expect(player1Items.map((i) => i.id).sort()).toEqual(['spell-1', 'spell-3']);
    });

    it('should return empty array for unknown controller', () => {
      stack.push(createSpellStackItem('spell-1', 'player-1'));

      const items = stack.findByController('unknown');
      expect(items).toHaveLength(0);
    });
  });

  describe('findByTarget', () => {
    it('should find items targeting a specific id', () => {
      const item1 = createSpellStackItem('spell-1', 'player-1', [
        { targetId: 'creature-1', targetType: 'permanent' },
      ]);
      const item2 = createSpellStackItem('spell-2', 'player-2', [
        { targetId: 'creature-2', targetType: 'permanent' },
      ]);
      const item3 = createSpellStackItem('spell-3', 'player-1', [
        { targetId: 'creature-1', targetType: 'permanent' },
      ]);

      stack.push(item1);
      stack.push(item2);
      stack.push(item3);

      const targetingCreature1 = stack.findByTarget('creature-1');
      expect(targetingCreature1).toHaveLength(2);
    });

    it('should return empty array when no items target the id', () => {
      const item = createSpellStackItem('spell-1', 'player-1', [
        { targetId: 'creature-1', targetType: 'permanent' },
      ]);
      stack.push(item);

      const items = stack.findByTarget('creature-999');
      expect(items).toHaveLength(0);
    });
  });

  describe('remove', () => {
    it('should remove item by id and return it', () => {
      stack.push(createSpellStackItem('spell-1', 'player-1'));
      stack.push(createSpellStackItem('spell-2', 'player-2'));
      stack.push(createSpellStackItem('spell-3', 'player-1'));

      const removed = stack.remove('spell-2');
      expect(removed?.id).toBe('spell-2');
      expect(stack.size()).toBe(2);
      expect(stack.contains('spell-2')).toBe(false);
    });

    it('should return undefined for non-existent id', () => {
      stack.push(createSpellStackItem('spell-1', 'player-1'));

      const removed = stack.remove('unknown');
      expect(removed).toBeUndefined();
      expect(stack.size()).toBe(1);
    });
  });

  describe('contains', () => {
    it('should return true if item exists', () => {
      stack.push(createSpellStackItem('spell-1', 'player-1'));

      expect(stack.contains('spell-1')).toBe(true);
    });

    it('should return false if item does not exist', () => {
      stack.push(createSpellStackItem('spell-1', 'player-1'));

      expect(stack.contains('unknown')).toBe(false);
    });
  });

  describe('mixed spell and ability items', () => {
    it('should handle both spell and ability items', () => {
      const spell = createSpellStackItem('spell-1', 'player-1');
      const ability = createAbilityStackItem('ability-1', 'player-2');

      stack.push(spell);
      stack.push(ability);

      expect(stack.size()).toBe(2);
      expect(stack.peek()?.type).toBe('ability');

      const popped = stack.pop();
      expect(popped?.type).toBe('ability');
      expect(stack.peek()?.type).toBe('spell');
    });
  });
});
