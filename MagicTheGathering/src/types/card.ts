import { ManaCost, ColorIdentity, ManaColor } from './mana';
import { ActivatedAbility, TriggeredAbility, StaticAbility, KeywordAbility } from './abilities';

export enum CardType {
  Creature = 'Creature',
  Instant = 'Instant',
  Sorcery = 'Sorcery',
  Enchantment = 'Enchantment',
  Artifact = 'Artifact',
  Land = 'Land',
  Planeswalker = 'Planeswalker',
  Battle = 'Battle',
  Kindred = 'Kindred',
}

export enum CardSupertype {
  Basic = 'Basic',
  Legendary = 'Legendary',
  Snow = 'Snow',
  World = 'World',
  Ongoing = 'Ongoing',
}

export type CreatureSubtype =
  | 'Human' | 'Elf' | 'Goblin' | 'Merfolk' | 'Zombie' | 'Vampire' | 'Angel' | 'Demon'
  | 'Dragon' | 'Beast' | 'Elemental' | 'Spirit' | 'Soldier' | 'Wizard' | 'Warrior' | 'Knight'
  | 'Cleric' | 'Rogue' | 'Shaman' | 'Druid' | 'Assassin' | 'Berserker' | 'Monk' | 'Ninja'
  | 'Samurai' | 'Pirate' | 'Dinosaur' | 'Cat' | 'Dog' | 'Bird' | 'Snake' | 'Spider'
  | 'Insect' | 'Fish' | 'Kraken' | 'Leviathan' | 'Octopus' | 'Serpent' | 'Whale' | 'Wurm'
  | 'Hydra' | 'Phoenix' | 'Griffin' | 'Sphinx' | 'Unicorn' | 'Pegasus' | 'Faerie' | 'Giant'
  | 'Troll' | 'Ogre' | 'Orc' | 'Minotaur' | 'Centaur' | 'Satyr' | 'Nymph' | 'Dryad'
  | 'Treefolk' | 'Fungus' | 'Ooze' | 'Sliver' | 'Eldrazi' | 'Horror' | 'Nightmare' | 'Specter'
  | 'Shade' | 'Wraith' | 'Skeleton' | 'Mummy' | 'Lich' | 'Imp' | 'Devil' | 'Tiefling'
  | 'Archon' | 'Avatar' | 'Djinn' | 'Efreet' | 'Genie' | 'Golem' | 'Construct' | 'Myr'
  | 'Thopter' | 'Servo' | 'Phyrexian' | 'Praetor' | 'God' | 'Demigod' | 'Elder'
  | string;

export type LandSubtype =
  | 'Plains' | 'Island' | 'Swamp' | 'Mountain' | 'Forest'
  | 'Desert' | 'Gate' | 'Lair' | 'Locus' | 'Mine' | 'Power-Plant' | 'Tower' | 'Urza\'s'
  | string;

export type SpellSubtype =
  | 'Adventure' | 'Arcane' | 'Lesson' | 'Trap'
  | string;

export type EnchantmentSubtype =
  | 'Aura' | 'Cartouche' | 'Class' | 'Curse' | 'Rune' | 'Saga' | 'Shard' | 'Shrine' | 'Background' | 'Role' | 'Room' | 'Case'
  | string;

export type ArtifactSubtype =
  | 'Clue' | 'Contraption' | 'Equipment' | 'Food' | 'Fortification' | 'Gold' | 'Treasure' | 'Vehicle' | 'Blood' | 'Powerstone' | 'Map' | 'Incubator'
  | string;

export type PlaneswalkerSubtype =
  | 'Ajani' | 'Aminatou' | 'Angrath' | 'Arlinn' | 'Ashiok' | 'Basri' | 'Bolas' | 'Calix'
  | 'Chandra' | 'Dack' | 'Daretti' | 'Davriel' | 'Domri' | 'Dovin' | 'Elspeth' | 'Estrid'
  | 'Freyalise' | 'Garruk' | 'Gideon' | 'Huatli' | 'Jace' | 'Jaya' | 'Jeska' | 'Karn'
  | 'Kasmina' | 'Kaya' | 'Kiora' | 'Koth' | 'Liliana' | 'Lukka' | 'Nahiri' | 'Narset'
  | 'Niko' | 'Nissa' | 'Nixilis' | 'Oko' | 'Ral' | 'Rowan' | 'Saheeli' | 'Samut'
  | 'Sarkhan' | 'Serra' | 'Sorin' | 'Szat' | 'Tamiyo' | 'Teferi' | 'Teyo' | 'Tezzeret'
  | 'Tibalt' | 'Tyvar' | 'Ugin' | 'Venser' | 'Vivien' | 'Vraska' | 'Will' | 'Windgrace'
  | 'Wrenn' | 'Xenagos' | 'Yanggu' | 'Yanling' | 'Zariel'
  | string;

export type CardSubtype =
  | CreatureSubtype
  | LandSubtype
  | SpellSubtype
  | EnchantmentSubtype
  | ArtifactSubtype
  | PlaneswalkerSubtype;

export enum Rarity {
  Common = 'Common',
  Uncommon = 'Uncommon',
  Rare = 'Rare',
  Mythic = 'Mythic',
  Special = 'Special',
  Bonus = 'Bonus',
}

export interface CardArt {
  imageUri: string;
  artist: string;
  collectorNumber: string;
  set: string;
}

export interface BaseCard {
  id: string;
  name: string;
  manaCost: ManaCost | null;
  colorIdentity: ColorIdentity;
  types: CardType[];
  supertypes: CardSupertype[];
  subtypes: CardSubtype[];
  text: string;
  flavorText: string | null;
  rarity: Rarity;
  art?: CardArt;
  keywords?: KeywordAbility[];
  activatedAbilities?: ActivatedAbility[];
  triggeredAbilities?: TriggeredAbility[];
  staticAbilities?: StaticAbility[];
}

export interface CreatureCard extends BaseCard {
  power: number;
  toughness: number;
  subtypes: CreatureSubtype[];
}

export interface InstantCard extends BaseCard {
  subtypes: SpellSubtype[];
}

export interface SorceryCard extends BaseCard {
  subtypes: SpellSubtype[];
}

export interface EnchantmentCard extends BaseCard {
  subtypes: EnchantmentSubtype[];
}

export interface ArtifactCard extends BaseCard {
  subtypes: ArtifactSubtype[];
}

export interface LandCard extends BaseCard {
  subtypes: LandSubtype[];
  manaCost: null;
  producedMana?: ManaColor[];
}

export interface PlaneswalkerCard extends BaseCard {
  loyalty: number;
  subtypes: PlaneswalkerSubtype[];
}

export interface ArtifactCreatureCard extends BaseCard {
  power: number;
  toughness: number;
  subtypes: (ArtifactSubtype | CreatureSubtype)[];
}

export interface EnchantmentCreatureCard extends BaseCard {
  power: number;
  toughness: number;
  subtypes: (EnchantmentSubtype | CreatureSubtype)[];
}

export type Card =
  | CreatureCard
  | InstantCard
  | SorceryCard
  | EnchantmentCard
  | ArtifactCard
  | LandCard
  | PlaneswalkerCard
  | ArtifactCreatureCard
  | EnchantmentCreatureCard;

export interface Counter {
  type: CounterType;
  amount: number;
}

export enum CounterType {
  PlusOnePlusOne = '+1/+1',
  MinusOneMinusOne = '-1/-1',
  Loyalty = 'Loyalty',
  Charge = 'Charge',
  Age = 'Age',
  Aim = 'Aim',
  Arrow = 'Arrow',
  Arrowhead = 'Arrowhead',
  Awakening = 'Awakening',
  Blaze = 'Blaze',
  Blood = 'Blood',
  Bounty = 'Bounty',
  Bribery = 'Bribery',
  Brick = 'Brick',
  Cage = 'Cage',
  Carrion = 'Carrion',
  Coin = 'Coin',
  Corpse = 'Corpse',
  Credit = 'Credit',
  Cube = 'Cube',
  Currency = 'Currency',
  Death = 'Death',
  Delay = 'Delay',
  Depletion = 'Depletion',
  Despair = 'Despair',
  Devotion = 'Devotion',
  Divinity = 'Divinity',
  Doom = 'Doom',
  Dream = 'Dream',
  Echo = 'Echo',
  Egg = 'Egg',
  Elixir = 'Elixir',
  Energy = 'Energy',
  Eon = 'Eon',
  Experience = 'Experience',
  Eyeball = 'Eyeball',
  Fade = 'Fade',
  Fate = 'Fate',
  Feather = 'Feather',
  Filibuster = 'Filibuster',
  Flame = 'Flame',
  Flood = 'Flood',
  Fungus = 'Fungus',
  Fuse = 'Fuse',
  Gem = 'Gem',
  Glyph = 'Glyph',
  Gold = 'Gold',
  Growth = 'Growth',
  Hatchling = 'Hatchling',
  Healing = 'Healing',
  Hit = 'Hit',
  Hoofprint = 'Hoofprint',
  Hour = 'Hour',
  Hourglass = 'Hourglass',
  Hunger = 'Hunger',
  Ice = 'Ice',
  Incarnation = 'Incarnation',
  Infection = 'Infection',
  Intervention = 'Intervention',
  Isolation = 'Isolation',
  Javelin = 'Javelin',
  Ki = 'Ki',
  Knowledge = 'Knowledge',
  Level = 'Level',
  Lore = 'Lore',
  Luck = 'Luck',
  Magnet = 'Magnet',
  Manifestation = 'Manifestation',
  Mannequin = 'Mannequin',
  Matrix = 'Matrix',
  Mine = 'Mine',
  Mining = 'Mining',
  Mire = 'Mire',
  Music = 'Music',
  Muster = 'Muster',
  Net = 'Net',
  Omen = 'Omen',
  Ore = 'Ore',
  Page = 'Page',
  Pain = 'Pain',
  Paralyzation = 'Paralyzation',
  Petal = 'Petal',
  Petrification = 'Petrification',
  Phylactery = 'Phylactery',
  Pin = 'Pin',
  Plague = 'Plague',
  Poison = 'Poison',
  Polyp = 'Polyp',
  Pressure = 'Pressure',
  Pupa = 'Pupa',
  Quest = 'Quest',
  Rust = 'Rust',
  Scream = 'Scream',
  Scroll = 'Scroll',
  Shell = 'Shell',
  Shield = 'Shield',
  Shred = 'Shred',
  Sleep = 'Sleep',
  Slime = 'Slime',
  Soot = 'Soot',
  Soul = 'Soul',
  Spark = 'Spark',
  Spore = 'Spore',
  Storage = 'Storage',
  Strife = 'Strife',
  Study = 'Study',
  Theft = 'Theft',
  Tide = 'Tide',
  Time = 'Time',
  Tower = 'Tower',
  Training = 'Training',
  Trap = 'Trap',
  Treasure = 'Treasure',
  Velocity = 'Velocity',
  Verse = 'Verse',
  Vitality = 'Vitality',
  Void = 'Void',
  Wage = 'Wage',
  Winch = 'Winch',
  Wind = 'Wind',
  Wish = 'Wish',
}

export interface CardInstance {
  instanceId: string;
  card: Card;
  controllerId: string;
  ownerId: string;
  isTapped: boolean;
  isFlipped: boolean;
  isFaceDown: boolean;
  isPhasedOut: boolean;
  counters: Counter[];
  attachedTo: string | null;
  attachments: string[];
  damage: number;
  markedDamage: number;
  summoningSickness: boolean;
  isToken: boolean;
  isCommander: boolean;
  modifiedPower: number | null;
  modifiedToughness: number | null;
}

export const isCreature = (card: Card): card is CreatureCard | ArtifactCreatureCard | EnchantmentCreatureCard =>
  card.types.includes(CardType.Creature);

export const isPlaneswalker = (card: Card): card is PlaneswalkerCard =>
  card.types.includes(CardType.Planeswalker);

export const isLand = (card: Card): card is LandCard =>
  card.types.includes(CardType.Land);

export const isInstant = (card: Card): card is InstantCard =>
  card.types.includes(CardType.Instant);

export const isSorcery = (card: Card): card is SorceryCard =>
  card.types.includes(CardType.Sorcery);
