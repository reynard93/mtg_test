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
  EnchantmentCard,
  PlaneswalkerCard,
} from '../types/card';
import { ManaColor, ManaCost, ManaSymbol } from '../types/mana';
import { 
  KeywordAbility,
  AbilityType,
  TriggerCondition,
  EffectType,
  EffectDuration,
  TargetType,
  TriggeredAbility,
  StaticAbility,
  ActivatedAbility,
  LoyaltyAbility,
} from '../types/abilities';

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

// ============================================================================
// Cards with Triggered Abilities
// ============================================================================

/**
 * Sample creatures with ETB (enters the battlefield) triggers
 */
export const sampleCreaturesWithTriggers: CreatureCard[] = [
  {
    id: 'mulldrifter',
    name: 'Mulldrifter',
    manaCost: createManaCost([generic(4), colored(ManaColor.Blue)]),
    colorIdentity: new Set([ManaColor.Blue]),
    types: [CardType.Creature],
    supertypes: [],
    subtypes: ['Elemental'],
    text: 'Flying\nWhen Mulldrifter enters the battlefield, draw two cards.\nEvoke {2}{U}',
    flavorText: null,
    rarity: Rarity.Common,
    power: 2,
    toughness: 2,
    keywords: [KeywordAbility.Flying, KeywordAbility.Evoke],
    triggeredAbilities: [{
      id: 'mulldrifter-etb',
      sourceCardId: 'mulldrifter',
      text: 'When Mulldrifter enters the battlefield, draw two cards.',
      type: AbilityType.Triggered,
      trigger: TriggerCondition.EntersBattlefield,
      triggerSource: { self: true },
      effects: [{ type: EffectType.DrawCards, value: 2 }],
    }],
  },
  {
    id: 'ravenous-chupacabra',
    name: 'Ravenous Chupacabra',
    manaCost: createManaCost([generic(2), colored(ManaColor.Black), colored(ManaColor.Black)]),
    colorIdentity: new Set([ManaColor.Black]),
    types: [CardType.Creature],
    supertypes: [],
    subtypes: ['Beast', 'Horror'],
    text: 'When Ravenous Chupacabra enters the battlefield, destroy target creature an opponent controls.',
    flavorText: null,
    rarity: Rarity.Uncommon,
    power: 2,
    toughness: 2,
    keywords: [],
    triggeredAbilities: [{
      id: 'chupacabra-etb',
      sourceCardId: 'ravenous-chupacabra',
      text: 'When Ravenous Chupacabra enters the battlefield, destroy target creature an opponent controls.',
      type: AbilityType.Triggered,
      trigger: TriggerCondition.EntersBattlefield,
      triggerSource: { self: true },
      effects: [{
        type: EffectType.Destroy,
        target: {
          type: TargetType.Creature,
          count: 1,
          restrictions: { controller: 'opponent', cardTypes: [CardType.Creature] },
        },
      }],
    }],
  },
  {
    id: 'solemn-simulacrum',
    name: 'Solemn Simulacrum',
    manaCost: createManaCost([generic(4)]),
    colorIdentity: new Set(),
    types: [CardType.Artifact, CardType.Creature],
    supertypes: [],
    subtypes: ['Golem'],
    text: 'When Solemn Simulacrum enters the battlefield, you may search your library for a basic land card, put that card onto the battlefield tapped, then shuffle.\nWhen Solemn Simulacrum dies, you may draw a card.',
    flavorText: null,
    rarity: Rarity.Rare,
    power: 2,
    toughness: 2,
    keywords: [],
    triggeredAbilities: [
      {
        id: 'solemn-etb',
        sourceCardId: 'solemn-simulacrum',
        text: 'When Solemn Simulacrum enters the battlefield, search for a basic land.',
        type: AbilityType.Triggered,
        trigger: TriggerCondition.EntersBattlefield,
        triggerSource: { self: true },
        effects: [{ type: EffectType.Search, value: 'basic land' }],
        optional: true,
      },
      {
        id: 'solemn-death',
        sourceCardId: 'solemn-simulacrum',
        text: 'When Solemn Simulacrum dies, you may draw a card.',
        type: AbilityType.Triggered,
        trigger: TriggerCondition.Dies,
        triggerSource: { self: true },
        effects: [{ type: EffectType.DrawCards, value: 1 }],
        optional: true,
      },
    ],
  },
  {
    id: 'grave-titan',
    name: 'Grave Titan',
    manaCost: createManaCost([generic(4), colored(ManaColor.Black), colored(ManaColor.Black)]),
    colorIdentity: new Set([ManaColor.Black]),
    types: [CardType.Creature],
    supertypes: [],
    subtypes: ['Giant'],
    text: 'Deathtouch\nWhenever Grave Titan enters the battlefield or attacks, create two 2/2 black Zombie creature tokens.',
    flavorText: null,
    rarity: Rarity.Mythic,
    power: 6,
    toughness: 6,
    keywords: [KeywordAbility.Deathtouch],
    triggeredAbilities: [
      {
        id: 'grave-titan-etb',
        sourceCardId: 'grave-titan',
        text: 'When Grave Titan enters the battlefield, create two 2/2 black Zombie creature tokens.',
        type: AbilityType.Triggered,
        trigger: TriggerCondition.EntersBattlefield,
        triggerSource: { self: true },
        effects: [
          { type: EffectType.CreateToken, value: '2/2 Zombie' },
          { type: EffectType.CreateToken, value: '2/2 Zombie' },
        ],
      },
      {
        id: 'grave-titan-attack',
        sourceCardId: 'grave-titan',
        text: 'Whenever Grave Titan attacks, create two 2/2 black Zombie creature tokens.',
        type: AbilityType.Triggered,
        trigger: TriggerCondition.Attacks,
        triggerSource: { self: true },
        effects: [
          { type: EffectType.CreateToken, value: '2/2 Zombie' },
          { type: EffectType.CreateToken, value: '2/2 Zombie' },
        ],
      },
    ],
  },
  {
    id: 'thragtusk',
    name: 'Thragtusk',
    manaCost: createManaCost([generic(4), colored(ManaColor.Green)]),
    colorIdentity: new Set([ManaColor.Green]),
    types: [CardType.Creature],
    supertypes: [],
    subtypes: ['Beast'],
    text: 'When Thragtusk enters the battlefield, you gain 5 life.\nWhen Thragtusk leaves the battlefield, create a 3/3 green Beast creature token.',
    flavorText: null,
    rarity: Rarity.Rare,
    power: 5,
    toughness: 3,
    keywords: [],
    triggeredAbilities: [
      {
        id: 'thragtusk-etb',
        sourceCardId: 'thragtusk',
        text: 'When Thragtusk enters the battlefield, you gain 5 life.',
        type: AbilityType.Triggered,
        trigger: TriggerCondition.EntersBattlefield,
        triggerSource: { self: true },
        effects: [{ type: EffectType.GainLife, value: 5 }],
      },
      {
        id: 'thragtusk-ltb',
        sourceCardId: 'thragtusk',
        text: 'When Thragtusk leaves the battlefield, create a 3/3 green Beast creature token.',
        type: AbilityType.Triggered,
        trigger: TriggerCondition.LeavesBattlefield,
        triggerSource: { self: true },
        effects: [{ type: EffectType.CreateToken, value: '3/3 Beast' }],
      },
    ],
  },
];

// ============================================================================
// Cards with Static Abilities (Lords and Anthem Effects)
// ============================================================================

export const sampleCreaturesWithStaticAbilities: CreatureCard[] = [
  {
    id: 'lord-of-atlantis',
    name: 'Lord of Atlantis',
    manaCost: createManaCost([colored(ManaColor.Blue), colored(ManaColor.Blue)]),
    colorIdentity: new Set([ManaColor.Blue]),
    types: [CardType.Creature],
    supertypes: [],
    subtypes: ['Merfolk'],
    text: 'Other Merfolk get +1/+1 and have islandwalk.',
    flavorText: null,
    rarity: Rarity.Rare,
    power: 2,
    toughness: 2,
    keywords: [],
    staticAbilities: [{
      id: 'lord-of-atlantis-buff',
      sourceCardId: 'lord-of-atlantis',
      text: 'Other Merfolk get +1/+1 and have islandwalk.',
      type: AbilityType.Static,
      effects: [
        { type: EffectType.ModifyPowerToughness, value: '+1/+1', duration: EffectDuration.WhileOnBattlefield },
        { type: EffectType.GrantAbility, value: KeywordAbility.Landwalk, duration: EffectDuration.WhileOnBattlefield },
      ],
      affectedObjects: {
        type: TargetType.Creature,
        count: 'all',
        restrictions: { controller: 'you', custom: 'has subtype Merfolk' },
      },
    }],
  },
  {
    id: 'elvish-archdruid',
    name: 'Elvish Archdruid',
    manaCost: createManaCost([generic(1), colored(ManaColor.Green), colored(ManaColor.Green)]),
    colorIdentity: new Set([ManaColor.Green]),
    types: [CardType.Creature],
    supertypes: [],
    subtypes: ['Elf', 'Druid'],
    text: 'Other Elf creatures you control get +1/+1.\n{T}: Add {G} for each Elf you control.',
    flavorText: null,
    rarity: Rarity.Rare,
    power: 2,
    toughness: 2,
    keywords: [],
    staticAbilities: [{
      id: 'archdruid-buff',
      sourceCardId: 'elvish-archdruid',
      text: 'Other Elf creatures you control get +1/+1.',
      type: AbilityType.Static,
      effects: [{ type: EffectType.ModifyPowerToughness, value: '+1/+1', duration: EffectDuration.WhileOnBattlefield }],
      affectedObjects: {
        type: TargetType.Creature,
        count: 'all',
        restrictions: { controller: 'you', custom: 'has subtype Elf' },
      },
    }],
    activatedAbilities: [{
      id: 'archdruid-mana',
      sourceCardId: 'elvish-archdruid',
      text: '{T}: Add {G} for each Elf you control.',
      type: AbilityType.Activated,
      cost: { components: [{ type: 'tap' }] },
      effects: [{ type: EffectType.AddMana, value: ManaColor.Green }],
    }],
  },
  {
    id: 'goblin-chieftain',
    name: 'Goblin Chieftain',
    manaCost: createManaCost([generic(1), colored(ManaColor.Red), colored(ManaColor.Red)]),
    colorIdentity: new Set([ManaColor.Red]),
    types: [CardType.Creature],
    supertypes: [],
    subtypes: ['Goblin'],
    text: 'Haste\nOther Goblin creatures you control get +1/+1 and have haste.',
    flavorText: null,
    rarity: Rarity.Rare,
    power: 2,
    toughness: 2,
    keywords: [KeywordAbility.Haste],
    staticAbilities: [{
      id: 'chieftain-buff',
      sourceCardId: 'goblin-chieftain',
      text: 'Other Goblin creatures you control get +1/+1 and have haste.',
      type: AbilityType.Static,
      effects: [
        { type: EffectType.ModifyPowerToughness, value: '+1/+1', duration: EffectDuration.WhileOnBattlefield },
        { type: EffectType.GrantAbility, value: KeywordAbility.Haste, duration: EffectDuration.WhileOnBattlefield },
      ],
      affectedObjects: {
        type: TargetType.Creature,
        count: 'all',
        restrictions: { controller: 'you', custom: 'has subtype Goblin' },
      },
    }],
  },
];

// ============================================================================
// Cards with Activated Abilities
// ============================================================================

export const sampleCreaturesWithActivated: CreatureCard[] = [
  {
    id: 'steel-overseer',
    name: 'Steel Overseer',
    manaCost: createManaCost([generic(2)]),
    colorIdentity: new Set(),
    types: [CardType.Artifact, CardType.Creature],
    supertypes: [],
    subtypes: ['Construct'],
    text: '{T}: Put a +1/+1 counter on each artifact creature you control.',
    flavorText: null,
    rarity: Rarity.Rare,
    power: 1,
    toughness: 1,
    keywords: [],
    activatedAbilities: [{
      id: 'steel-overseer-tap',
      sourceCardId: 'steel-overseer',
      text: '{T}: Put a +1/+1 counter on each artifact creature you control.',
      type: AbilityType.Activated,
      cost: { components: [{ type: 'tap' }] },
      effects: [{
        type: EffectType.AddCounters,
        value: '+1/+1',
        target: {
          type: TargetType.Creature,
          count: 'all',
          restrictions: { controller: 'you', cardTypes: [CardType.Artifact, CardType.Creature] },
        },
      }],
    }],
  },
  {
    id: 'walking-ballista',
    name: 'Walking Ballista',
    manaCost: createManaCost([{ type: 'x' }, { type: 'x' }]),
    colorIdentity: new Set(),
    types: [CardType.Artifact, CardType.Creature],
    supertypes: [],
    subtypes: ['Construct'],
    text: 'Walking Ballista enters the battlefield with X +1/+1 counters on it.\n{4}: Put a +1/+1 counter on Walking Ballista.\nRemove a +1/+1 counter from Walking Ballista: It deals 1 damage to any target.',
    flavorText: null,
    rarity: Rarity.Rare,
    power: 0,
    toughness: 0,
    keywords: [],
    activatedAbilities: [
      {
        id: 'ballista-add-counter',
        sourceCardId: 'walking-ballista',
        text: '{4}: Put a +1/+1 counter on Walking Ballista.',
        type: AbilityType.Activated,
        cost: { components: [{ type: 'mana', cost: createManaCost([generic(4)]) }] },
        effects: [{ type: EffectType.AddCounters, value: '+1/+1' }],
      },
      {
        id: 'ballista-ping',
        sourceCardId: 'walking-ballista',
        text: 'Remove a +1/+1 counter from Walking Ballista: It deals 1 damage to any target.',
        type: AbilityType.Activated,
        cost: { components: [{ type: 'removeCounter', counterType: '+1/+1', amount: 1 }] },
        effects: [{
          type: EffectType.Damage,
          value: 1,
          target: { type: TargetType.Permanent, count: 1, restrictions: {} },
        }],
        timing: 'instant',
      },
    ],
  },
];

// ============================================================================
// Enchantments with Static/Triggered Abilities
// ============================================================================

export const sampleEnchantments: EnchantmentCard[] = [
  {
    id: 'rhystic-study',
    name: 'Rhystic Study',
    manaCost: createManaCost([generic(2), colored(ManaColor.Blue)]),
    colorIdentity: new Set([ManaColor.Blue]),
    types: [CardType.Enchantment],
    supertypes: [],
    subtypes: [],
    text: 'Whenever an opponent casts a spell, you may draw a card unless that player pays {1}.',
    flavorText: null,
    rarity: Rarity.Rare,
    triggeredAbilities: [{
      id: 'rhystic-trigger',
      sourceCardId: 'rhystic-study',
      text: 'Whenever an opponent casts a spell, you may draw a card unless that player pays {1}.',
      type: AbilityType.Triggered,
      trigger: TriggerCondition.SpellCast,
      triggerSource: { controller: 'opponent' },
      effects: [{ type: EffectType.DrawCards, value: 1 }],
      optional: true,
    }],
  },
  {
    id: 'phyrexian-arena',
    name: 'Phyrexian Arena',
    manaCost: createManaCost([generic(1), colored(ManaColor.Black), colored(ManaColor.Black)]),
    colorIdentity: new Set([ManaColor.Black]),
    types: [CardType.Enchantment],
    supertypes: [],
    subtypes: [],
    text: 'At the beginning of your upkeep, you draw a card and you lose 1 life.',
    flavorText: null,
    rarity: Rarity.Rare,
    triggeredAbilities: [{
      id: 'arena-upkeep',
      sourceCardId: 'phyrexian-arena',
      text: 'At the beginning of your upkeep, you draw a card and you lose 1 life.',
      type: AbilityType.Triggered,
      trigger: TriggerCondition.BeginningOfUpkeep,
      triggerSource: { controller: 'you' },
      effects: [
        { type: EffectType.DrawCards, value: 1 },
        { type: EffectType.LoseLife, value: 1 },
      ],
    }],
  },
  {
    id: 'doubling-season',
    name: 'Doubling Season',
    manaCost: createManaCost([generic(4), colored(ManaColor.Green)]),
    colorIdentity: new Set([ManaColor.Green]),
    types: [CardType.Enchantment],
    supertypes: [],
    subtypes: [],
    text: 'If an effect would create one or more tokens under your control, it creates twice that many of those tokens instead.\nIf an effect would put one or more counters on a permanent you control, it puts twice that many of those counters on that permanent instead.',
    flavorText: null,
    rarity: Rarity.Rare,
    staticAbilities: [{
      id: 'doubling-tokens',
      sourceCardId: 'doubling-season',
      text: 'Token and counter doubling effect',
      type: AbilityType.Static,
      effects: [{ type: EffectType.Custom, value: 'double tokens and counters' }],
    }],
  },
];

// ============================================================================
// Planeswalker with Loyalty Abilities
// ============================================================================

export const samplePlaneswalkers: PlaneswalkerCard[] = [
  {
    id: 'jace-the-mind-sculptor',
    name: 'Jace, the Mind Sculptor',
    manaCost: createManaCost([generic(2), colored(ManaColor.Blue), colored(ManaColor.Blue)]),
    colorIdentity: new Set([ManaColor.Blue]),
    types: [CardType.Planeswalker],
    supertypes: [CardSupertype.Legendary],
    subtypes: ['Jace'],
    text: '+2: Look at the top card of target player\'s library. You may put that card on the bottom of that player\'s library.\n0: Draw three cards, then put two cards from your hand on top of your library in any order.\n-1: Return target creature to its owner\'s hand.\n-12: Exile all cards from target player\'s library, then that player shuffles their hand into their library.',
    flavorText: null,
    rarity: Rarity.Mythic,
    loyalty: 3,
    activatedAbilities: [
      {
        id: 'jace-plus2',
        sourceCardId: 'jace-the-mind-sculptor',
        text: '+2: Look at the top card of target player\'s library.',
        type: AbilityType.Activated,
        cost: { components: [] },
        effects: [{ type: EffectType.Scry, value: 1 }],
      } as unknown as ActivatedAbility,
      {
        id: 'jace-zero',
        sourceCardId: 'jace-the-mind-sculptor',
        text: '0: Draw three cards, then put two cards from your hand on top of your library.',
        type: AbilityType.Activated,
        cost: { components: [] },
        effects: [{ type: EffectType.DrawCards, value: 3 }],
      } as unknown as ActivatedAbility,
      {
        id: 'jace-minus1',
        sourceCardId: 'jace-the-mind-sculptor',
        text: '-1: Return target creature to its owner\'s hand.',
        type: AbilityType.Activated,
        cost: { components: [] },
        effects: [{ type: EffectType.ReturnToHand }],
      } as unknown as ActivatedAbility,
    ],
  },
  {
    id: 'liliana-of-the-veil',
    name: 'Liliana of the Veil',
    manaCost: createManaCost([generic(1), colored(ManaColor.Black), colored(ManaColor.Black)]),
    colorIdentity: new Set([ManaColor.Black]),
    types: [CardType.Planeswalker],
    supertypes: [CardSupertype.Legendary],
    subtypes: ['Liliana'],
    text: '+1: Each player discards a card.\n-2: Target player sacrifices a creature.\n-6: Separate all permanents target player controls into two piles. That player sacrifices all permanents in the pile of their choice.',
    flavorText: null,
    rarity: Rarity.Mythic,
    loyalty: 3,
    activatedAbilities: [
      {
        id: 'liliana-plus1',
        sourceCardId: 'liliana-of-the-veil',
        text: '+1: Each player discards a card.',
        type: AbilityType.Activated,
        cost: { components: [] },
        effects: [{ type: EffectType.DiscardCards, value: 1 }],
      } as unknown as ActivatedAbility,
      {
        id: 'liliana-minus2',
        sourceCardId: 'liliana-of-the-veil',
        text: '-2: Target player sacrifices a creature.',
        type: AbilityType.Activated,
        cost: { components: [] },
        effects: [{ type: EffectType.Sacrifice }],
      } as unknown as ActivatedAbility,
    ],
  },
];

// Combined cards - use type assertion for union
export type AnyCard = CreatureCard | InstantCard | SorceryCard | ArtifactCard | LandCard | EnchantmentCard | PlaneswalkerCard;

export const sampleCards: AnyCard[] = [
  ...sampleCreatures,
  ...sampleInstants,
  ...sampleSorceries,
  ...sampleArtifacts,
  ...sampleLands,
  ...sampleCreaturesWithTriggers,
  ...sampleCreaturesWithStaticAbilities,
  ...sampleCreaturesWithActivated,
  ...sampleEnchantments,
  ...samplePlaneswalkers,
];

export function getCardById(id: string): AnyCard | undefined {
  return sampleCards.find((card) => card.id === id);
}

export function getCreatureCards(): CreatureCard[] {
  return [...sampleCreatures, ...sampleCreaturesWithTriggers, ...sampleCreaturesWithStaticAbilities, ...sampleCreaturesWithActivated];
}

export function getInstantCards(): InstantCard[] {
  return sampleInstants;
}

export function getSorceryCards(): SorceryCard[] {
  return sampleSorceries;
}

export function getLandCards(): LandCard[] {
  return sampleLands;
}

export function getArtifactCards(): ArtifactCard[] {
  return sampleArtifacts;
}

export function getEnchantmentCards(): EnchantmentCard[] {
  return sampleEnchantments;
}

export function getPlaneswalkerCards(): PlaneswalkerCard[] {
  return samplePlaneswalkers;
}

/**
 * Get all creatures with triggered abilities
 */
export function getCreaturesWithTriggers(): CreatureCard[] {
  return sampleCreaturesWithTriggers;
}

/**
 * Get all creatures with static abilities (lords)
 */
export function getCreaturesWithStaticAbilities(): CreatureCard[] {
  return sampleCreaturesWithStaticAbilities;
}

/**
 * Get all creatures with activated abilities
 */
export function getCreaturesWithActivatedAbilities(): CreatureCard[] {
  return sampleCreaturesWithActivated;
}

/**
 * Get cards by type
 */
export function getCardsByType(type: CardType): AnyCard[] {
  return sampleCards.filter((card) => card.types.includes(type));
}

/**
 * Get cards by color
 */
export function getCardsByColor(color: ManaColor): AnyCard[] {
  return sampleCards.filter((card) => card.colorIdentity.has(color));
}

/**
 * Get cards by rarity
 */
export function getCardsByRarity(rarity: Rarity): AnyCard[] {
  return sampleCards.filter((card) => card.rarity === rarity);
}
