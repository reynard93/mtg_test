import { 
  BaseCard, 
  CardType, 
  CardSupertype, 
  Rarity,
  CreatureCard,
  InstantCard,
  SorceryCard,
  LandCard,
  ArtifactCard,
} from '../types/card';
import { ManaColor, ManaCost, ManaSymbol } from '../types/mana';
import { KeywordAbility } from '../types/abilities';

// Helper to create mana costs
function createManaCost(symbols: ManaSymbol[]): ManaCost {
  let cmc = 0;
  for (const symbol of symbols) {
    if (symbol.type === 'generic') cmc += symbol.amount;
    else if (symbol.type !== 'x') cmc += 1;
  }
  return { symbols, convertedManaCost: cmc };
}

function colored(color: ManaColor): ManaSymbol {
  return { type: 'colored', color: color as Exclude<ManaColor, ManaColor.Generic> };
}

function generic(amount: number): ManaSymbol {
  return { type: 'generic', amount };
}

export const sampleCreatures: CreatureCard[] = [
  {
    id: 'serra-angel',
    name: 'Serra Angel',
    manaCost: createManaCost([generic(3), colored(ManaColor.White), colored(ManaColor.White)]),
    colorIdentity: new Set([ManaColor.White]),
    types: [CardType.Creature],
    supertypes: [],
    subtypes: ['Angel'],
    text: 'Flying, vigilance',
    flavorText: 'Born with wings of light and a sword of faith.',
    rarity: Rarity.Uncommon,
    power: 4,
    toughness: 4,
    keywords: [KeywordAbility.Flying, KeywordAbility.Vigilance],
  },
  {
    id: 'savannah-lions',
    name: 'Savannah Lions',
    manaCost: createManaCost([colored(ManaColor.White)]),
    colorIdentity: new Set([ManaColor.White]),
    types: [CardType.Creature],
    supertypes: [],
    subtypes: ['Cat'],
    text: '',
    flavorText: 'The great cats of the savannah.',
    rarity: Rarity.Rare,
    power: 2,
    toughness: 1,
    keywords: [],
  },
  {
    id: 'air-elemental',
    name: 'Air Elemental',
    manaCost: createManaCost([generic(3), colored(ManaColor.Blue), colored(ManaColor.Blue)]),
    colorIdentity: new Set([ManaColor.Blue]),
    types: [CardType.Creature],
    supertypes: [],
    subtypes: ['Elemental'],
    text: 'Flying',
    flavorText: null,
    rarity: Rarity.Uncommon,
    power: 4,
    toughness: 4,
    keywords: [KeywordAbility.Flying],
  },
  {
    id: 'vampire-nighthawk',
    name: 'Vampire Nighthawk',
    manaCost: createManaCost([generic(1), colored(ManaColor.Black), colored(ManaColor.Black)]),
    colorIdentity: new Set([ManaColor.Black]),
    types: [CardType.Creature],
    supertypes: [],
    subtypes: ['Vampire', 'Shaman'],
    text: 'Flying, deathtouch, lifelink',
    flavorText: null,
    rarity: Rarity.Uncommon,
    power: 2,
    toughness: 3,
    keywords: [KeywordAbility.Flying, KeywordAbility.Deathtouch, KeywordAbility.Lifelink],
  },
  {
    id: 'goblin-guide',
    name: 'Goblin Guide',
    manaCost: createManaCost([colored(ManaColor.Red)]),
    colorIdentity: new Set([ManaColor.Red]),
    types: [CardType.Creature],
    supertypes: [],
    subtypes: ['Goblin', 'Scout'],
    text: 'Haste',
    flavorText: null,
    rarity: Rarity.Rare,
    power: 2,
    toughness: 2,
    keywords: [KeywordAbility.Haste],
  },
  {
    id: 'shivan-dragon',
    name: 'Shivan Dragon',
    manaCost: createManaCost([generic(4), colored(ManaColor.Red), colored(ManaColor.Red)]),
    colorIdentity: new Set([ManaColor.Red]),
    types: [CardType.Creature],
    supertypes: [],
    subtypes: ['Dragon'],
    text: 'Flying\n{R}: Shivan Dragon gets +1/+0 until end of turn.',
    flavorText: null,
    rarity: Rarity.Rare,
    power: 5,
    toughness: 5,
    keywords: [KeywordAbility.Flying],
  },
  {
    id: 'llanowar-elves',
    name: 'Llanowar Elves',
    manaCost: createManaCost([colored(ManaColor.Green)]),
    colorIdentity: new Set([ManaColor.Green]),
    types: [CardType.Creature],
    supertypes: [],
    subtypes: ['Elf', 'Druid'],
    text: '{T}: Add {G}.',
    flavorText: null,
    rarity: Rarity.Common,
    power: 1,
    toughness: 1,
    keywords: [],
  },
  {
    id: 'birds-of-paradise',
    name: 'Birds of Paradise',
    manaCost: createManaCost([colored(ManaColor.Green)]),
    colorIdentity: new Set([ManaColor.Green]),
    types: [CardType.Creature],
    supertypes: [],
    subtypes: ['Bird'],
    text: 'Flying\n{T}: Add one mana of any color.',
    flavorText: null,
    rarity: Rarity.Rare,
    power: 0,
    toughness: 1,
    keywords: [KeywordAbility.Flying],
  },
];

export const sampleInstants: InstantCard[] = [
  {
    id: 'swords-to-plowshares',
    name: 'Swords to Plowshares',
    manaCost: createManaCost([colored(ManaColor.White)]),
    colorIdentity: new Set([ManaColor.White]),
    types: [CardType.Instant],
    supertypes: [],
    subtypes: [],
    text: 'Exile target creature. Its controller gains life equal to its power.',
    flavorText: null,
    rarity: Rarity.Uncommon,
  },
  {
    id: 'counterspell',
    name: 'Counterspell',
    manaCost: createManaCost([colored(ManaColor.Blue), colored(ManaColor.Blue)]),
    colorIdentity: new Set([ManaColor.Blue]),
    types: [CardType.Instant],
    supertypes: [],
    subtypes: [],
    text: 'Counter target spell.',
    flavorText: null,
    rarity: Rarity.Uncommon,
  },
  {
    id: 'brainstorm',
    name: 'Brainstorm',
    manaCost: createManaCost([colored(ManaColor.Blue)]),
    colorIdentity: new Set([ManaColor.Blue]),
    types: [CardType.Instant],
    supertypes: [],
    subtypes: [],
    text: 'Draw three cards, then put two cards from your hand on top of your library.',
    flavorText: null,
    rarity: Rarity.Common,
  },
  {
    id: 'doom-blade',
    name: 'Doom Blade',
    manaCost: createManaCost([generic(1), colored(ManaColor.Black)]),
    colorIdentity: new Set([ManaColor.Black]),
    types: [CardType.Instant],
    supertypes: [],
    subtypes: [],
    text: 'Destroy target nonblack creature.',
    flavorText: null,
    rarity: Rarity.Uncommon,
  },
  {
    id: 'dark-ritual',
    name: 'Dark Ritual',
    manaCost: createManaCost([colored(ManaColor.Black)]),
    colorIdentity: new Set([ManaColor.Black]),
    types: [CardType.Instant],
    supertypes: [],
    subtypes: [],
    text: 'Add {B}{B}{B}.',
    flavorText: null,
    rarity: Rarity.Common,
  },
  {
    id: 'lightning-bolt',
    name: 'Lightning Bolt',
    manaCost: createManaCost([colored(ManaColor.Red)]),
    colorIdentity: new Set([ManaColor.Red]),
    types: [CardType.Instant],
    supertypes: [],
    subtypes: [],
    text: 'Lightning Bolt deals 3 damage to any target.',
    flavorText: null,
    rarity: Rarity.Common,
  },
  {
    id: 'giant-growth',
    name: 'Giant Growth',
    manaCost: createManaCost([colored(ManaColor.Green)]),
    colorIdentity: new Set([ManaColor.Green]),
    types: [CardType.Instant],
    supertypes: [],
    subtypes: [],
    text: 'Target creature gets +3/+3 until end of turn.',
    flavorText: null,
    rarity: Rarity.Common,
  },
];

export const sampleSorceries: SorceryCard[] = [
  {
    id: 'wrath-of-god',
    name: 'Wrath of God',
    manaCost: createManaCost([generic(2), colored(ManaColor.White), colored(ManaColor.White)]),
    colorIdentity: new Set([ManaColor.White]),
    types: [CardType.Sorcery],
    supertypes: [],
    subtypes: [],
    text: 'Destroy all creatures. They can\'t be regenerated.',
    flavorText: null,
    rarity: Rarity.Rare,
  },
];

export const sampleArtifacts: ArtifactCard[] = [
  {
    id: 'sol-ring',
    name: 'Sol Ring',
    manaCost: createManaCost([generic(1)]),
    colorIdentity: new Set(),
    types: [CardType.Artifact],
    supertypes: [],
    subtypes: [],
    text: '{T}: Add {C}{C}.',
    flavorText: null,
    rarity: Rarity.Uncommon,
  },
  {
    id: 'lightning-greaves',
    name: 'Lightning Greaves',
    manaCost: createManaCost([generic(2)]),
    colorIdentity: new Set(),
    types: [CardType.Artifact],
    supertypes: [],
    subtypes: ['Equipment'],
    text: 'Equipped creature has haste and shroud.\nEquip {0}',
    flavorText: null,
    rarity: Rarity.Uncommon,
  },
];

export const sampleLands: LandCard[] = [
  {
    id: 'plains',
    name: 'Plains',
    manaCost: null,
    colorIdentity: new Set([ManaColor.White]),
    types: [CardType.Land],
    supertypes: [CardSupertype.Basic],
    subtypes: ['Plains'],
    text: '{T}: Add {W}.',
    flavorText: null,
    rarity: Rarity.Common,
    producedMana: [ManaColor.White],
  },
  {
    id: 'island',
    name: 'Island',
    manaCost: null,
    colorIdentity: new Set([ManaColor.Blue]),
    types: [CardType.Land],
    supertypes: [CardSupertype.Basic],
    subtypes: ['Island'],
    text: '{T}: Add {U}.',
    flavorText: null,
    rarity: Rarity.Common,
    producedMana: [ManaColor.Blue],
  },
  {
    id: 'swamp',
    name: 'Swamp',
    manaCost: null,
    colorIdentity: new Set([ManaColor.Black]),
    types: [CardType.Land],
    supertypes: [CardSupertype.Basic],
    subtypes: ['Swamp'],
    text: '{T}: Add {B}.',
    flavorText: null,
    rarity: Rarity.Common,
    producedMana: [ManaColor.Black],
  },
  {
    id: 'mountain',
    name: 'Mountain',
    manaCost: null,
    colorIdentity: new Set([ManaColor.Red]),
    types: [CardType.Land],
    supertypes: [CardSupertype.Basic],
    subtypes: ['Mountain'],
    text: '{T}: Add {R}.',
    flavorText: null,
    rarity: Rarity.Common,
    producedMana: [ManaColor.Red],
  },
  {
    id: 'forest',
    name: 'Forest',
    manaCost: null,
    colorIdentity: new Set([ManaColor.Green]),
    types: [CardType.Land],
    supertypes: [CardSupertype.Basic],
    subtypes: ['Forest'],
    text: '{T}: Add {G}.',
    flavorText: null,
    rarity: Rarity.Common,
    producedMana: [ManaColor.Green],
  },
];

// Combined cards - use type assertion for union
export type AnyCard = CreatureCard | InstantCard | SorceryCard | ArtifactCard | LandCard;

export const sampleCards: AnyCard[] = [
  ...sampleCreatures,
  ...sampleInstants,
  ...sampleSorceries,
  ...sampleArtifacts,
  ...sampleLands,
];

export function getCardById(id: string): AnyCard | undefined {
  return sampleCards.find((card) => card.id === id);
}

export function getCreatureCards(): CreatureCard[] {
  return sampleCreatures;
}

export function getInstantCards(): InstantCard[] {
  return sampleInstants;
}

export function getLandCards(): LandCard[] {
  return sampleLands;
}
