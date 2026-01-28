import { cardDatabase, CardFilter } from '../data/cardDatabase';
import { CardType, Rarity } from '../types/card';
import { ManaColor } from '../types/mana';
import { AnyCard } from '../data/sampleCards';

describe('CardDatabase', () => {
  let db: typeof cardDatabase;

  beforeEach(() => {
    // Create fresh database for each test
    db = new (cardDatabase.constructor as { new (): typeof cardDatabase })();
    (db as any).loadCards(cardDatabase.getAllCards());
  });

  describe('constructor', () => {
    it('should load sample cards on initialization', () => {
      expect(db.getAllCards().length).toBeGreaterThan(0);
    });
  });

  describe('getCard', () => {
    it('should find card by id', () => {
      const card = db.getCard('serra-angel');
      expect(card).toBeDefined();
      expect(card?.name).toBe('Serra Angel');
    });

    it('should return undefined for non-existent id', () => {
      const card = db.getCard('nonexistent-card');
      expect(card).toBeUndefined();
    });
  });

  describe('getAllCards', () => {
    it('should return all cards', () => {
      const cards = db.getAllCards();
      expect(Array.isArray(cards)).toBe(true);
      expect(cards.length).toBeGreaterThan(0);
    });

    it('should return unique cards', () => {
      const cards = db.getAllCards();
      const ids = cards.map((c: AnyCard) => c.id);
      const uniqueIds = new Set(ids);
      expect(ids.length).toBe(uniqueIds.size);
    });
  });

  describe('searchCards', () => {
    it('should find cards by name', () => {
      const results = db.searchCards('Serra');
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].name).toContain('Serra');
    });

    it('should be case insensitive', () => {
      const results = db.searchCards('serra');
      expect(results.length).toBeGreaterThan(0);
    });

    it('should find cards by text content', () => {
      const results = db.searchCards('flying');
      expect(results.length).toBeGreaterThan(0);
    });

    it('should return empty array for no matches', () => {
      const results = db.searchCards('xyznonexistent');
      expect(results).toEqual([]);
    });
  });

  describe('filterCards', () => {
    it('should filter by single type', () => {
      const filter: CardFilter = { types: [CardType.Creature] };
      const results = db.filterCards(filter);

      expect(results.length).toBeGreaterThan(0);
      expect(results.every((c: AnyCard) => c.types.includes(CardType.Creature))).toBe(true);
    });

    it('should filter by multiple types', () => {
      const filter: CardFilter = { types: [CardType.Creature, CardType.Instant] };
      const results = db.filterCards(filter);

      expect(results.length).toBeGreaterThan(0);
      const allValid = results.every((c: AnyCard) =>
        c.types.includes(CardType.Creature) || c.types.includes(CardType.Instant)
      );
      expect(allValid).toBe(true);
    });

    it('should filter by color identity', () => {
      const filter: CardFilter = { colors: [ManaColor.White] };
      const results = db.filterCards(filter);

      expect(results.length).toBeGreaterThan(0);
      const allHaveWhite = results.every((c: AnyCard) => c.colorIdentity.has(ManaColor.White));
      expect(allHaveWhite).toBe(true);
    });

    it('should filter by rarity', () => {
      const filter: CardFilter = { rarity: [Rarity.Rare] };
      const results = db.filterCards(filter);

      expect(results.length).toBeGreaterThan(0);
      expect(results.every((c: AnyCard) => c.rarity === Rarity.Rare)).toBe(true);
    });

    it('should filter by name', () => {
      const filter: CardFilter = { name: 'Dragon' };
      const results = db.filterCards(filter);

      expect(results.length).toBeGreaterThan(0);
      expect(results.every((c: AnyCard) => c.name.toLowerCase().includes('dragon'))).toBe(true);
    });

    it('should filter by CMC minimum', () => {
      const filter: CardFilter = { cmcMin: 4 };
      const results = db.filterCards(filter);

      expect(results.length).toBeGreaterThan(0);
      const allValid = results.every((c: AnyCard) => {
        const cmc = c.manaCost?.convertedManaCost ?? 0;
        return cmc >= 4;
      });
      expect(allValid).toBe(true);
    });

    it('should filter by CMC maximum', () => {
      const filter: CardFilter = { cmcMax: 2 };
      const results = db.filterCards(filter);

      expect(results.length).toBeGreaterThan(0);
      const allValid = results.every((c: AnyCard) => {
        const cmc = c.manaCost?.convertedManaCost ?? 0;
        return cmc <= 2;
      });
      expect(allValid).toBe(true);
    });

    it('should filter by CMC range', () => {
      const filter: CardFilter = { cmcMin: 1, cmcMax: 3 };
      const results = db.filterCards(filter);

      expect(results.length).toBeGreaterThan(0);
      const allValid = results.every((c: AnyCard) => {
        const cmc = c.manaCost?.convertedManaCost ?? 0;
        return cmc >= 1 && cmc <= 3;
      });
      expect(allValid).toBe(true);
    });

    it('should combine multiple filters', () => {
      const filter: CardFilter = {
        types: [CardType.Creature],
        colors: [ManaColor.Red],
        cmcMax: 3,
      };
      const results = db.filterCards(filter);

      expect(results.length).toBeGreaterThan(0);
      const allValid = results.every((c: AnyCard) => {
        const hasType = c.types.includes(CardType.Creature);
        const hasColor = c.colorIdentity.has(ManaColor.Red);
        const cmc = c.manaCost?.convertedManaCost ?? 0;
        return hasType && hasColor && cmc <= 3;
      });
      expect(allValid).toBe(true);
    });
  });

  describe('getByType', () => {
    it('should return all creatures', () => {
      const creatures = db.getByType(CardType.Creature);
      expect(creatures.length).toBeGreaterThan(0);
      expect(creatures.every((c: AnyCard) => c.types.includes(CardType.Creature))).toBe(true);
    });

    it('should return all instants', () => {
      const instants = db.getByType(CardType.Instant);
      expect(instants.length).toBeGreaterThan(0);
      expect(instants.every((c: AnyCard) => c.types.includes(CardType.Instant))).toBe(true);
    });

    it('should return all lands', () => {
      const lands = db.getByType(CardType.Land);
      expect(lands.length).toBeGreaterThan(0);
      expect(lands.every((c: AnyCard) => c.types.includes(CardType.Land))).toBe(true);
    });
  });

  describe('getByColor', () => {
    it('should return cards with specified color identity', () => {
      const whiteCards = db.getByColor([ManaColor.White]);
      expect(whiteCards.length).toBeGreaterThan(0);
      expect(whiteCards.every((c: AnyCard) => c.colorIdentity.has(ManaColor.White))).toBe(true);
    });

    it('should return cards with any of the specified colors', () => {
      const multiColor = db.getByColor([ManaColor.White, ManaColor.Blue]);
      expect(multiColor.length).toBeGreaterThan(0);
      const allValid = multiColor.every((c: AnyCard) =>
        c.colorIdentity.has(ManaColor.White) || c.colorIdentity.has(ManaColor.Blue)
      );
      expect(allValid).toBe(true);
    });
  });

  describe('getByRarity', () => {
    it('should return cards by rarity', () => {
      const rareCards = db.getByRarity(Rarity.Rare);
      expect(rareCards.length).toBeGreaterThan(0);
      expect(rareCards.every((c: AnyCard) => c.rarity === Rarity.Rare)).toBe(true);
    });
  });
});
