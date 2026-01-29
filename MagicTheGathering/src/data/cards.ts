import { 
  BaseCard,
  CreatureCard,
  InstantCard,
  SorceryCard,
  LandCard,
  CardType,
  CardSupertype,
  Rarity,
} from '../types/card';
import { KeywordAbility } from '../types/abilities';
import { ManaColor, ManaCost, ManaSymbol } from '../types/mana';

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

// Type for all card types
export type Card = CreatureCard | InstantCard | SorceryCard | LandCard;

// LANDS
const plains: LandCard = {
  id: 'plains',
  name: 'Plains',
  manaCost: null,
  colorIdentity: new Set(),
  types: [CardType.Land],
  supertypes: [CardSupertype.Basic],
  subtypes: ['Plains'],
  text: '{T}: Add {W}.',
  flavorText: 'The sunlit fields of the civilized world.',
  rarity: Rarity.Common,
  producedMana: [ManaColor.White],
};

const island: LandCard = {
  id: 'island',
  name: 'Island',
  manaCost: null,
  colorIdentity: new Set(),
  types: [CardType.Land],
  supertypes: [CardSupertype.Basic],
  subtypes: ['Island'],
  text: '{T}: Add {U}.',
  flavorText: 'Where knowledge flows like the tides.',
  rarity: Rarity.Common,
  producedMana: [ManaColor.Blue],
};

const swamp: LandCard = {
  id: 'swamp',
  name: 'Swamp',
  manaCost: null,
  colorIdentity: new Set(),
  types: [CardType.Land],
  supertypes: [CardSupertype.Basic],
  subtypes: ['Swamp'],
  text: '{T}: Add {B}.',
  flavorText: 'The domain of those who embrace darkness.',
  rarity: Rarity.Common,
  producedMana: [ManaColor.Black],
};

const mountain: LandCard = {
  id: 'mountain',
  name: 'Mountain',
  manaCost: null,
  colorIdentity: new Set(),
  types: [CardType.Land],
  supertypes: [CardSupertype.Basic],
  subtypes: ['Mountain'],
  text: '{T}: Add {R}.',
  flavorText: 'Fire and fury forged in stone.',
  rarity: Rarity.Common,
  producedMana: [ManaColor.Red],
};

const forest: LandCard = {
  id: 'forest',
  name: 'Forest',
  manaCost: null,
  colorIdentity: new Set(),
  types: [CardType.Land],
  supertypes: [CardSupertype.Basic],
  subtypes: ['Forest'],
  text: '{T}: Add {G}.',
  flavorText: 'Life blooms in the wild places.',
  rarity: Rarity.Common,
  producedMana: [ManaColor.Green],
};

// WHITE CREATURES
const serraAngel: CreatureCard = {
  id: 'serra-angel',
  name: 'Serra Angel',
  manaCost: createManaCost([generic(3), colored(ManaColor.White), colored(ManaColor.White)]),
  colorIdentity: new Set([ManaColor.White]),
  types: [CardType.Creature],
  supertypes: [],
  subtypes: ['Angel'],
  text: 'Flying, vigilance',
  flavorText: 'Follow the light, and the darkness will not overtake you.',
  rarity: Rarity.Uncommon,
  power: 4,
  toughness: 4,
  keywords: [KeywordAbility.Flying, KeywordAbility.Vigilance],
};

const silverKnight: CreatureCard = {
  id: 'silver-knight',
  name: 'Silver Knight',
  manaCost: createManaCost([generic(1), colored(ManaColor.White), colored(ManaColor.White)]),
  colorIdentity: new Set([ManaColor.White]),
  types: [CardType.Creature],
  supertypes: [],
  subtypes: ['Knight'],
  text: 'First strike, protection from red',
  flavorText: 'His armor is his faith, and his faith is unwavering.',
  rarity: Rarity.Common,
  power: 2,
  toughness: 2,
  keywords: [KeywordAbility.FirstStrike],
};

const soulWarden: CreatureCard = {
  id: 'soul-warden',
  name: 'Soul Warden',
  manaCost: createManaCost([colored(ManaColor.White)]),
  colorIdentity: new Set([ManaColor.White]),
  types: [CardType.Creature],
  supertypes: [],
  subtypes: ['Human', 'Cleric'],
  text: 'Whenever another creature enters the battlefield, you gain 1 life.',
  flavorText: 'She sees beyond the physical, into the soul of each being.',
  rarity: Rarity.Common,
  power: 1,
  toughness: 1,
  keywords: [],
};

// BLUE CREATURES
const mahamotiDjinn: CreatureCard = {
  id: 'mahamoti-djinn',
  name: 'Mahamoti Djinn',
  manaCost: createManaCost([generic(4), colored(ManaColor.Blue), colored(ManaColor.Blue)]),
  colorIdentity: new Set([ManaColor.Blue]),
  types: [CardType.Creature],
  supertypes: [],
  subtypes: ['Djinn'],
  text: 'Flying',
  flavorText: 'He grants wishes only to those who would never wish for power.',
  rarity: Rarity.Rare,
  power: 5,
  toughness: 6,
  keywords: [KeywordAbility.Flying],
};

const phantomWarrior: CreatureCard = {
  id: 'phantom-warrior',
  name: 'Phantom Warrior',
  manaCost: createManaCost([generic(1), colored(ManaColor.Blue), colored(ManaColor.Blue)]),
  colorIdentity: new Set([ManaColor.Blue]),
  types: [CardType.Creature],
  supertypes: [],
  subtypes: ['Illusion', 'Warrior'],
  text: "Phantom Warrior can't be blocked.",
  flavorText: 'The blade passes through armor and flesh, yet strikes true.',
  rarity: Rarity.Uncommon,
  power: 2,
  toughness: 2,
  keywords: [],
};

// BLACK CREATURES
const sengirVampire: CreatureCard = {
  id: 'sengir-vampire',
  name: 'Sengir Vampire',
  manaCost: createManaCost([generic(3), colored(ManaColor.Black), colored(ManaColor.Black)]),
  colorIdentity: new Set([ManaColor.Black]),
  types: [CardType.Creature],
  supertypes: [],
  subtypes: ['Vampire'],
  text: 'Flying. Whenever a creature dealt damage by Sengir Vampire this turn dies, put a +1/+1 counter on Sengir Vampire.',
  flavorText: 'Empires rise and fall, but the Sengir bloodline remains eternal.',
  rarity: Rarity.Uncommon,
  power: 4,
  toughness: 4,
  keywords: [KeywordAbility.Flying],
};

const drudgeSkeletons: CreatureCard = {
  id: 'drudge-skeletons',
  name: 'Drudge Skeletons',
  manaCost: createManaCost([generic(1), colored(ManaColor.Black)]),
  colorIdentity: new Set([ManaColor.Black]),
  types: [CardType.Creature],
  supertypes: [],
  subtypes: ['Skeleton'],
  text: '{B}: Regenerate Drudge Skeletons.',
  flavorText: 'The dead serve their purpose, then return to dust.',
  rarity: Rarity.Common,
  power: 1,
  toughness: 1,
  keywords: [],
};

// RED CREATURES
const shivanDragon: CreatureCard = {
  id: 'shivan-dragon',
  name: 'Shivan Dragon',
  manaCost: createManaCost([generic(4), colored(ManaColor.Red), colored(ManaColor.Red)]),
  colorIdentity: new Set([ManaColor.Red]),
  types: [CardType.Creature],
  supertypes: [],
  subtypes: ['Dragon'],
  text: 'Flying. {R}: Shivan Dragon gets +1/+0 until end of turn.',
  flavorText: 'The pinnacle of evolution, and the most feared predator in the skies.',
  rarity: Rarity.Rare,
  power: 5,
  toughness: 5,
  keywords: [KeywordAbility.Flying],
};

const goblinRaider: CreatureCard = {
  id: 'goblin-raider',
  name: 'Goblin Raider',
  manaCost: createManaCost([generic(1), colored(ManaColor.Red)]),
  colorIdentity: new Set([ManaColor.Red]),
  types: [CardType.Creature],
  supertypes: [],
  subtypes: ['Goblin', 'Warrior'],
  text: "Goblin Raider can't block.",
  flavorText: 'The only thing goblins like better than fighting is stealing.',
  rarity: Rarity.Common,
  power: 2,
  toughness: 2,
  keywords: [],
};

// GREEN CREATURES
const elvishArchers: CreatureCard = {
  id: 'elvish-archers',
  name: 'Elvish Archers',
  manaCost: createManaCost([generic(1), colored(ManaColor.Green)]),
  colorIdentity: new Set([ManaColor.Green]),
  types: [CardType.Creature],
  supertypes: [],
  subtypes: ['Elf', 'Archer'],
  text: 'First strike, reach',
  flavorText: 'Do not mistake their grace for mercy.',
  rarity: Rarity.Uncommon,
  power: 2,
  toughness: 1,
  keywords: [KeywordAbility.FirstStrike, KeywordAbility.Reach],
};

const llanowarElves: CreatureCard = {
  id: 'llanowar-elves',
  name: 'Llanowar Elves',
  manaCost: createManaCost([colored(ManaColor.Green)]),
  colorIdentity: new Set([ManaColor.Green]),
  types: [CardType.Creature],
  supertypes: [],
  subtypes: ['Elf', 'Druid'],
  text: '{T}: Add {G}.',
  flavorText: 'The Llanowar elves are the heart and soul of the forest.',
  rarity: Rarity.Common,
  power: 1,
  toughness: 1,
  keywords: [],
};

const grizzlyBears: CreatureCard = {
  id: 'grizzly-bears',
  name: 'Grizzly Bears',
  manaCost: createManaCost([generic(1), colored(ManaColor.Green)]),
  colorIdentity: new Set([ManaColor.Green]),
  types: [CardType.Creature],
  supertypes: [],
  subtypes: ['Bear'],
  text: '',
  flavorText: 'The only thing worse than a bear is a hungry bear.',
  rarity: Rarity.Common,
  power: 2,
  toughness: 2,
  keywords: [],
};

// SPELLS
const giantGrowth: InstantCard = {
  id: 'giant-growth',
  name: 'Giant Growth',
  manaCost: createManaCost([colored(ManaColor.Green)]),
  colorIdentity: new Set([ManaColor.Green]),
  types: [CardType.Instant],
  supertypes: [],
  subtypes: [],
  text: 'Target creature gets +3/+3 until end of turn.',
  flavorText: 'The mightiest oak was once a seedling.',
  rarity: Rarity.Common,
};

const lightningBolt: InstantCard = {
  id: 'lightning-bolt',
  name: 'Lightning Bolt',
  manaCost: createManaCost([colored(ManaColor.Red)]),
  colorIdentity: new Set([ManaColor.Red]),
  types: [CardType.Instant],
  supertypes: [],
  subtypes: [],
  text: 'Lightning Bolt deals 3 damage to any target.',
  flavorText: 'The spark of life shines brightest just before it dies.',
  rarity: Rarity.Common,
};

const counterspell: InstantCard = {
  id: 'counterspell',
  name: 'Counterspell',
  manaCost: createManaCost([colored(ManaColor.Blue), colored(ManaColor.Blue)]),
  colorIdentity: new Set([ManaColor.Blue]),
  types: [CardType.Instant],
  supertypes: [],
  subtypes: [],
  text: 'Counter target spell.',
  flavorText: 'The deadliest magic requires the fewest words.',
  rarity: Rarity.Common,
};

const divination: SorceryCard = {
  id: 'divination',
  name: 'Divination',
  manaCost: createManaCost([generic(2), colored(ManaColor.Blue)]),
  colorIdentity: new Set([ManaColor.Blue]),
  types: [CardType.Sorcery],
  supertypes: [],
  subtypes: [],
  text: 'Draw two cards.',
  flavorText: 'The answers you seek are written in the stars.',
  rarity: Rarity.Common,
};

const darkRitual: InstantCard = {
  id: 'dark-ritual',
  name: 'Dark Ritual',
  manaCost: createManaCost([colored(ManaColor.Black)]),
  colorIdentity: new Set([ManaColor.Black]),
  types: [CardType.Instant],
  supertypes: [],
  subtypes: [],
  text: 'Add {B}{B}{B}.',
  flavorText: 'Power comes to those who pay its price.',
  rarity: Rarity.Common,
};

const shock: InstantCard = {
  id: 'shock',
  name: 'Shock',
  manaCost: createManaCost([colored(ManaColor.Red)]),
  colorIdentity: new Set([ManaColor.Red]),
  types: [CardType.Instant],
  supertypes: [],
  subtypes: [],
  text: 'Shock deals 2 damage to any target.',
  flavorText: 'Some lessons are learned in an instant.',
  rarity: Rarity.Common,
};

// Export all cards
export const STARTER_CARDS: Card[] = [
  // Lands (5 types)
  plains, island, swamp, mountain, forest,
  // White creatures
  serraAngel, silverKnight, soulWarden,
  // Blue creatures
  mahamotiDjinn, phantomWarrior,
  // Black creatures
  sengirVampire, drudgeSkeletons,
  // Red creatures
  shivanDragon, goblinRaider,
  // Green creatures
  elvishArchers, llanowarElves, grizzlyBears,
  // Spells
  giantGrowth, lightningBolt, counterspell, divination, darkRitual, shock,
];

// Create a full 40-card starter deck
export function createStarterDeck(): Card[] {
  const deck: Card[] = [];
  
  // Add 4 of each basic land (20 lands total)
  const lands = [plains, island, swamp, mountain, forest];
  lands.forEach(land => {
    for (let i = 0; i < 4; i++) {
      // Create unique IDs for each copy
      const landCopy = { ...land, id: `${land.id}-${i}` };
      deck.push(landCopy);
    }
  });
  
  // Add creatures and spells (20 non-lands)
  const nonLands = STARTER_CARDS.filter(c => !c.types.includes(CardType.Land));
  deck.push(...nonLands);
  
  return deck;
}

// Helper functions
export function getCardsByColor(color: ManaColor): Card[] {
  return STARTER_CARDS.filter(card => card.colorIdentity.has(color));
}

export function getCardsByType(type: CardType): Card[] {
  return STARTER_CARDS.filter(card => card.types.includes(type));
}

export default STARTER_CARDS;
