import { ManaPool, ManaColor } from './mana';
import { Card, CardInstance } from './card';
import { Zone } from './game';

export interface Player {
  id: string;
  name: string;
  life: number;
  startingLife: number;
  manaPool: ManaPool;
  hand: CardInstance[];
  library: CardInstance[];
  battlefield: CardInstance[];
  graveyard: CardInstance[];
  exile: CardInstance[];
  commandZone: CardInstance[];
  sideboard: Card[];
  isActive: boolean;
  hasPriority: boolean;
  hasLost: boolean;
  hasWon: boolean;
  hasConceded: boolean;
  poisonCounters: number;
  energyCounters: number;
  experienceCounters: number;
  ticketCounters: number;
  radCounters: number;
  commanderDamageReceived: Map<string, number>;
  landsPlayedThisTurn: number;
  maxLandsPerTurn: number;
  hasPlayedLandThisTurn: boolean;
  spellsCastThisTurn: number;
  lifeLostThisTurn: number;
  lifeGainedThisTurn: number;
  damageDealtThisTurn: number;
  creaturesDealtCombatDamageThisTurn: Set<string>;
  cardsDrawnThisTurn: number;
  mulligansTaken: number;
  passedPriorityInSuccession: boolean;
}

export enum PlayerAction {
  Pass = 'Pass',
  PlayLand = 'PlayLand',
  CastSpell = 'CastSpell',
  ActivateAbility = 'ActivateAbility',
  ActivateManaAbility = 'ActivateManaAbility',
  DeclareAttacker = 'DeclareAttacker',
  DeclareBlocker = 'DeclareBlocker',
  AssignCombatDamage = 'AssignCombatDamage',
  PayCost = 'PayCost',
  MakeChoice = 'MakeChoice',
  SelectTarget = 'SelectTarget',
  OrderTriggers = 'OrderTriggers',
  Mulligan = 'Mulligan',
  KeepHand = 'KeepHand',
  Concede = 'Concede',
  TakeTurn = 'TakeTurn',
  SpecialAction = 'SpecialAction',
  UndoAction = 'UndoAction',
}

export interface PlayerInput {
  playerId: string;
  action: PlayerAction;
  data: PlayerInputData;
  timestamp: number;
}

export interface PlayLandInput {
  action: PlayerAction.PlayLand;
  cardInstanceId: string;
}

export interface CastSpellInput {
  action: PlayerAction.CastSpell;
  cardInstanceId: string;
  targets: string[];
  xValue?: number;
  alternativeCostIndex?: number;
  additionalCosts?: PaidCostInput[];
  modeSelections?: number[];
}

export interface ActivateAbilityInput {
  action: PlayerAction.ActivateAbility;
  sourceInstanceId: string;
  abilityIndex: number;
  targets: string[];
  xValue?: number;
}

export interface DeclareAttackerInput {
  action: PlayerAction.DeclareAttacker;
  attackerInstanceId: string;
  defendingPlayerId: string;
  defendingPlaneswalkerInstanceId?: string;
}

export interface DeclareBlockerInput {
  action: PlayerAction.DeclareBlocker;
  blockerInstanceId: string;
  attackerInstanceIds: string[];
}

export interface AssignDamageInput {
  action: PlayerAction.AssignCombatDamage;
  assignments: DamageAssignmentInput[];
}

export interface DamageAssignmentInput {
  sourceInstanceId: string;
  targetId: string;
  amount: number;
}

export interface PayCostInput {
  action: PlayerAction.PayCost;
  costType: string;
  payment: ManaPayment | LifePayment | SacrificePayment | TapPayment | DiscardPayment | ExilePayment;
}

export interface ManaPayment {
  type: 'mana';
  manaUsed: Partial<ManaPool>;
}

export interface LifePayment {
  type: 'life';
  amount: number;
}

export interface SacrificePayment {
  type: 'sacrifice';
  permanentInstanceIds: string[];
}

export interface TapPayment {
  type: 'tap';
  permanentInstanceIds: string[];
}

export interface DiscardPayment {
  type: 'discard';
  cardInstanceIds: string[];
}

export interface ExilePayment {
  type: 'exile';
  cardInstanceIds: string[];
  fromZone: Zone;
}

export interface PaidCostInput {
  costType: string;
  value: unknown;
}

export interface MakeChoiceInput {
  action: PlayerAction.MakeChoice;
  choiceId: string;
  selectedOptionIds: string[];
}

export interface SelectTargetInput {
  action: PlayerAction.SelectTarget;
  targetIds: string[];
}

export interface OrderTriggersInput {
  action: PlayerAction.OrderTriggers;
  orderedTriggerIds: string[];
}

export interface MulliganInput {
  action: PlayerAction.Mulligan;
}

export interface KeepHandInput {
  action: PlayerAction.KeepHand;
  cardsToBottom?: string[];
}

export interface ConcedeInput {
  action: PlayerAction.Concede;
}

export interface PassInput {
  action: PlayerAction.Pass;
}

export type PlayerInputData =
  | PlayLandInput
  | CastSpellInput
  | ActivateAbilityInput
  | DeclareAttackerInput
  | DeclareBlockerInput
  | AssignDamageInput
  | PayCostInput
  | MakeChoiceInput
  | SelectTargetInput
  | OrderTriggersInput
  | MulliganInput
  | KeepHandInput
  | ConcedeInput
  | PassInput;

export interface PlayerState {
  player: Player;
  availableActions: AvailableAction[];
  pendingChoices: PendingPlayerChoice[];
}

export interface AvailableAction {
  action: PlayerAction;
  legalTargets: LegalTarget[];
  sourceInstanceId?: string;
  abilityIndex?: number;
}

export interface LegalTarget {
  targetId: string;
  targetType: 'player' | 'permanent' | 'card' | 'spell' | 'ability';
  zone?: Zone;
}

export interface PendingPlayerChoice {
  id: string;
  type: PlayerChoiceType;
  prompt: string;
  options: PlayerChoiceOption[];
  minSelections: number;
  maxSelections: number;
  isOptional: boolean;
}

export enum PlayerChoiceType {
  Target = 'Target',
  Mode = 'Mode',
  Color = 'Color',
  Number = 'Number',
  YesNo = 'YesNo',
  Card = 'Card',
  Player = 'Player',
  Order = 'Order',
  Distribute = 'Distribute',
  ManaPayment = 'ManaPayment',
}

export interface PlayerChoiceOption {
  id: string;
  label: string;
  value: unknown;
  isLegal: boolean;
  reason?: string;
}

export interface Deck {
  id: string;
  name: string;
  format: string;
  mainboard: DeckEntry[];
  sideboard: DeckEntry[];
  commander?: Card;
  companion?: Card;
}

export interface DeckEntry {
  card: Card;
  quantity: number;
}

export const createEmptyPlayer = (id: string, name: string, startingLife: number): Player => ({
  id,
  name,
  life: startingLife,
  startingLife,
  manaPool: {
    [ManaColor.White]: 0,
    [ManaColor.Blue]: 0,
    [ManaColor.Black]: 0,
    [ManaColor.Red]: 0,
    [ManaColor.Green]: 0,
    [ManaColor.Colorless]: 0,
  },
  hand: [],
  library: [],
  battlefield: [],
  graveyard: [],
  exile: [],
  commandZone: [],
  sideboard: [],
  isActive: false,
  hasPriority: false,
  hasLost: false,
  hasWon: false,
  hasConceded: false,
  poisonCounters: 0,
  energyCounters: 0,
  experienceCounters: 0,
  ticketCounters: 0,
  radCounters: 0,
  commanderDamageReceived: new Map(),
  landsPlayedThisTurn: 0,
  maxLandsPerTurn: 1,
  hasPlayedLandThisTurn: false,
  spellsCastThisTurn: 0,
  lifeLostThisTurn: 0,
  lifeGainedThisTurn: 0,
  damageDealtThisTurn: 0,
  creaturesDealtCombatDamageThisTurn: new Set(),
  cardsDrawnThisTurn: 0,
  mulligansTaken: 0,
  passedPriorityInSuccession: false,
});
