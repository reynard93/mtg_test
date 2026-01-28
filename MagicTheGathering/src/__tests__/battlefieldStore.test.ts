import { useBattlefieldStore } from '../store/battlefieldStore';
import { CardInstance, Card, CardType, Rarity, CreatureCard } from '../types/card';
import { ManaColor } from '../types/mana';

function createCardInstance(id: string): CardInstance {
  const card: CreatureCard = {
    id: id.replace('instance-', ''),
    name: `Card ${id}`,
    manaCost: { symbols: [], convertedManaCost: 0 },
    colorIdentity: new Set(),
    types: [CardType.Creature],
    supertypes: [],
    subtypes: [],
    text: '',
    flavorText: null,
    rarity: Rarity.Common,
    power: 2,
    toughness: 2,
    keywords: [],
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

describe('BattlefieldStore', () => {
  beforeEach(() => {
    useBattlefieldStore.setState({ permanents: {} });
  });

  describe('initial state', () => {
    it('should start with empty permanents', () => {
      const state = useBattlefieldStore.getState();
      expect(Object.keys(state.permanents)).toHaveLength(0);
    });
  });

  describe('addPermanent', () => {
    it('should add card to battlefield', () => {
      const card = createCardInstance('card-1');

      useBattlefieldStore.getState().addPermanent('player-1', card);

      const permanents = useBattlefieldStore.getState().permanents;
      expect(permanents['player-1']).toHaveLength(1);
      expect(permanents['player-1'][0].instanceId).toBe('card-1');
    });

    it('should reset isTapped to false when adding', () => {
      const card = createCardInstance('card-1');
      card.isTapped = true;

      useBattlefieldStore.getState().addPermanent('player-1', card);

      expect(useBattlefieldStore.getState().permanents['player-1'][0].isTapped).toBe(false);
    });

    it('should add to existing player permanents', () => {
      const card1 = createCardInstance('card-1');
      const card2 = createCardInstance('card-2');

      useBattlefieldStore.getState().addPermanent('player-1', card1);
      useBattlefieldStore.getState().addPermanent('player-1', card2);

      expect(useBattlefieldStore.getState().permanents['player-1']).toHaveLength(2);
    });

    it('should track permanents for multiple players', () => {
      const card1 = createCardInstance('card-1');
      const card2 = createCardInstance('card-2');

      useBattlefieldStore.getState().addPermanent('player-1', card1);
      useBattlefieldStore.getState().addPermanent('player-2', card2);

      expect(useBattlefieldStore.getState().permanents['player-1']).toHaveLength(1);
      expect(useBattlefieldStore.getState().permanents['player-2']).toHaveLength(1);
    });
  });

  describe('removePermanent', () => {
    it('should remove card from battlefield', () => {
      const card = createCardInstance('card-1');
      useBattlefieldStore.getState().addPermanent('player-1', card);

      const removed = useBattlefieldStore.getState().removePermanent('player-1', 'card-1');

      expect(removed?.instanceId).toBe('card-1');
      expect(useBattlefieldStore.getState().permanents['player-1']).toHaveLength(0);
    });

    it('should return undefined for non-existent card', () => {
      const card = createCardInstance('card-1');
      useBattlefieldStore.getState().addPermanent('player-1', card);

      const removed = useBattlefieldStore.getState().removePermanent('player-1', 'card-999');

      expect(removed).toBeUndefined();
      expect(useBattlefieldStore.getState().permanents['player-1']).toHaveLength(1);
    });
  });

  describe('tap/untap', () => {
    it('should tap permanent', () => {
      const card = createCardInstance('card-1');
      useBattlefieldStore.getState().addPermanent('player-1', card);

      useBattlefieldStore.getState().tapPermanent('card-1');

      expect(useBattlefieldStore.getState().permanents['player-1'][0].isTapped).toBe(true);
    });

    it('should untap permanent', () => {
      const card = createCardInstance('card-1');
      card.isTapped = true;
      useBattlefieldStore.getState().addPermanent('player-1', card);

      useBattlefieldStore.getState().untapPermanent('card-1');

      expect(useBattlefieldStore.getState().permanents['player-1'][0].isTapped).toBe(false);
    });

    it('should untap all permanents for player', () => {
      const card1 = createCardInstance('card-1');
      const card2 = createCardInstance('card-2');
      card1.isTapped = true;
      card2.isTapped = true;
      useBattlefieldStore.getState().addPermanent('player-1', card1);
      useBattlefieldStore.getState().addPermanent('player-1', card2);

      useBattlefieldStore.getState().untapAll('player-1');

      const permanents = useBattlefieldStore.getState().permanents['player-1'];
      expect(permanents[0].isTapped).toBe(false);
      expect(permanents[1].isTapped).toBe(false);
    });

    it('should only affect specified player', () => {
      const card1 = createCardInstance('card-1');
      const card2 = createCardInstance('card-2');
      // Explicitly set card1 as tapped
      card1.isTapped = true;
      useBattlefieldStore.getState().addPermanent('player-1', card1);
      useBattlefieldStore.getState().addPermanent('player-2', card2);

      useBattlefieldStore.getState().untapAll('player-1');

      // Player 1's card should be untapped
      expect(useBattlefieldStore.getState().permanents['player-1'][0].isTapped).toBe(false);
      // Player 2's card should remain untapped (it was never tapped)
      expect(useBattlefieldStore.getState().permanents['player-2'][0].isTapped).toBe(false);
    });
  });

  describe('counters', () => {
    it('should add counter to card', () => {
      const card = createCardInstance('card-1');
      useBattlefieldStore.getState().addPermanent('player-1', card);

      useBattlefieldStore.getState().addCounter('card-1', '+1/+1', 1);

      const permanents = useBattlefieldStore.getState().permanents['player-1'];
      expect(permanents[0].counters).toHaveLength(1);
      expect(permanents[0].counters[0].type).toBe('+1/+1');
      expect(permanents[0].counters[0].amount).toBe(1);
    });

    it('should increment existing counter', () => {
      const card = createCardInstance('card-1');
      useBattlefieldStore.getState().addPermanent('player-1', card);
      useBattlefieldStore.getState().addCounter('card-1', '+1/+1', 1);

      useBattlefieldStore.getState().addCounter('card-1', '+1/+1', 1);

      const permanents = useBattlefieldStore.getState().permanents['player-1'];
      expect(permanents[0].counters).toHaveLength(1);
      expect(permanents[0].counters[0].amount).toBe(2);
    });

    it('should remove counter', () => {
      const card = createCardInstance('card-1');
      useBattlefieldStore.getState().addPermanent('player-1', card);
      useBattlefieldStore.getState().addCounter('card-1', '+1/+1', 2);

      useBattlefieldStore.getState().removeCounter('card-1', '+1/+1', 1);

      const permanents = useBattlefieldStore.getState().permanents['player-1'];
      expect(permanents[0].counters[0].amount).toBe(1);
    });

    it('should remove counter completely when amount reaches 0', () => {
      const card = createCardInstance('card-1');
      useBattlefieldStore.getState().addPermanent('player-1', card);
      useBattlefieldStore.getState().addCounter('card-1', '+1/+1', 1);

      useBattlefieldStore.getState().removeCounter('card-1', '+1/+1', 1);

      const permanents = useBattlefieldStore.getState().permanents['player-1'];
      expect(permanents[0].counters).toHaveLength(0);
    });
  });

  describe('attachments (Aura/Equipment)', () => {
    it('should attach card to target', () => {
      const equipment = createCardInstance('equipment-1');
      const creature = createCardInstance('creature-1');
      useBattlefieldStore.getState().addPermanent('player-1', equipment);
      useBattlefieldStore.getState().addPermanent('player-1', creature);

      useBattlefieldStore.getState().attachCard('equipment-1', 'creature-1');

      const permanents = useBattlefieldStore.getState().permanents['player-1'];
      const eq = permanents.find(p => p.instanceId === 'equipment-1');
      const cr = permanents.find(p => p.instanceId === 'creature-1');
      expect(eq?.attachedTo).toBe('creature-1');
      expect(cr?.attachments).toContain('equipment-1');
    });

    it('should detach card', () => {
      const equipment = createCardInstance('equipment-1');
      const creature = createCardInstance('creature-1');
      useBattlefieldStore.getState().addPermanent('player-1', equipment);
      useBattlefieldStore.getState().addPermanent('player-1', creature);
      useBattlefieldStore.getState().attachCard('equipment-1', 'creature-1');

      useBattlefieldStore.getState().detachCard('equipment-1');

      const permanents = useBattlefieldStore.getState().permanents['player-1'];
      const eq = permanents.find(p => p.instanceId === 'equipment-1');
      const cr = permanents.find(p => p.instanceId === 'creature-1');
      expect(eq?.attachedTo).toBeNull();
      expect(cr?.attachments).not.toContain('equipment-1');
    });
  });

  describe('getPermanent', () => {
    it('should find card by id', () => {
      const card = createCardInstance('card-1');
      useBattlefieldStore.getState().addPermanent('player-1', card);

      const found = useBattlefieldStore.getState().getPermanent('card-1');

      expect(found?.instanceId).toBe('card-1');
    });

    it('should return undefined for non-existent card', () => {
      const card = createCardInstance('card-1');
      useBattlefieldStore.getState().addPermanent('player-1', card);

      const found = useBattlefieldStore.getState().getPermanent('card-999');

      expect(found).toBeUndefined();
    });
  });

  describe('getPlayerPermanents', () => {
    it('should return all permanents for player', () => {
      const card1 = createCardInstance('card-1');
      const card2 = createCardInstance('card-2');
      useBattlefieldStore.getState().addPermanent('player-1', card1);
      useBattlefieldStore.getState().addPermanent('player-1', card2);

      const permanents = useBattlefieldStore.getState().getPlayerPermanents('player-1');

      expect(permanents).toHaveLength(2);
    });

    it('should return empty array for player with no permanents', () => {
      const permanents = useBattlefieldStore.getState().getPlayerPermanents('player-999');
      expect(permanents).toEqual([]);
    });
  });
});
