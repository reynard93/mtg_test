import { 
  isCreature, 
  isPlaneswalker, 
  isLand, 
  isInstant, 
  isSorcery 
} from '../types/card';
import { 
  CreatureCard, 
  InstantCard, 
  SorceryCard, 
  LandCard, 
  PlaneswalkerCard,
  ArtifactCard,
  EnchantmentCard,
  CardType, 
  Rarity 
} from '../types/card';
import { ManaColor } from '../types/mana';

function createManaCost(cmcs: number) {
  return {
    symbols: [],
    convertedManaCost: cmcs,
  };
}

function createCreature(power: number, toughness: number): CreatureCard {
  return {
    id: 'test-creature',
    name: 'Test Creature',
    manaCost: createManaCost(3),
    colorIdentity: new Set([ManaColor.White]),
    types: [CardType.Creature],
    supertypes: [],
    subtypes: ['Soldier'],
    text: 'Test creature text',
    flavorText: null,
    rarity: Rarity.Common,
    power,
    toughness,
    keywords: [],
  };
}

function createInstant(): InstantCard {
  return {
    id: 'test-instant',
    name: 'Test Instant',
    manaCost: createManaCost(2),
    colorIdentity: new Set([ManaColor.Blue]),
    types: [CardType.Instant],
    supertypes: [],
    subtypes: [],
    text: 'Test instant text',
    flavorText: null,
    rarity: Rarity.Common,
  };
}

function createSorcery(): SorceryCard {
  return {
    id: 'test-sorcery',
    name: 'Test Sorcery',
    manaCost: createManaCost(4),
    colorIdentity: new Set([ManaColor.Red]),
    types: [CardType.Sorcery],
    supertypes: [],
    subtypes: [],
    text: 'Test sorcery text',
    flavorText: null,
    rarity: Rarity.Common,
  };
}

function createLand(): LandCard {
  return {
    id: 'test-land',
    name: 'Test Land',
    manaCost: null,
    colorIdentity: new Set([ManaColor.Green]),
    types: [CardType.Land],
    supertypes: [],
    subtypes: ['Forest'],
    text: 'Test land text',
    flavorText: null,
    rarity: Rarity.Common,
    producedMana: [ManaColor.Green],
  };
}

function createPlaneswalker(): PlaneswalkerCard {
  return {
    id: 'test-pw',
    name: 'Test Walker',
    manaCost: createManaCost(4),
    colorIdentity: new Set([ManaColor.Blue]),
    types: [CardType.Planeswalker],
    supertypes: [],
    subtypes: ['Jace'],
    text: 'Test walker text',
    flavorText: null,
    rarity: Rarity.Rare,
    loyalty: 3,
  };
}

function createArtifact(): ArtifactCard {
  return {
    id: 'test-artifact',
    name: 'Test Artifact',
    manaCost: createManaCost(2),
    colorIdentity: new Set(),
    types: [CardType.Artifact],
    supertypes: [],
    subtypes: ['Equipment'],
    text: 'Test artifact text',
    flavorText: null,
    rarity: Rarity.Common,
  };
}

function createEnchantment(): EnchantmentCard {
  return {
    id: 'test-enchantment',
    name: 'Test Enchantment',
    manaCost: createManaCost(2),
    colorIdentity: new Set([ManaColor.White]),
    types: [CardType.Enchantment],
    supertypes: [],
    subtypes: ['Aura'],
    text: 'Test enchantment text',
    flavorText: null,
    rarity: Rarity.Common,
  };
}

describe('isCreature', () => {
  it('should return true for creature cards', () => {
    const creature = createCreature(2, 2);
    expect(isCreature(creature)).toBe(true);
  });

  it('should return false for instant', () => {
    const instant = createInstant();
    expect(isCreature(instant)).toBe(false);
  });

  it('should return false for sorcery', () => {
    const sorcery = createSorcery();
    expect(isCreature(sorcery)).toBe(false);
  });

  it('should return false for land', () => {
    const land = createLand();
    expect(isCreature(land)).toBe(false);
  });

  it('should return false for planeswalker', () => {
    const pw = createPlaneswalker();
    expect(isCreature(pw)).toBe(false);
  });

  it('should return false for artifact', () => {
    const artifact = createArtifact();
    expect(isCreature(artifact)).toBe(false);
  });

  it('should return false for enchantment', () => {
    const enchantment = createEnchantment();
    expect(isCreature(enchantment)).toBe(false);
  });
});

describe('isPlaneswalker', () => {
  it('should return true for planeswalker cards', () => {
    const pw = createPlaneswalker();
    expect(isPlaneswalker(pw)).toBe(true);
  });

  it('should return false for creature', () => {
    const creature = createCreature(2, 2);
    expect(isPlaneswalker(creature)).toBe(false);
  });

  it('should return false for instant', () => {
    const instant = createInstant();
    expect(isPlaneswalker(instant)).toBe(false);
  });

  it('should return false for land', () => {
    const land = createLand();
    expect(isPlaneswalker(land)).toBe(false);
  });
});

describe('isLand', () => {
  it('should return true for land cards', () => {
    const land = createLand();
    expect(isLand(land)).toBe(true);
  });

  it('should return false for creature', () => {
    const creature = createCreature(2, 2);
    expect(isLand(creature)).toBe(false);
  });

  it('should return false for instant', () => {
    const instant = createInstant();
    expect(isLand(instant)).toBe(false);
  });

  it('should return false for artifact', () => {
    const artifact = createArtifact();
    expect(isLand(artifact)).toBe(false);
  });
});

describe('isInstant', () => {
  it('should return true for instant cards', () => {
    const instant = createInstant();
    expect(isInstant(instant)).toBe(true);
  });

  it('should return false for creature', () => {
    const creature = createCreature(2, 2);
    expect(isInstant(creature)).toBe(false);
  });

  it('should return false for sorcery', () => {
    const sorcery = createSorcery();
    expect(isInstant(sorcery)).toBe(false);
  });

  it('should return false for land', () => {
    const land = createLand();
    expect(isInstant(land)).toBe(false);
  });
});

describe('isSorcery', () => {
  it('should return true for sorcery cards', () => {
    const sorcery = createSorcery();
    expect(isSorcery(sorcery)).toBe(true);
  });

  it('should return false for creature', () => {
    const creature = createCreature(2, 2);
    expect(isSorcery(creature)).toBe(false);
  });

  it('should return false for instant', () => {
    const instant = createInstant();
    expect(isSorcery(instant)).toBe(false);
  });

  it('should return false for land', () => {
    const land = createLand();
    expect(isSorcery(land)).toBe(false);
  });
});

describe('card type guard interactions', () => {
  it('should correctly identify all card types in sample set', () => {
    const cards = [
      createCreature(2, 2),
      createInstant(),
      createSorcery(),
      createLand(),
      createPlaneswalker(),
      createArtifact(),
      createEnchantment(),
    ];

    const creatures = cards.filter(isCreature);
    const instants = cards.filter(isInstant);
    const sorceries = cards.filter(isSorcery);
    const lands = cards.filter(isLand);
    const planeswalkers = cards.filter(isPlaneswalker);

    expect(creatures).toHaveLength(1);
    expect(instants).toHaveLength(1);
    expect(sorceries).toHaveLength(1);
    expect(lands).toHaveLength(1);
    expect(planeswalkers).toHaveLength(1);

    // Each card should only match one type guard (except artifacts/enchantments don't have specific guards)
    const totalMatches = creatures.length + instants.length + sorceries.length + lands.length + planeswalkers.length;
    expect(totalMatches).toBe(5);
  });

  it('should handle creature subtypes correctly', () => {
    const creature = createCreature(3, 3);
    expect(isCreature(creature)).toBe(true);
    expect(creature.subtypes).toContain('Soldier');
  });

  it('should handle land produced mana correctly', () => {
    const land = createLand();
    expect(isLand(land)).toBe(true);
    expect(land.producedMana).toContain(ManaColor.Green);
  });

  it('should handle planeswalker loyalty correctly', () => {
    const pw = createPlaneswalker();
    expect(isPlaneswalker(pw)).toBe(true);
    expect(pw.loyalty).toBe(3);
  });
});
