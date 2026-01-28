import { CardInstance } from './card';
import { AbilityInstance } from './abilities';
import { Player } from './player';

export enum Phase {
  Beginning = 'Beginning',
  PrecombatMain = 'Precombat Main',
  Combat = 'Combat',
  PostcombatMain = 'Postcombat Main',
  Ending = 'Ending',
}

export enum Step {
  Untap = 'Untap',
  Upkeep = 'Upkeep',
  Draw = 'Draw',
  BeginCombat = 'Begin Combat',
  DeclareAttackers = 'Declare Attackers',
  DeclareBlockers = 'Declare Blockers',
  FirstStrikeDamage = 'First Strike Damage',
  CombatDamage = 'Combat Damage',
  EndCombat = 'End Combat',
  EndStep = 'End Step',
  Cleanup = 'Cleanup',
}

export enum Zone {
  Library = 'Library',
  Hand = 'Hand',
  Battlefield = 'Battlefield',
  Graveyard = 'Graveyard',
  Stack = 'Stack',
  Exile = 'Exile',
  Command = 'Command',
  Ante = 'Ante',
  Sideboard = 'Sideboard',
}

export interface ZoneChange {
  cardInstanceId: string;
  fromZone: Zone;
  toZone: Zone;
  fromPlayerId: string;
  toPlayerId: string;
  timestamp: number;
}

export type StackItemType = 'spell' | 'ability';

export interface SpellStackItem {
  type: 'spell';
  id: string;
  cardInstance: CardInstance;
  controllerId: string;
  targets: TargetSelection[];
  xValue?: number;
  additionalCosts?: PaidCost[];
  timestamp: number;
}

export interface AbilityStackItem {
  type: 'ability';
  id: string;
  abilityInstance: AbilityInstance;
  controllerId: string;
  targets: TargetSelection[];
  timestamp: number;
}

export type StackItem = SpellStackItem | AbilityStackItem;

export interface TargetSelection {
  targetId: string;
  targetType: 'player' | 'permanent' | 'card' | 'spell' | 'ability';
}

export interface PaidCost {
  type: string;
  value: number | string;
}

export interface CombatState {
  attackers: AttackerDeclaration[];
  blockers: BlockerDeclaration[];
  damageAssignments: DamageAssignment[];
  bandingGroups: BandingGroup[];
}

export interface AttackerDeclaration {
  attackerId: string;
  defendingPlayerId: string;
  defendingPlaneswalkerInstanceId?: string;
  defendingBattleInstanceId?: string;
}

export interface BlockerDeclaration {
  blockerId: string;
  blockedAttackerIds: string[];
}

export interface DamageAssignment {
  sourceId: string;
  targetId: string;
  amount: number;
  isFirstStrike: boolean;
  isCombatDamage: boolean;
}

export interface BandingGroup {
  attackerIds: string[];
  defenderChoosesDamageOrder: boolean;
}

export enum GameFormat {
  Standard = 'Standard',
  Modern = 'Modern',
  Legacy = 'Legacy',
  Vintage = 'Vintage',
  Commander = 'Commander',
  Brawl = 'Brawl',
  Pioneer = 'Pioneer',
  Pauper = 'Pauper',
  Historic = 'Historic',
  Alchemy = 'Alchemy',
  Explorer = 'Explorer',
  Timeless = 'Timeless',
  Limited = 'Limited',
  Draft = 'Draft',
  Sealed = 'Sealed',
  TwoHeadedGiant = 'Two-Headed Giant',
  Archenemy = 'Archenemy',
  Planechase = 'Planechase',
  Oathbreaker = 'Oathbreaker',
}

export interface GameRules {
  format: GameFormat;
  startingLife: number;
  startingHandSize: number;
  maxHandSize: number;
  deckMinSize: number;
  deckMaxSize: number | null;
  sideboardSize: number;
  allowedCopies: number;
  commanderDamageRule: boolean;
  poisonCountersToLose: number;
  mulliganRule: MulliganRule;
}

export enum MulliganRule {
  Vancouver = 'Vancouver',
  London = 'London',
  Paris = 'Paris',
}

export interface TurnState {
  turnNumber: number;
  activePlayerId: string;
  phase: Phase;
  step: Step;
  priorityPlayerId: string;
  landsPlayedThisTurn: number;
  maxLandsPerTurn: number;
  spellsCastThisTurn: SpellCastRecord[];
  hasMainPhaseOccurred: boolean;
  extraCombatPhases: number;
  extraTurns: ExtraTurn[];
}

export interface SpellCastRecord {
  cardInstanceId: string;
  casterId: string;
  timestamp: number;
}

export interface ExtraTurn {
  playerId: string;
  source: string;
}

export interface ContinuousEffect {
  id: string;
  sourceId: string;
  layer: EffectLayer;
  effect: string;
  affectedObjects: string[];
  duration: EffectDurationState;
  timestamp: number;
}

export enum EffectLayer {
  CopyEffects = 1,
  ControlChanging = 2,
  TextChanging = 3,
  TypeChanging = 4,
  ColorChanging = 5,
  AbilityAddingRemoving = 6,
  PowerToughnessChanging = 7,
}

export interface EffectDurationState {
  type: 'untilEndOfTurn' | 'untilCleanup' | 'whileSourceOnBattlefield' | 'permanent' | 'custom';
  endCondition?: string;
}

export interface ReplacementEffect {
  id: string;
  sourceId: string;
  eventToReplace: string;
  replacementAction: string;
  selfReplacementOnly: boolean;
}

export interface PreventionEffect {
  id: string;
  sourceId: string;
  damageSource?: string;
  damageTarget?: string;
  amount: number | 'all';
  remainingPrevention: number | 'all';
}

export interface Emblem {
  id: string;
  ownerId: string;
  sourceCardName: string;
  abilities: string[];
}

export interface Dungeon {
  id: string;
  name: string;
  currentRoom: string;
  rooms: DungeonRoom[];
}

export interface DungeonRoom {
  id: string;
  name: string;
  effect: string;
  nextRooms: string[];
}

export interface GameState {
  id: string;
  format: GameFormat;
  rules: GameRules;
  players: Player[];
  activePlayerId: string;
  priorityPlayerId: string;
  turn: TurnState;
  stack: StackItem[];
  combat: CombatState | null;
  continuousEffects: ContinuousEffect[];
  replacementEffects: ReplacementEffect[];
  preventionEffects: PreventionEffect[];
  emblems: Emblem[];
  dungeons: Map<string, Dungeon>;
  monarch: string | null;
  initiative: string | null;
  dayNight: 'day' | 'night' | null;
  citysBlessingPlayers: Set<string>;
  stormCount: number;
  gameHistory: GameEvent[];
  isGameOver: boolean;
  winners: string[];
  losers: string[];
  timestamp: number;
}

export enum GameEventType {
  GameStarted = 'GameStarted',
  TurnStarted = 'TurnStarted',
  PhaseChanged = 'PhaseChanged',
  StepChanged = 'StepChanged',
  PriorityPassed = 'PriorityPassed',
  SpellCast = 'SpellCast',
  AbilityActivated = 'AbilityActivated',
  AbilityTriggered = 'AbilityTriggered',
  StackResolved = 'StackResolved',
  CardDrawn = 'CardDrawn',
  CardDiscarded = 'CardDiscarded',
  CardPlayed = 'CardPlayed',
  PermanentEnteredBattlefield = 'PermanentEnteredBattlefield',
  PermanentLeftBattlefield = 'PermanentLeftBattlefield',
  CreatureDied = 'CreatureDied',
  DamageDealt = 'DamageDealt',
  LifeChanged = 'LifeChanged',
  ManaAdded = 'ManaAdded',
  ManaSpent = 'ManaSpent',
  AttackersDeclared = 'AttackersDeclared',
  BlockersDeclared = 'BlockersDeclared',
  CombatDamageAssigned = 'CombatDamageAssigned',
  CounterAdded = 'CounterAdded',
  CounterRemoved = 'CounterRemoved',
  TokenCreated = 'TokenCreated',
  PlayerLost = 'PlayerLost',
  PlayerWon = 'PlayerWon',
  GameEnded = 'GameEnded',
}

export interface GameEvent {
  id: string;
  type: GameEventType;
  timestamp: number;
  playerId?: string;
  cardInstanceId?: string;
  data: Record<string, unknown>;
}

export interface GameAction {
  type: GameActionType;
  playerId: string;
  data: Record<string, unknown>;
  timestamp: number;
}

export enum GameActionType {
  PassPriority = 'PassPriority',
  PlayLand = 'PlayLand',
  CastSpell = 'CastSpell',
  ActivateAbility = 'ActivateAbility',
  DeclareAttackers = 'DeclareAttackers',
  DeclareBlockers = 'DeclareBlockers',
  AssignDamage = 'AssignDamage',
  PayCost = 'PayCost',
  MakeChoice = 'MakeChoice',
  SelectTargets = 'SelectTargets',
  OrderTriggers = 'OrderTriggers',
  Mulligan = 'Mulligan',
  KeepHand = 'KeepHand',
  Concede = 'Concede',
  SpecialAction = 'SpecialAction',
}

export interface PendingChoice {
  id: string;
  playerId: string;
  choiceType: ChoiceType;
  options: ChoiceOption[];
  minSelections: number;
  maxSelections: number;
  prompt: string;
  sourceId?: string;
}

export enum ChoiceType {
  SelectTargets = 'SelectTargets',
  DistributeDamage = 'DistributeDamage',
  DistributeCounters = 'DistributeCounters',
  OrderObjects = 'OrderObjects',
  ChooseMode = 'ChooseMode',
  ChooseColor = 'ChooseColor',
  ChooseType = 'ChooseType',
  ChooseNumber = 'ChooseNumber',
  ChooseYesNo = 'ChooseYesNo',
  ChooseCards = 'ChooseCards',
  ChoosePlayer = 'ChoosePlayer',
  PayOptionalCost = 'PayOptionalCost',
  DivideValue = 'DivideValue',
}

export interface ChoiceOption {
  id: string;
  label: string;
  value: unknown;
  isValid: boolean;
}
