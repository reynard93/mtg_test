import { ManaCost, ManaColor } from './mana';
import { CardInstance, CardType } from './card';

export enum AbilityType {
  Activated = 'Activated',
  Triggered = 'Triggered',
  Static = 'Static',
  Mana = 'Mana',
  Spell = 'Spell',
  Loyalty = 'Loyalty',
}

export enum KeywordAbility {
  Flying = 'Flying',
  Trample = 'Trample',
  Haste = 'Haste',
  Vigilance = 'Vigilance',
  Deathtouch = 'Deathtouch',
  Lifelink = 'Lifelink',
  FirstStrike = 'First Strike',
  DoubleStrike = 'Double Strike',
  Hexproof = 'Hexproof',
  Indestructible = 'Indestructible',
  Menace = 'Menace',
  Reach = 'Reach',
  Flash = 'Flash',
  Defender = 'Defender',
  Shroud = 'Shroud',
  Fear = 'Fear',
  Intimidate = 'Intimidate',
  Prowess = 'Prowess',
  Protection = 'Protection',
  Regenerate = 'Regenerate',
  Landwalk = 'Landwalk',
  Banding = 'Banding',
  Rampage = 'Rampage',
  Flanking = 'Flanking',
  Phasing = 'Phasing',
  Buyback = 'Buyback',
  Shadow = 'Shadow',
  Cycling = 'Cycling',
  Echo = 'Echo',
  Horsemanship = 'Horsemanship',
  Fading = 'Fading',
  Kicker = 'Kicker',
  Flashback = 'Flashback',
  Madness = 'Madness',
  Morph = 'Morph',
  Amplify = 'Amplify',
  Provoke = 'Provoke',
  Storm = 'Storm',
  Affinity = 'Affinity',
  Entwine = 'Entwine',
  Modular = 'Modular',
  Sunburst = 'Sunburst',
  Bushido = 'Bushido',
  Soulshift = 'Soulshift',
  Splice = 'Splice',
  Offering = 'Offering',
  Ninjutsu = 'Ninjutsu',
  Epic = 'Epic',
  Convoke = 'Convoke',
  Dredge = 'Dredge',
  Transmute = 'Transmute',
  Bloodthirst = 'Bloodthirst',
  Haunt = 'Haunt',
  Replicate = 'Replicate',
  Forecast = 'Forecast',
  Graft = 'Graft',
  Recover = 'Recover',
  Ripple = 'Ripple',
  SplitSecond = 'Split Second',
  Suspend = 'Suspend',
  Vanishing = 'Vanishing',
  Absorb = 'Absorb',
  Aura = 'Aura Swap',
  Delve = 'Delve',
  Fortify = 'Fortify',
  Frenzy = 'Frenzy',
  Gravestorm = 'Gravestorm',
  Poisonous = 'Poisonous',
  Transfigure = 'Transfigure',
  Champion = 'Champion',
  Changeling = 'Changeling',
  Evoke = 'Evoke',
  Hideaway = 'Hideaway',
  Prowl = 'Prowl',
  Reinforce = 'Reinforce',
  Conspire = 'Conspire',
  Persist = 'Persist',
  Wither = 'Wither',
  Retrace = 'Retrace',
  Devour = 'Devour',
  Exalted = 'Exalted',
  Unearth = 'Unearth',
  Cascade = 'Cascade',
  Annihilator = 'Annihilator',
  LevelUp = 'Level Up',
  Rebound = 'Rebound',
  Totem = 'Totem Armor',
  Infect = 'Infect',
  BattleCry = 'Battle Cry',
  LivingWeapon = 'Living Weapon',
  Undying = 'Undying',
  Miracle = 'Miracle',
  Soulbond = 'Soulbond',
  Overload = 'Overload',
  Scavenge = 'Scavenge',
  Unleash = 'Unleash',
  Cipher = 'Cipher',
  Evolve = 'Evolve',
  Extort = 'Extort',
  Fuse = 'Fuse',
  Bestow = 'Bestow',
  Tribute = 'Tribute',
  Dethrone = 'Dethrone',
  HiddenAgenda = 'Hidden Agenda',
  Outlast = 'Outlast',
  Prowess2 = 'Prowess',
  Dash = 'Dash',
  Exploit = 'Exploit',
  Menace2 = 'Menace',
  Renown = 'Renown',
  Awaken = 'Awaken',
  Devoid = 'Devoid',
  Ingest = 'Ingest',
  Myriad = 'Myriad',
  Surge = 'Surge',
  Skulk = 'Skulk',
  Emerge = 'Emerge',
  Escalate = 'Escalate',
  Melee = 'Melee',
  Crew = 'Crew',
  Fabricate = 'Fabricate',
  Partner = 'Partner',
  Undaunted = 'Undaunted',
  Improvise = 'Improvise',
  Aftermath = 'Aftermath',
  Embalm = 'Embalm',
  Eternalize = 'Eternalize',
  Afflict = 'Afflict',
  Ascend = 'Ascend',
  Assist = 'Assist',
  Jump = 'Jump-Start',
  Mentor = 'Mentor',
  Afterlife = 'Afterlife',
  Riot = 'Riot',
  Spectacle = 'Spectacle',
  Escape = 'Escape',
  Companion = 'Companion',
  Mutate = 'Mutate',
  Encore = 'Encore',
  Boast = 'Boast',
  Foretell = 'Foretell',
  Demonstrate = 'Demonstrate',
  Ward = 'Ward',
  Decayed = 'Decayed',
  Disturb = 'Disturb',
  Daybound = 'Daybound',
  Nightbound = 'Nightbound',
  Cleave = 'Cleave',
  Training = 'Training',
  Compleated = 'Compleated',
  Reconfigure = 'Reconfigure',
  Blitz = 'Blitz',
  Casualty = 'Casualty',
  Connive = 'Connive',
  HiddenAgenda2 = 'Hidden Agenda',
  Shield = 'Shield',
  Enlist = 'Enlist',
  ReadAhead = 'Read Ahead',
  Ravenous = 'Ravenous',
  Squad = 'Squad',
  ForMirrodin = 'For Mirrodin!',
  Toxic = 'Toxic',
  Corrupted = 'Corrupted',
  Incubate = 'Incubate',
  Backup = 'Backup',
  Bargain = 'Bargain',
  Celebration = 'Celebration',
  Role = 'Role',
  Craft = 'Craft',
  Discover = 'Discover',
  Descend = 'Descend',
  Fathomless = 'Fathomless Descent',
  Finality = 'Finality',
  Plot = 'Plot',
  Saddle = 'Saddle',
  Spree = 'Spree',
  Offspring = 'Offspring',
  Impending = 'Impending',
  Gift = 'Gift',
  Survival = 'Survival',
  Eerie = 'Eerie',
}

export interface TapCost {
  type: 'tap';
}

export interface UntapCost {
  type: 'untap';
}

export interface ManaCostComponent {
  type: 'mana';
  cost: ManaCost;
}

export interface LifeCost {
  type: 'life';
  amount: number;
}

export interface SacrificeCost {
  type: 'sacrifice';
  target: TargetSpecification;
}

export interface DiscardCost {
  type: 'discard';
  target: TargetSpecification;
}

export interface ExileCost {
  type: 'exile';
  target: TargetSpecification;
}

export interface RemoveCounterCost {
  type: 'removeCounter';
  counterType: string;
  amount: number;
}

export interface PayEnergyCost {
  type: 'energy';
  amount: number;
}

export type CostComponent =
  | TapCost
  | UntapCost
  | ManaCostComponent
  | LifeCost
  | SacrificeCost
  | DiscardCost
  | ExileCost
  | RemoveCounterCost
  | PayEnergyCost;

export interface Cost {
  components: CostComponent[];
}

export enum TargetType {
  Player = 'Player',
  Creature = 'Creature',
  Permanent = 'Permanent',
  Spell = 'Spell',
  Card = 'Card',
  Ability = 'Ability',
}

export interface TargetRestriction {
  controller?: 'you' | 'opponent' | 'any';
  cardTypes?: CardType[];
  colors?: ManaColor[];
  power?: { comparison: 'lte' | 'gte' | 'eq'; value: number };
  toughness?: { comparison: 'lte' | 'gte' | 'eq'; value: number };
  cmc?: { comparison: 'lte' | 'gte' | 'eq'; value: number };
  isAttacking?: boolean;
  isBlocking?: boolean;
  isTapped?: boolean;
  hasKeyword?: KeywordAbility;
  custom?: string;
}

export interface TargetSpecification {
  type: TargetType;
  count: number | 'any' | 'all';
  restrictions: TargetRestriction;
  optional?: boolean;
}

export enum EffectType {
  Damage = 'Damage',
  Destroy = 'Destroy',
  Exile = 'Exile',
  ReturnToHand = 'ReturnToHand',
  ReturnToBattlefield = 'ReturnToBattlefield',
  DrawCards = 'DrawCards',
  DiscardCards = 'DiscardCards',
  GainLife = 'GainLife',
  LoseLife = 'LoseLife',
  AddMana = 'AddMana',
  AddCounters = 'AddCounters',
  RemoveCounters = 'RemoveCounters',
  CreateToken = 'CreateToken',
  Tap = 'Tap',
  Untap = 'Untap',
  GainControl = 'GainControl',
  ModifyPowerToughness = 'ModifyPowerToughness',
  GrantAbility = 'GrantAbility',
  PreventDamage = 'PreventDamage',
  Search = 'Search',
  Shuffle = 'Shuffle',
  Mill = 'Mill',
  Scry = 'Scry',
  Surveil = 'Surveil',
  Fight = 'Fight',
  Transform = 'Transform',
  Copy = 'Copy',
  Counter = 'Counter',
  Sacrifice = 'Sacrifice',
  PutOnTopOfLibrary = 'PutOnTopOfLibrary',
  PutOnBottomOfLibrary = 'PutOnBottomOfLibrary',
  Proliferate = 'Proliferate',
  Populate = 'Populate',
  Investigate = 'Investigate',
  Explore = 'Explore',
  Amass = 'Amass',
  Adapt = 'Adapt',
  Connive = 'Connive',
  Venture = 'Venture',
  Learn = 'Learn',
  Custom = 'Custom',
}

export interface Effect {
  type: EffectType;
  target?: TargetSpecification;
  value?: number | string;
  duration?: EffectDuration;
  condition?: EffectCondition;
}

export enum EffectDuration {
  UntilEndOfTurn = 'UntilEndOfTurn',
  UntilYourNextTurn = 'UntilYourNextTurn',
  UntilEndOfCombat = 'UntilEndOfCombat',
  AsLongAsYouControl = 'AsLongAsYouControl',
  Permanent = 'Permanent',
  WhileOnBattlefield = 'WhileOnBattlefield',
  WhileAttached = 'WhileAttached',
}

export interface EffectCondition {
  type: 'if' | 'unless';
  condition: string;
}

export enum TriggerCondition {
  EntersBattlefield = 'EntersBattlefield',
  LeavesBattlefield = 'LeavesBattlefield',
  Dies = 'Dies',
  AttacksAlone = 'AttacksAlone',
  Attacks = 'Attacks',
  Blocks = 'Blocks',
  BlocksOrBecomesBlocked = 'BlocksOrBecomesBlocked',
  BecomesBlocked = 'BecomesBlocked',
  DealsDamage = 'DealsDamage',
  DealsCombatDamage = 'DealsCombatDamage',
  DealsCombatDamageToPlayer = 'DealsCombatDamageToPlayer',
  TakesDamage = 'TakesDamage',
  BeginningOfUpkeep = 'BeginningOfUpkeep',
  BeginningOfDrawStep = 'BeginningOfDrawStep',
  BeginningOfMainPhase = 'BeginningOfMainPhase',
  BeginningOfCombat = 'BeginningOfCombat',
  BeginningOfEndStep = 'BeginningOfEndStep',
  EndOfTurn = 'EndOfTurn',
  DrawsCard = 'DrawsCard',
  DiscardsCard = 'DiscardsCard',
  CastsSpell = 'CastsSpell',
  SpellCast = 'SpellCast',
  ActivatesAbility = 'ActivatesAbility',
  GainsLife = 'GainsLife',
  LosesLife = 'LosesLife',
  PaysLife = 'PaysLife',
  SacrificesCreature = 'SacrificesCreature',
  SacrificesPermanent = 'SacrificesPermanent',
  CreatureYouControlDies = 'CreatureYouControlDies',
  TokenCreated = 'TokenCreated',
  CounterPlaced = 'CounterPlaced',
  CounterRemoved = 'CounterRemoved',
  BecomesTapped = 'BecomesTapped',
  BecomesUntapped = 'BecomesUntapped',
  BecomesTarget = 'BecomesTarget',
  Transforms = 'Transforms',
  LandPlayed = 'LandPlayed',
  Equipped = 'Equipped',
  Enchanted = 'Enchanted',
  Unattached = 'Unattached',
  Cycled = 'Cycled',
  Kicked = 'Kicked',
  Mutated = 'Mutated',
  Foretold = 'Foretold',
  Custom = 'Custom',
}

export interface TriggerSource {
  self?: boolean;
  controller?: 'you' | 'opponent' | 'any';
  cardTypes?: CardType[];
  subtypes?: string[];
  name?: string;
  custom?: string;
}

export interface BaseAbility {
  id: string;
  sourceCardId: string;
  text: string;
}

export interface ActivatedAbility extends BaseAbility {
  type: AbilityType.Activated;
  cost: Cost;
  effects: Effect[];
  timing?: 'instant' | 'sorcery';
  activationLimit?: {
    perTurn?: number;
    total?: number;
  };
}

export interface ManaAbility extends BaseAbility {
  type: AbilityType.Mana;
  cost: Cost;
  manaProduced: ManaCost;
}

export interface LoyaltyAbility extends BaseAbility {
  type: AbilityType.Loyalty;
  loyaltyCost: number;
  effects: Effect[];
}

export interface TriggeredAbility extends BaseAbility {
  type: AbilityType.Triggered;
  trigger: TriggerCondition;
  triggerSource?: TriggerSource;
  effects: Effect[];
  optional?: boolean;
  intervening?: EffectCondition;
}

export interface StaticAbility extends BaseAbility {
  type: AbilityType.Static;
  effects: Effect[];
  condition?: EffectCondition;
  affectedObjects?: TargetSpecification;
}

export interface SpellAbility extends BaseAbility {
  type: AbilityType.Spell;
  effects: Effect[];
  targets?: TargetSpecification[];
  additionalCosts?: Cost;
  alternativeCosts?: Cost[];
}

export type Ability =
  | ActivatedAbility
  | ManaAbility
  | LoyaltyAbility
  | TriggeredAbility
  | StaticAbility
  | SpellAbility;

export interface AbilityInstance {
  instanceId: string;
  ability: Ability;
  sourceInstanceId: string;
  controllerId: string;
  targets: string[];
  xValue?: number;
}
