import {
  StaticAbility,
  Effect,
  EffectType,
  EffectDuration,
  TargetSpecification,
  KeywordAbility,
} from '../../types/abilities';
import { CardInstance, CardType, isCreature } from '../../types/card';
import { ManaColor } from '../../types/mana';

/**
 * Represents an active static effect on the battlefield
 */
export interface ActiveStaticEffect {
  sourceCardId: string;
  ability: StaticAbility;
  affectedCards: string[];
  layer: StaticEffectLayer;
}

/**
 * MTG layer system for effect ordering
 */
export enum StaticEffectLayer {
  CopyEffects = 1,
  ControlChanging = 2,
  TextChanging = 3,
  TypeChanging = 4,
  ColorChanging = 5,
  AbilityChanging = 6,
  PowerToughnessFromCDA = 7.1,
  PowerToughnessSetting = 7.2,
  PowerToughnessModifying = 7.3,
  PowerToughnessSwitching = 7.4,
}

/**
 * Modifications applied to a card by static effects
 */
export interface CardModifications {
  powerModifier: number;
  toughnessModifier: number;
  setPower?: number;
  setToughness?: number;
  addedAbilities: KeywordAbility[];
  removedAbilities: KeywordAbility[];
  addedTypes: CardType[];
  removedTypes: CardType[];
  addedColors: ManaColor[];
  removedColors: ManaColor[];
}

/**
 * Game state snapshot for static effect calculation
 */
export interface GameStateSnapshot {
  permanents: CardInstance[];
  playerIds: string[];
}

/**
 * Result of applying static effects
 */
export interface ModifiedGameState {
  modifiedCards: Map<string, CardModifications>;
}

// Storage for registered static abilities
const registeredAbilities = new Map<string, StaticAbility[]>();

/**
 * Register a static ability from a permanent
 */
export function registerStaticAbility(cardId: string, ability: StaticAbility): void {
  const existing = registeredAbilities.get(cardId) || [];
  existing.push(ability);
  registeredAbilities.set(cardId, existing);
}

/**
 * Unregister all static abilities from a permanent
 */
export function unregisterStaticAbility(cardId: string): void {
  registeredAbilities.delete(cardId);
}

/**
 * Get all active static effects
 */
export function getActiveStaticEffects(): ActiveStaticEffect[] {
  const effects: ActiveStaticEffect[] = [];

  for (const [cardId, abilities] of registeredAbilities) {
    for (const ability of abilities) {
      effects.push({
        sourceCardId: cardId,
        ability,
        affectedCards: [], // Calculated during application
        layer: determineLayer(ability),
      });
    }
  }

  // Sort by layer for proper ordering
  effects.sort((a, b) => a.layer - b.layer);
  return effects;
}

/**
 * Determine which layer a static effect belongs to
 */
function determineLayer(ability: StaticAbility): StaticEffectLayer {
  if (!ability.effects || ability.effects.length === 0) {
    return StaticEffectLayer.AbilityChanging;
  }

  const effect = ability.effects[0];

  switch (effect.type) {
    case EffectType.Copy:
      return StaticEffectLayer.CopyEffects;
    case EffectType.GainControl:
      return StaticEffectLayer.ControlChanging;
    case EffectType.GrantAbility:
      return StaticEffectLayer.AbilityChanging;
    case EffectType.ModifyPowerToughness:
      return StaticEffectLayer.PowerToughnessModifying;
    default:
      return StaticEffectLayer.AbilityChanging;
  }
}

/**
 * Apply all static effects to get modified game state
 */
export function applyStaticEffects(gameState: GameStateSnapshot): ModifiedGameState {
  const modifiedCards = new Map<string, CardModifications>();

  // Initialize modifications for all permanents
  for (const permanent of gameState.permanents) {
    modifiedCards.set(permanent.instanceId, createEmptyModifications());
  }

  // Get all active effects sorted by layer
  const effects = getActiveStaticEffects();

  // Apply effects in layer order
  for (const activeEffect of effects) {
    applyEffect(activeEffect, gameState, modifiedCards);
  }

  return { modifiedCards };
}

/**
 * Create empty modifications object
 */
function createEmptyModifications(): CardModifications {
  return {
    powerModifier: 0,
    toughnessModifier: 0,
    addedAbilities: [],
    removedAbilities: [],
    addedTypes: [],
    removedTypes: [],
    addedColors: [],
    removedColors: [],
  };
}

/**
 * Apply a single static effect
 */
function applyEffect(
  activeEffect: ActiveStaticEffect,
  gameState: GameStateSnapshot,
  modifiedCards: Map<string, CardModifications>
): void {
  const { ability } = activeEffect;

  // Find affected permanents
  const affected = findAffectedPermanents(ability, gameState);
  activeEffect.affectedCards = affected.map(p => p.instanceId);

  // Apply effects to affected permanents
  for (const permanent of affected) {
    const mods = modifiedCards.get(permanent.instanceId);
    if (!mods) continue;

    for (const effect of ability.effects) {
      applyEffectToCard(effect, mods);
    }
  }
}

/**
 * Find permanents affected by a static ability
 */
function findAffectedPermanents(
  ability: StaticAbility,
  gameState: GameStateSnapshot
): CardInstance[] {
  if (!ability.affectedObjects) {
    return []; // No target specification
  }

  const spec = ability.affectedObjects;
  return gameState.permanents.filter(permanent => 
    matchesTargetSpec(permanent, spec, gameState)
  );
}

/**
 * Check if a permanent matches a target specification
 */
function matchesTargetSpec(
  permanent: CardInstance,
  spec: TargetSpecification,
  _gameState: GameStateSnapshot
): boolean {
  const { restrictions } = spec;

  // Check card types
  if (restrictions.cardTypes && restrictions.cardTypes.length > 0) {
    const hasMatchingType = restrictions.cardTypes.some(type => 
      permanent.card.types.includes(type)
    );
    if (!hasMatchingType) return false;
  }

  // Check colors
  if (restrictions.colors && restrictions.colors.length > 0) {
    const hasMatchingColor = restrictions.colors.some(color =>
      permanent.card.colorIdentity.has(color)
    );
    if (!hasMatchingColor) return false;
  }

  // Check power
  if (restrictions.power && isCreature(permanent.card)) {
    const power = permanent.modifiedPower ?? permanent.card.power;
    if (!matchesComparison(power, restrictions.power)) return false;
  }

  // Check toughness
  if (restrictions.toughness && isCreature(permanent.card)) {
    const toughness = permanent.modifiedToughness ?? permanent.card.toughness;
    if (!matchesComparison(toughness, restrictions.toughness)) return false;
  }

  // Check tapped state
  if (restrictions.isTapped !== undefined) {
    if (permanent.isTapped !== restrictions.isTapped) return false;
  }

  // Check keywords
  if (restrictions.hasKeyword) {
    const hasKeyword = permanent.card.keywords?.includes(restrictions.hasKeyword);
    if (!hasKeyword) return false;
  }

  return true;
}

/**
 * Helper for numeric comparisons
 */
function matchesComparison(
  value: number,
  comparison: { comparison: 'lte' | 'gte' | 'eq'; value: number }
): boolean {
  switch (comparison.comparison) {
    case 'lte': return value <= comparison.value;
    case 'gte': return value >= comparison.value;
    case 'eq': return value === comparison.value;
    default: return true;
  }
}

/**
 * Apply an effect to a card's modifications
 */
function applyEffectToCard(effect: Effect, mods: CardModifications): void {
  switch (effect.type) {
    case EffectType.ModifyPowerToughness:
      if (typeof effect.value === 'string') {
        // Parse "+X/+Y" format
        const match = effect.value.match(/([+-]?\d+)\/([+-]?\d+)/);
        if (match) {
          mods.powerModifier += parseInt(match[1], 10);
          mods.toughnessModifier += parseInt(match[2], 10);
        }
      } else if (typeof effect.value === 'number') {
        // Just power modifier
        mods.powerModifier += effect.value;
      }
      break;

    case EffectType.GrantAbility:
      if (typeof effect.value === 'string' && isKeywordAbility(effect.value)) {
        mods.addedAbilities.push(effect.value as KeywordAbility);
      }
      break;

    default:
      // Other effect types not handled in static context
      break;
  }
}

/**
 * Check if a string is a valid keyword ability
 */
function isKeywordAbility(value: string): boolean {
  return Object.values(KeywordAbility).includes(value as KeywordAbility);
}

/**
 * Get the modified power of a creature
 */
export function getModifiedPower(
  card: CardInstance,
  modifications?: CardModifications
): number {
  if (!isCreature(card.card)) return 0;

  let power = card.modifiedPower ?? card.card.power;

  if (modifications) {
    if (modifications.setPower !== undefined) {
      power = modifications.setPower;
    }
    power += modifications.powerModifier;
  }

  // Add +1/+1 and -1/-1 counters
  for (const counter of card.counters) {
    if (counter.type === '+1/+1') power += counter.amount;
    if (counter.type === '-1/-1') power -= counter.amount;
  }

  return Math.max(0, power);
}

/**
 * Get the modified toughness of a creature
 */
export function getModifiedToughness(
  card: CardInstance,
  modifications?: CardModifications
): number {
  if (!isCreature(card.card)) return 0;

  let toughness = card.modifiedToughness ?? card.card.toughness;

  if (modifications) {
    if (modifications.setToughness !== undefined) {
      toughness = modifications.setToughness;
    }
    toughness += modifications.toughnessModifier;
  }

  // Add +1/+1 and -1/-1 counters
  for (const counter of card.counters) {
    if (counter.type === '+1/+1') toughness += counter.amount;
    if (counter.type === '-1/-1') toughness -= counter.amount;
  }

  return toughness;
}

/**
 * Get all abilities granted to a card by static effects
 */
export function getGrantedAbilities(
  card: CardInstance,
  modifications?: CardModifications
): KeywordAbility[] {
  const granted: KeywordAbility[] = [];

  if (modifications) {
    granted.push(...modifications.addedAbilities);
  }

  return granted;
}

/**
 * Check if a card is affected by a specific static ability
 */
export function isAffectedBy(card: CardInstance, ability: StaticAbility): boolean {
  if (!ability.affectedObjects) return false;

  return matchesTargetSpec(card, ability.affectedObjects, {
    permanents: [card],
    playerIds: [],
  });
}

/**
 * Create a static ability for "other creatures you control get +1/+1"
 */
export function createLordAbility(
  sourceCardId: string,
  controllerId: string,
  creatureType?: string
): StaticAbility {
  const restrictions: any = {
    controller: 'you' as const,
    cardTypes: [CardType.Creature],
  };

  if (creatureType) {
    restrictions.custom = `has subtype ${creatureType}`;
  }

  return {
    id: `${sourceCardId}-lord`,
    sourceCardId,
    text: creatureType
      ? `Other ${creatureType}s you control get +1/+1`
      : 'Other creatures you control get +1/+1',
    type: 'Static' as any,
    effects: [{
      type: EffectType.ModifyPowerToughness,
      value: '+1/+1',
      duration: EffectDuration.WhileOnBattlefield,
    }],
    affectedObjects: {
      type: 'Creature' as any,
      count: 'all',
      restrictions,
    },
  };
}

/**
 * Create a static ability for "creatures you control have flying"
 */
export function createGrantKeywordAbility(
  sourceCardId: string,
  keyword: KeywordAbility
): StaticAbility {
  return {
    id: `${sourceCardId}-grant-${keyword}`,
    sourceCardId,
    text: `Creatures you control have ${keyword}`,
    type: 'Static' as any,
    effects: [{
      type: EffectType.GrantAbility,
      value: keyword,
      duration: EffectDuration.WhileOnBattlefield,
    }],
    affectedObjects: {
      type: 'Creature' as any,
      count: 'all',
      restrictions: {
        controller: 'you' as const,
        cardTypes: [CardType.Creature],
      },
    },
  };
}

/**
 * Keyword abilities that affect combat
 */
export const COMBAT_KEYWORDS: KeywordAbility[] = [
  KeywordAbility.Flying,
  KeywordAbility.Vigilance,
  KeywordAbility.Trample,
  KeywordAbility.Deathtouch,
  KeywordAbility.Lifelink,
  KeywordAbility.FirstStrike,
  KeywordAbility.DoubleStrike,
  KeywordAbility.Menace,
  KeywordAbility.Reach,
  KeywordAbility.Defender,
  KeywordAbility.Haste,
  KeywordAbility.Indestructible,
];

/**
 * Keyword abilities that provide protection/evasion
 */
export const PROTECTION_KEYWORDS: KeywordAbility[] = [
  KeywordAbility.Hexproof,
  KeywordAbility.Shroud,
  KeywordAbility.Indestructible,
  KeywordAbility.Protection,
  KeywordAbility.Ward,
];

/**
 * Check if a card has a specific keyword (including granted keywords)
 */
export function hasKeywordAbility(
  card: CardInstance,
  keyword: KeywordAbility,
  modifications?: CardModifications
): boolean {
  // Check base keywords
  const baseKeywords = card.card.keywords ?? [];
  if (baseKeywords.includes(keyword)) {
    return true;
  }

  // Check granted keywords from static effects
  if (modifications) {
    if (modifications.addedAbilities.includes(keyword)) {
      return true;
    }
    if (modifications.removedAbilities.includes(keyword)) {
      return false;
    }
  }

  return false;
}

/**
 * Get all keywords a card has (including granted keywords)
 */
export function getAllKeywords(
  card: CardInstance,
  modifications?: CardModifications
): KeywordAbility[] {
  const keywords = new Set<KeywordAbility>(card.card.keywords ?? []);

  if (modifications) {
    // Add granted abilities
    for (const keyword of modifications.addedAbilities) {
      keywords.add(keyword);
    }
    // Remove stripped abilities
    for (const keyword of modifications.removedAbilities) {
      keywords.delete(keyword);
    }
  }

  return Array.from(keywords);
}

/**
 * Check if a creature can attack (static ability evaluation)
 */
export function canCreatureAttack(
  card: CardInstance,
  modifications?: CardModifications
): { canAttack: boolean; reason?: string } {
  // Tapped creatures can't attack
  if (card.isTapped) {
    return { canAttack: false, reason: 'Creature is tapped' };
  }

  // Phased out creatures can't attack
  if (card.isPhasedOut) {
    return { canAttack: false, reason: 'Creature is phased out' };
  }

  // Creatures with Defender can't attack
  if (hasKeywordAbility(card, KeywordAbility.Defender, modifications)) {
    return { canAttack: false, reason: 'Creature has Defender' };
  }

  // Check summoning sickness (unless has Haste)
  if (card.summoningSickness) {
    if (!hasKeywordAbility(card, KeywordAbility.Haste, modifications)) {
      return { canAttack: false, reason: 'Creature has summoning sickness' };
    }
  }

  return { canAttack: true };
}

/**
 * Check if attacker should tap when attacking (Vigilance check)
 */
export function shouldTapOnAttack(
  card: CardInstance,
  modifications?: CardModifications
): boolean {
  // Creatures with Vigilance don't tap to attack
  return !hasKeywordAbility(card, KeywordAbility.Vigilance, modifications);
}

/**
 * Check if a creature can block another creature (evasion abilities)
 */
export function canCreatureBlock(
  blocker: CardInstance,
  attacker: CardInstance,
  blockerMods?: CardModifications,
  attackerMods?: CardModifications
): { canBlock: boolean; reason?: string } {
  // Tapped creatures can't block
  if (blocker.isTapped) {
    return { canBlock: false, reason: 'Blocker is tapped' };
  }

  // Flying creatures can only be blocked by Flying or Reach
  if (hasKeywordAbility(attacker, KeywordAbility.Flying, attackerMods)) {
    const blockerHasFlying = hasKeywordAbility(blocker, KeywordAbility.Flying, blockerMods);
    const blockerHasReach = hasKeywordAbility(blocker, KeywordAbility.Reach, blockerMods);
    if (!blockerHasFlying && !blockerHasReach) {
      return { canBlock: false, reason: 'Cannot block Flying without Flying or Reach' };
    }
  }

  // Shadow creatures can only be blocked by Shadow
  if (hasKeywordAbility(attacker, KeywordAbility.Shadow, attackerMods)) {
    if (!hasKeywordAbility(blocker, KeywordAbility.Shadow, blockerMods)) {
      return { canBlock: false, reason: 'Cannot block Shadow without Shadow' };
    }
  }

  // Horsemanship can only be blocked by Horsemanship
  if (hasKeywordAbility(attacker, KeywordAbility.Horsemanship, attackerMods)) {
    if (!hasKeywordAbility(blocker, KeywordAbility.Horsemanship, blockerMods)) {
      return { canBlock: false, reason: 'Cannot block Horsemanship without Horsemanship' };
    }
  }

  return { canBlock: true };
}

/**
 * Check if a permanent can be targeted by an opponent's spell/ability
 */
export function canBeTargetedByOpponent(
  card: CardInstance,
  modifications?: CardModifications
): { canTarget: boolean; reason?: string } {
  // Hexproof prevents targeting by opponents
  if (hasKeywordAbility(card, KeywordAbility.Hexproof, modifications)) {
    return { canTarget: false, reason: 'Has Hexproof' };
  }

  // Shroud prevents all targeting
  if (hasKeywordAbility(card, KeywordAbility.Shroud, modifications)) {
    return { canTarget: false, reason: 'Has Shroud' };
  }

  return { canTarget: true };
}

/**
 * Check if a permanent can be destroyed
 */
export function canBeDestroyed(
  card: CardInstance,
  modifications?: CardModifications
): { canDestroy: boolean; reason?: string } {
  if (hasKeywordAbility(card, KeywordAbility.Indestructible, modifications)) {
    return { canDestroy: false, reason: 'Has Indestructible' };
  }

  return { canDestroy: true };
}

/**
 * Calculate damage modifications from static abilities (Deathtouch, Lifelink, etc.)
 */
export interface DamageModifiers {
  isDeathtouch: boolean;
  isLifelink: boolean;
  isInfect: boolean;
  isWither: boolean;
  isTrample: boolean;
  isFirstStrike: boolean;
  isDoubleStrike: boolean;
}

/**
 * Get damage modifiers for a creature
 */
export function getDamageModifiers(
  card: CardInstance,
  modifications?: CardModifications
): DamageModifiers {
  return {
    isDeathtouch: hasKeywordAbility(card, KeywordAbility.Deathtouch, modifications),
    isLifelink: hasKeywordAbility(card, KeywordAbility.Lifelink, modifications),
    isInfect: hasKeywordAbility(card, KeywordAbility.Infect, modifications),
    isWither: hasKeywordAbility(card, KeywordAbility.Wither, modifications),
    isTrample: hasKeywordAbility(card, KeywordAbility.Trample, modifications),
    isFirstStrike: hasKeywordAbility(card, KeywordAbility.FirstStrike, modifications),
    isDoubleStrike: hasKeywordAbility(card, KeywordAbility.DoubleStrike, modifications),
  };
}

/**
 * Calculate lethal damage amount (1 with Deathtouch, toughness otherwise)
 */
export function getLethalDamageAmount(
  target: CardInstance,
  attacker: CardInstance,
  attackerMods?: CardModifications,
  targetMods?: CardModifications
): number {
  // Deathtouch makes any amount of damage lethal
  if (hasKeywordAbility(attacker, KeywordAbility.Deathtouch, attackerMods)) {
    return 1;
  }

  // Otherwise need toughness worth of damage
  if (!isCreature(target.card)) {
    return 0;
  }

  let toughness = target.modifiedToughness ?? target.card.toughness;

  // Apply modifications
  if (targetMods) {
    if (targetMods.setToughness !== undefined) {
      toughness = targetMods.setToughness;
    }
    toughness += targetMods.toughnessModifier;
  }

  // Account for existing damage
  toughness -= target.damage;

  return Math.max(0, toughness);
}

/**
 * Evaluate menace requirement (number of blockers needed)
 */
export function getMinimumBlockers(
  attacker: CardInstance,
  modifications?: CardModifications
): number {
  if (hasKeywordAbility(attacker, KeywordAbility.Menace, modifications)) {
    return 2;
  }
  return 1;
}

/**
 * Create a static ability that removes abilities from opponents' creatures
 */
export function createRemoveAbilityEffect(
  sourceCardId: string,
  keyword: KeywordAbility
): StaticAbility {
  return {
    id: `${sourceCardId}-remove-${keyword}`,
    sourceCardId,
    text: `Creatures your opponents control lose ${keyword}`,
    type: 'Static' as any,
    effects: [{
      type: EffectType.GrantAbility,
      value: `-${keyword}`, // Negative indicates removal
      duration: EffectDuration.WhileOnBattlefield,
    }],
    affectedObjects: {
      type: 'Creature' as any,
      count: 'all',
      restrictions: {
        controller: 'opponent' as const,
        cardTypes: [CardType.Creature],
      },
    },
  };
}

/**
 * Create a static ability for "this creature gets +X/+Y for each..."
 */
export function createScalingPowerToughnessAbility(
  sourceCardId: string,
  basePower: number,
  baseToughness: number,
  scalingCondition: string
): StaticAbility {
  return {
    id: `${sourceCardId}-scaling`,
    sourceCardId,
    text: `This creature gets +${basePower}/+${baseToughness} for each ${scalingCondition}`,
    type: 'Static' as any,
    effects: [{
      type: EffectType.ModifyPowerToughness,
      value: `+${basePower}/+${baseToughness}`,
      duration: EffectDuration.WhileOnBattlefield,
    }],
    condition: {
      type: 'if' as const,
      condition: scalingCondition,
    },
  };
}

/**
 * Clear all registered static abilities (for testing/reset)
 */
export function clearRegisteredAbilities(): void {
  registeredAbilities.clear();
}

/**
 * Get count of registered static abilities
 */
export function getRegisteredAbilityCount(): number {
  let count = 0;
  for (const abilities of registeredAbilities.values()) {
    count += abilities.length;
  }
  return count;
}
