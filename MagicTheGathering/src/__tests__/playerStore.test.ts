import { usePlayerStore } from '../store/playerStore';
import { createEmptyPlayer, ManaColor, CardInstance, Card, CardType, Rarity, CreatureCard } from '../types';
import { Zone } from '../types/game';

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

describe('PlayerStore', () => {
  beforeEach(() => {
    usePlayerStore.setState({ players: {} });
  });

  describe('addPlayer / removePlayer', () => {
    it('should add player', () => {
      const player = createEmptyPlayer('player-1', 'Test Player', 20);

      usePlayerStore.getState().addPlayer(player);

      const players = usePlayerStore.getState().players;
      expect(players['player-1']).toBeDefined();
      expect(players['player-1'].name).toBe('Test Player');
      expect(players['player-1'].life).toBe(20);
    });

    it('should remove player', () => {
      const player = createEmptyPlayer('player-1', 'Test', 20);
      usePlayerStore.getState().addPlayer(player);

      usePlayerStore.getState().removePlayer('player-1');

      expect(usePlayerStore.getState().players['player-1']).toBeUndefined();
    });
  });

  describe('life management', () => {
    it('should update life with delta', () => {
      const player = createEmptyPlayer('player-1', 'Test', 20);
      usePlayerStore.getState().addPlayer(player);

      usePlayerStore.getState().updateLife('player-1', 3);

      expect(usePlayerStore.getState().players['player-1'].life).toBe(23);
    });

    it('should decrease life with negative delta', () => {
      const player = createEmptyPlayer('player-1', 'Test', 20);
      usePlayerStore.getState().addPlayer(player);

      usePlayerStore.getState().updateLife('player-1', -5);

      expect(usePlayerStore.getState().players['player-1'].life).toBe(15);
    });

    it('should set life to specific value', () => {
      const player = createEmptyPlayer('player-1', 'Test', 20);
      usePlayerStore.getState().addPlayer(player);

      usePlayerStore.getState().setLife('player-1', 10);

      expect(usePlayerStore.getState().players['player-1'].life).toBe(10);
    });
  });

  describe('mana management', () => {
    it('should add colored mana', () => {
      const player = createEmptyPlayer('player-1', 'Test', 20);
      usePlayerStore.getState().addPlayer(player);

      usePlayerStore.getState().addMana('player-1', ManaColor.White, 2);

      const updatedPlayer = usePlayerStore.getState().players['player-1'];
      expect(updatedPlayer.manaPool[ManaColor.White]).toBe(2);
    });

    it('should not add generic mana (should be ignored)', () => {
      const player = createEmptyPlayer('player-1', 'Test', 20);
      usePlayerStore.getState().addPlayer(player);

      usePlayerStore.getState().addMana('player-1', ManaColor.Generic, 3);

      // Generic mana is not stored in the pool
      const updatedPlayer = usePlayerStore.getState().players['player-1'];
      expect(updatedPlayer.manaPool[ManaColor.White]).toBe(0);
    });

    it('should remove mana', () => {
      const player = createEmptyPlayer('player-1', 'Test', 20);
      player.manaPool[ManaColor.Blue] = 5;
      usePlayerStore.getState().addPlayer(player);

      usePlayerStore.getState().removeMana('player-1', ManaColor.Blue, 2);

      expect(usePlayerStore.getState().players['player-1'].manaPool[ManaColor.Blue]).toBe(3);
    });

    it('should not go below 0 when removing mana', () => {
      const player = createEmptyPlayer('player-1', 'Test', 20);
      player.manaPool[ManaColor.Red] = 1;
      usePlayerStore.getState().addPlayer(player);

      usePlayerStore.getState().removeMana('player-1', ManaColor.Red, 5);

      expect(usePlayerStore.getState().players['player-1'].manaPool[ManaColor.Red]).toBe(0);
    });

    it('should empty mana pool', () => {
      const player = createEmptyPlayer('player-1', 'Test', 20);
      player.manaPool[ManaColor.White] = 3;
      player.manaPool[ManaColor.Blue] = 2;
      usePlayerStore.getState().addPlayer(player);

      usePlayerStore.getState().emptyManaPool('player-1');

      const updatedPlayer = usePlayerStore.getState().players['player-1'];
      expect(updatedPlayer.manaPool[ManaColor.White]).toBe(0);
      expect(updatedPlayer.manaPool[ManaColor.Blue]).toBe(0);
    });
  });

  describe('card movement', () => {
    it('should draw card from library', () => {
      const card = createCardInstance('card-1');
      const player = createEmptyPlayer('player-1', 'Test', 20);
      player.library = [card];
      usePlayerStore.getState().addPlayer(player);

      const drawn = usePlayerStore.getState().drawCard('player-1');

      expect(drawn?.instanceId).toBe('card-1');
      expect(usePlayerStore.getState().players['player-1'].library).toHaveLength(0);
      expect(usePlayerStore.getState().players['player-1'].hand).toHaveLength(1);
    });

    it('should return undefined when drawing from empty library', () => {
      const player = createEmptyPlayer('player-1', 'Test', 20);
      usePlayerStore.getState().addPlayer(player);

      const drawn = usePlayerStore.getState().drawCard('player-1');

      expect(drawn).toBeUndefined();
    });

    it('should discard card from hand to graveyard', () => {
      const card = createCardInstance('card-1');
      const player = createEmptyPlayer('player-1', 'Test', 20);
      player.hand = [card];
      usePlayerStore.getState().addPlayer(player);

      usePlayerStore.getState().discardCard('player-1', 'card-1');

      const updatedPlayer = usePlayerStore.getState().players['player-1'];
      expect(updatedPlayer.hand).toHaveLength(0);
      expect(updatedPlayer.graveyard).toHaveLength(1);
      expect(updatedPlayer.graveyard[0].instanceId).toBe('card-1');
    });

    it('should add card to hand', () => {
      const card = createCardInstance('card-1');
      const player = createEmptyPlayer('player-1', 'Test', 20);
      usePlayerStore.getState().addPlayer(player);

      usePlayerStore.getState().addToHand('player-1', card);

      expect(usePlayerStore.getState().players['player-1'].hand).toHaveLength(1);
    });

    it('should move card between zones', () => {
      const card = createCardInstance('card-1');
      const player = createEmptyPlayer('player-1', 'Test', 20);
      player.hand = [card];
      usePlayerStore.getState().addPlayer(player);

      usePlayerStore.getState().moveCard('player-1', 'card-1', Zone.Hand, Zone.Battlefield);

      const updatedPlayer = usePlayerStore.getState().players['player-1'];
      expect(updatedPlayer.hand).toHaveLength(0);
      expect(updatedPlayer.battlefield).toHaveLength(1);
      expect(updatedPlayer.battlefield[0].instanceId).toBe('card-1');
    });

    it('should move card to graveyard', () => {
      const card = createCardInstance('card-1');
      const player = createEmptyPlayer('player-1', 'Test', 20);
      player.battlefield = [card];
      usePlayerStore.getState().addPlayer(player);

      usePlayerStore.getState().moveCard('player-1', 'card-1', Zone.Battlefield, Zone.Graveyard);

      const updatedPlayer = usePlayerStore.getState().players['player-1'];
      expect(updatedPlayer.battlefield).toHaveLength(0);
      expect(updatedPlayer.graveyard).toHaveLength(1);
    });

    it('should move card to exile', () => {
      const card = createCardInstance('card-1');
      const player = createEmptyPlayer('player-1', 'Test', 20);
      player.battlefield = [card];
      usePlayerStore.getState().addPlayer(player);

      usePlayerStore.getState().moveCard('player-1', 'card-1', Zone.Battlefield, Zone.Exile);

      const updatedPlayer = usePlayerStore.getState().players['player-1'];
      expect(updatedPlayer.battlefield).toHaveLength(0);
      expect(updatedPlayer.exile).toHaveLength(1);
    });
  });

  describe('getPlayer', () => {
    it('should return player by id', () => {
      const player = createEmptyPlayer('player-1', 'Test', 20);
      usePlayerStore.getState().addPlayer(player);

      const found = usePlayerStore.getState().getPlayer('player-1');

      expect(found?.id).toBe('player-1');
    });

    it('should return undefined for non-existent player', () => {
      const found = usePlayerStore.getState().getPlayer('player-999');
      expect(found).toBeUndefined();
    });
  });
});
