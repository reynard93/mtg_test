import {
  ActivatedAbility,
  Cost,
  CostComponent,
  ManaCostComponent,
  LifeCost,
  SacrificeCost,
  DiscardCost,
  ExileCost,
  RemoveCounterCost,
  PayEnergyCost,
  TapCost,
  UntapCost,
  EffectType,
  TargetSpecification,
} from '../../types/abilities';
import { ManaCost } from '../../types/mana';
import { ManaPool } from '../../mana/manaPool';
import { CardInstance } from '../../types/card';
import { Player } from '../../types/player';
import { Phase, Step, StackItem, AbilityStackItem, TargetSelection } from '../../types/game';
import { autoPayment } from '../../mana/manaPayment';
import { uuidv4 } from '../../utils/uuid';

/**
 * Result of checking if an ability can be activated
 */
export interface ActivationCheck {
  canActivate: boolean;
  reason?: string;
  missingCosts?: CostComponent[];
}

/**
 * Result of validating costs
 */
export interface CostValidation {
  valid: boolean;
  missingComponents: CostComponent[];
}

/**
 * Result of attempting to pay costs
 */
export interface PaymentResult {
  success: boolean;
  error?: string;
}

/**
 * Result of activating an ability
 */
export interface ActivationResult {
  success: boolean;
  stackItemId?: string;
  error?: string;
}

/**
 * Track activation counts for tracking per-turn and total limits
 */
interface ActivationCount {
  perTurn: number;
  total: number;
}

/**
 * Get all activated abilities from a card instance
 */
export function getActivatedAbilities(card: CardInstance): ActivatedAbility[] {
  const cardAbilities = card.card.activatedAbilities;
  if (!cardAbilities) {
    return [];
  }
  return cardAbilities;
}

/**
 * Check if an ability can be activated at instant speed (during any phase)
 */
export function canActivateAtInstantSpeed(ability: ActivatedAbility): boolean {
  return ability.timing === 'instant';
}

/**
 * Check if the card has summoning sickness (cannot tap to pay costs)
 */
export function hasSummoningSickness(card: CardInstance): boolean {
  return card.summoningSickness;
}

/**
 * Check activation limits for an ability
 */
export function checkActivationLimit(card: CardInstance, ability: ActivatedAbility): boolean {
  if (!ability.activationLimit) {
    return true;
  }

  // Get activation counts from card state or defaults
  const activationData = (card as CardInstance & { activationCounts?: Map<string, ActivationCount> }).activationCounts;
  const abilityKey = ability.id;
  const counts = activationData?.get(abilityKey) || { perTurn: 0, total: 0 };

  if (ability.activationLimit.perTurn !== undefined && counts.perTurn >= ability.activationLimit.perTurn) {
    return false;
  }

  if (ability.activationLimit.total !== undefined && counts.total >= ability.activationLimit.total) {
    return false;
  }

  return true;
}

/**
 * Check if the current game state allows sorcery-speed activation
 */
export function canActivateAtSorcerySpeed(): boolean {
  // This would typically check the game store for current phase/step
  // Sorcery speed is allowed during main phases when the stack is empty
  // For now, we'll return a placeholder - in a real implementation,
  // this would check the game store's current phase/step
  return true;
}

/**
 * Check if the card is on the battlefield (required for most activations)
 */
export function isCardOnBattlefield(card: CardInstance): boolean {
  return true; // In real implementation, check card's current zone
}

/**
 * Check if the player controls the card
 */
export function doesPlayerControlCard(card: CardInstance, playerId: string): boolean {
  return card.controllerId === playerId;
}

/**
 * Main function to check if an ability can be activated
 */
export function canActivate(
  card: CardInstance,
  ability: ActivatedAbility,
  playerId: string
): ActivationCheck {
  // Check if player controls the card
  if (!doesPlayerControlCard(card, playerId)) {
    return {
      canActivate: false,
      reason: 'You do not control this card',
    };
  }

  // Check if card is on the battlefield
  if (!isCardOnBattlefield(card)) {
    return {
      canActivate: false,
      reason: 'Card must be on the battlefield to activate abilities',
    };
  }

  // Check if card is tapped (unless tap is not a cost)
  if (card.isTapped && !hasTapAsCost(ability.cost)) {
    return {
      canActivate: false,
      reason: 'This permanent is tapped',
    };
  }

  // Check summoning sickness (unless untap is a cost)
  if (hasSummoningSickness(card) && !hasUntapAsCost(ability.cost)) {
    return {
      canActivate: false,
      reason: 'This permanent has summoning sickness',
    };
  }

  // Check activation limits
  if (!checkActivationLimit(card, ability)) {
    return {
      canActivate: false,
      reason: 'Activation limit reached',
    };
  }

  // Check timing restrictions
  if (ability.timing === 'sorcery' && !canActivateAtSorcerySpeed()) {
    return {
      canActivate: false,
      reason: 'Cannot activate sorcery-speed abilities at this time',
    };
  }

  // Validate costs
  const validation = validateCosts(ability.cost, playerId, card);
  if (!validation.valid) {
    return {
      canActivate: false,
      reason: 'Cannot pay ability costs',
      missingCosts: validation.missingComponents,
    };
  }

  return {
    canActivate: true,
  };
}

/**
 * Check if a cost has a tap component
 */
function hasTapAsCost(cost: Cost): boolean {
  return cost.components.some((c) => c.type === 'tap');
}

/**
 * Check if a cost has an untap component
 */
function hasUntapAsCost(cost: Cost): boolean {
  return cost.components.some((c) => c.type === 'untap');
}

/**
 * Validate all costs for a player
 */
export function validateCosts(
  costs: Cost,
  playerId: string,
  source: CardInstance
): CostValidation {
  const missingComponents: CostComponent[] = [];

  for (const cost of costs.components) {
    if (!canPayCost(cost, playerId, source)) {
      missingComponents.push(cost);
    }
  }

  return {
    valid: missingComponents.length === 0,
    missingComponents,
  };
}

/**
 * Check if a specific cost component can be paid
 */
export function canPayCost(
  cost: CostComponent,
  playerId: string,
  source: CardInstance
): boolean {
  switch (cost.type) {
    case 'tap':
      return canPayTapCost(source);
    case 'untap':
      return canPayUntapCost(source);
    case 'mana':
      return canPayManaCost(cost.cost, playerId);
    case 'life':
      return canPayLifeCost(cost.amount, playerId);
    case 'sacrifice':
      return canPaySacrificeCost(cost.target, playerId);
    case 'discard':
      return canPayDiscardCost(cost.target, playerId);
    case 'exile':
      return canPayExileCost(cost.target, playerId);
    case 'removeCounter':
      return canPayRemoveCounterCost(cost.counterType, cost.amount, source);
    case 'energy':
      return canPayEnergyCost(cost.amount, playerId);
    default:
      return false;
  }
}

/**
 * Check if tap cost can be paid
 */
function canPayTapCost(card: CardInstance): boolean {
  return !card.isTapped && !hasSummoningSickness(card);
}

/**
 * Check if untap cost can be paid
 */
function canPayUntapCost(card: CardInstance): boolean {
  return card.isTapped;
}

/**
 * Check if mana cost can be paid
 */
function canPayManaCost(cost: ManaCost, playerId: string): boolean {
  // Get player's mana pool from game state
  const player = getPlayerById(playerId);
  if (!player) {
    return false;
  }

  const pool = new ManaPool(player.manaPool);
  return pool.canPay(cost);
}

/**
 * Check if life cost can be paid
 */
export function canPayLifeCost(amount: number, playerId: string): boolean {
  const player = getPlayerById(playerId);
  if (!player) {
    return false;
  }
  return player.life >= amount;
}

/**
 * Check if sacrifice cost can be paid
 */
function canPaySacrificeCost(
  target: TargetSpecification,
  playerId: string
): boolean {
  const player = getPlayerById(playerId);
  if (!player) {
    return false;
  }

  // Count valid sacrifice targets on battlefield
  const validTargets = player.battlefield.filter((card) =>
    isValidSacrificeTarget(card, target)
  );

  if (target.count === 'all') {
    return validTargets.length === getRequiredCount(target);
  }
  return validTargets.length >= 1;
}

/**
 * Check if discard cost can be paid
 */
function canPayDiscardCost(
  target: TargetSpecification,
  playerId: string
): boolean {
  const player = getPlayerById(playerId);
  if (!player) {
    return false;
  }

  // Count valid discard targets in hand
  const validTargets = player.hand.filter((card) =>
    isValidDiscardTarget(card, target)
  );

  if (target.count === 'all') {
    return validTargets.length === getRequiredCount(target);
  }
  return validTargets.length >= 1;
}

/**
 * Check if exile cost can be paid
 */
function canPayExileCost(
  target: TargetSpecification,
  playerId: string
): boolean {
  const player = getPlayerById(playerId);
  if (!player) {
    return false;
  }

  // Check all zones for valid exile targets
  const battlefieldValid = player.battlefield.filter((c) =>
    isValidExileTarget(c, target)
  );
  const graveyardValid = player.graveyard.filter((c) =>
    isValidExileTarget(c, target)
  );
  const handValid = player.hand.filter((c) =>
    isValidExileTarget(c, target)
  );

  const totalValid = battlefieldValid.length + graveyardValid.length + handValid.length;

  if (target.count === 'all') {
    return totalValid === getRequiredCount(target);
  }
  return totalValid >= 1;
}

/**
 * Check if remove counter cost can be paid
 */
function canPayRemoveCounterCost(
  counterType: string,
  amount: number,
  source: CardInstance
): boolean {
  const counter = source.counters.find((c) => c.type === counterType);
  return (counter?.amount || 0) >= amount;
}

/**
 * Check if energy cost can be paid
 */
function canPayEnergyCost(amount: number, playerId: string): boolean {
  const player = getPlayerById(playerId);
  if (!player) {
    return false;
  }
  return player.energyCounters >= amount;
}

/**
 * Helper to get player by ID from game state
 */
function getPlayerById(playerId: string): Player | null {
  // In a real implementation, this would access the game store
  // For now, return null to indicate we need game state access
  return null;
}

/**
 * Check if a card is a valid sacrifice target
 */
function isValidSacrificeTarget(
  card: CardInstance,
  target: TargetSpecification
): boolean {
  // Basic validation - in real implementation, check all restrictions
  return true;
}

/**
 * Check if a card is a valid discard target
 */
function isValidDiscardTarget(
  card: CardInstance,
  target: TargetSpecification
): boolean {
  // Basic validation - in real implementation, check all restrictions
  return true;
}

/**
 * Check if a card is a valid exile target
 */
function isValidExileTarget(
  card: CardInstance,
  target: TargetSpecification
): boolean {
  // Basic validation - in real implementation, check all restrictions
  return true;
}

/**
 * Get the required count from a target specification
 */
function getRequiredCount(target: { count: number | 'any' | 'all' }): number {
  if (typeof target.count === 'number') {
    return target.count;
  }
  return 1; // For 'any' or 'all', at least 1 is required
}

/**
 * Pay all costs for an ability
 */
export function payCosts(
  costs: Cost,
  playerId: string,
  source: CardInstance
): PaymentResult {
  for (const cost of costs.components) {
    const result = payCost(cost, playerId, source);
    if (!result.success) {
      // Rollback already-paid costs
      return {
        success: false,
        error: result.error,
      };
    }
  }

  return { success: true };
}

/**
 * Pay a single cost component
 */
function payCost(
  cost: CostComponent,
  playerId: string,
  source: CardInstance
): PaymentResult {
  switch (cost.type) {
    case 'tap':
      return payTapCost(source) ? { success: true } : { success: false, error: 'Cannot tap' };
    case 'untap':
      return payUntapCost(source) ? { success: true } : { success: false, error: 'Cannot untap' };
    case 'mana':
      return payManaCost(cost.cost, playerId)
        ? { success: true }
        : { success: false, error: 'Insufficient mana' };
    case 'life':
      return payLifeCost(cost.amount, playerId)
        ? { success: true }
        : { success: false, error: 'Insufficient life' };
    case 'sacrifice':
      return paySacrificeCost(cost.target, playerId)
        ? { success: true }
        : { success: false, error: 'Cannot sacrifice' };
    case 'discard':
      return payDiscardCost(cost.target, playerId)
        ? { success: true }
        : { success: false, error: 'Cannot discard' };
    case 'exile':
      return payExileCost(cost.target, playerId)
        ? { success: true }
        : { success: false, error: 'Cannot exile' };
    case 'removeCounter':
      return payRemoveCounterCost(cost.counterType, cost.amount, source)
        ? { success: true }
        : { success: false, error: 'Insufficient counters' };
    case 'energy':
      return payEnergyCost(cost.amount, playerId)
        ? { success: true }
        : { success: false, error: 'Insufficient energy' };
    default:
      return { success: false, error: 'Unknown cost type' };
  }
}

/**
 * Pay a tap cost
 */
export function payTapCost(source: CardInstance): boolean {
  if (source.isTapped) {
    return false;
  }
  // In real implementation, update card state
  source.isTapped = true;
  return true;
}

/**
 * Pay an untap cost
 */
function payUntapCost(source: CardInstance): boolean {
  if (!source.isTapped) {
    return false;
  }
  // In real implementation, update card state
  source.isTapped = false;
  return true;
}

/**
 * Pay a mana cost
 */
export function payManaCost(cost: ManaCost, playerId: string): boolean {
  const player = getPlayerById(playerId);
  if (!player) {
    return false;
  }

  const pool = new ManaPool(player.manaPool);
  const result = autoPayment(pool, cost);

  if (result.success) {
    // Update player mana pool
    player.manaPool = pool.getData();
    return true;
  }

  return false;
}

/**
 * Pay a life cost
 */
export function payLifeCost(amount: number, playerId: string): boolean {
  const player = getPlayerById(playerId);
  if (!player || player.life < amount) {
    return false;
  }

  player.life -= amount;
  return true;
}

/**
 * Pay a sacrifice cost
 */
export function paySacrificeCost(
  target: TargetSpecification,
  playerId: string
): boolean {
  const player = getPlayerById(playerId);
  if (!player) {
    return false;
  }

  // Find valid targets
  const validTargets = player.battlefield.filter((card) =>
    isValidSacrificeTarget(card, target)
  );

  if (validTargets.length === 0) {
    return false;
  }

  // For simplicity, sacrifice the first valid target
  // In real implementation, player would select targets
  const targetCard = validTargets[0];

  // Move card from battlefield to graveyard
  const index = player.battlefield.findIndex((c) => c.instanceId === targetCard.instanceId);
  if (index !== -1) {
    const [sacrificedCard] = player.battlefield.splice(index, 1);
    player.graveyard.push(sacrificedCard);
    return true;
  }

  return false;
}

/**
 * Pay a discard cost
 */
export function payDiscardCost(
  target: TargetSpecification,
  playerId: string
): boolean {
  const player = getPlayerById(playerId);
  if (!player) {
    return false;
  }

  // Find valid targets in hand
  const validTargets = player.hand.filter((card) =>
    isValidDiscardTarget(card, target)
  );

  if (validTargets.length === 0) {
    return false;
  }

  // For simplicity, discard the first valid target
  // In real implementation, player would select targets
  const targetCard = validTargets[0];

  // Move card from hand to graveyard
  const index = player.hand.findIndex((c) => c.instanceId === targetCard.instanceId);
  if (index !== -1) {
    const [discardedCard] = player.hand.splice(index, 1);
    player.graveyard.push(discardedCard);
    return true;
  }

  return false;
}

/**
 * Pay an exile cost
 */
function payExileCost(
  target: TargetSpecification,
  playerId: string
): boolean {
  const player = getPlayerById(playerId);
  if (!player) {
    return false;
  }

  // Check all zones for valid targets
  const battlefieldValid = player.battlefield.filter((c) =>
    isValidExileTarget(c, target)
  );
  const graveyardValid = player.graveyard.filter((c) =>
    isValidExileTarget(c, target)
  );
  const handValid = player.hand.filter((c) =>
    isValidExileTarget(c, target)
  );

  const allValid = [...battlefieldValid, ...graveyardValid, ...handValid];

  if (allValid.length === 0) {
    return false;
  }

  // For simplicity, exile the first valid target from battlefield
  // In real implementation, player would select targets and zone
  if (battlefieldValid.length > 0) {
    const targetCard = battlefieldValid[0];
    const index = player.battlefield.findIndex((c) => c.instanceId === targetCard.instanceId);
    if (index !== -1) {
      const [exiledCard] = player.battlefield.splice(index, 1);
      player.exile.push(exiledCard);
      return true;
    }
  }

  // Try graveyard if no battlefield targets
  if (graveyardValid.length > 0) {
    const targetCard = graveyardValid[0];
    const index = player.graveyard.findIndex((c) => c.instanceId === targetCard.instanceId);
    if (index !== -1) {
      const [exiledCard] = player.graveyard.splice(index, 1);
      player.exile.push(exiledCard);
      return true;
    }
  }

  return false;
}

/**
 * Pay a remove counter cost
 */
function payRemoveCounterCost(
  counterType: string,
  amount: number,
  source: CardInstance
): boolean {
  const counterIndex = source.counters.findIndex((c) => c.type === counterType);
  if (counterIndex === -1) {
    return false;
  }

  const counter = source.counters[counterIndex];
  if (counter.amount < amount) {
    return false;
  }

  counter.amount -= amount;
  // Remove counter if amount is 0
  if (counter.amount === 0) {
    source.counters.splice(counterIndex, 1);
  }

  return true;
}

/**
 * Pay an energy cost
 */
function payEnergyCost(amount: number, playerId: string): boolean {
  const player = getPlayerById(playerId);
  if (!player || player.energyCounters < amount) {
    return false;
  }

  player.energyCounters -= amount;
  return true;
}

/**
 * Activate an ability
 */
export function activateAbility(
  card: CardInstance,
  ability: ActivatedAbility,
  playerId: string,
  targets?: string[]
): ActivationResult {
  // Check if ability can be activated
  const check = canActivate(card, ability, playerId);
  if (!check.canActivate) {
    return {
      success: false,
      error: check.reason || 'Cannot activate ability',
    };
  }

  // Pay costs
  const paymentResult = payCosts(ability.cost, playerId, card);
  if (!paymentResult.success) {
    return {
      success: false,
      error: paymentResult.error || 'Failed to pay costs',
    };
  }

  // Update activation counts
  updateActivationCount(card, ability);

  // Check if this is a mana ability (doesn't go on stack)
  if (isManaAbility(ability)) {
    resolveManaAbility(card, ability, playerId);
    return {
      success: true,
    };
  }

  // Create stack item for non-mana abilities
  const stackItem = createAbilityStackItem(card, ability, playerId, targets);

  // Add to stack (in real implementation, add to game store's stack)
  const stackItemId = stackItem.id;

  return {
    success: true,
    stackItemId,
  };
}

/**
 * Check if an ability is a mana ability (produces mana instead of effects)
 */
function isManaAbility(ability: ActivatedAbility): boolean {
  // An ability is a mana ability if:
  // 1. Its only effect is adding mana
  // 2. It has no other effects
  if (ability.effects.length === 0) {
    return false;
  }

  return ability.effects.every((effect) => effect.type === EffectType.AddMana);
}

/**
 * Resolve a mana ability immediately
 */
function resolveManaAbility(
  card: CardInstance,
  ability: ActivatedAbility,
  playerId: string
): void {
  const player = getPlayerById(playerId);
  if (!player) {
    return;
  }

  // Add mana to player's pool based on the ability's effects
  // In real implementation, parse the ability's mana production
  for (const effect of ability.effects) {
    if (effect.type === EffectType.AddMana && effect.value) {
      // Parse the mana value and add to pool
      // This would typically parse something like "{U}" or "2{G}"
      const manaValue = effect.value as string;
      // Basic implementation - in real code, parse the mana string
      player.manaPool.G += 1; // Placeholder
    }
  }
}

/**
 * Create a stack item for an ability activation
 */
function createAbilityStackItem(
  card: CardInstance,
  ability: ActivatedAbility,
  controllerId: string,
  targets?: string[]
): AbilityStackItem {
  // Convert targets to TargetSelection format
  const targetSelections: TargetSelection[] = (targets || []).map((targetId) => ({
    targetId,
    targetType: 'permanent' as const,
  }));

  const abilityInstance = {
    instanceId: uuidv4(),
    ability,
    sourceInstanceId: card.instanceId,
    controllerId,
    targets: targets || [],
  };

  return {
    type: 'ability',
    id: uuidv4(),
    abilityInstance,
    controllerId,
    targets: targetSelections,
    timestamp: Date.now(),
  };
}

/**
 * Update activation count after successful activation
 */
function updateActivationCount(card: CardInstance, ability: ActivatedAbility): void {
  if (!ability.activationLimit) {
    return;
  }

  // Initialize activation counts map if needed
  if (!('activationCounts' in card)) {
    (card as CardInstance & { activationCounts?: Map<string, ActivationCount> }).activationCounts =
      new Map();
  }

  const activationCounts = (card as CardInstance & { activationCounts: Map<string, ActivationCount> })
    .activationCounts;
  const abilityKey = ability.id;

  const currentCounts = activationCounts.get(abilityKey) || { perTurn: 0, total: 0 };
  activationCounts.set(abilityKey, {
    perTurn: currentCounts.perTurn + 1,
    total: currentCounts.total + 1,
  });
}

/**
 * Reset per-turn activation counts (called at start of turn)
 */
export function resetPerTurnActivationCounts(card: CardInstance): void {
  const activationCounts = (card as CardInstance & { activationCounts?: Map<string, ActivationCount> })
    .activationCounts;
  if (!activationCounts) {
    return;
  }

  for (const [key, counts] of activationCounts.entries()) {
    activationCounts.set(key, {
      ...counts,
      perTurn: 0,
    });
  }
}

/**
 * Get available activation targets for a cost component
 */
export function getAvailableTargets(
  target: TargetSpecification,
  playerId: string
): CardInstance[] {
  const player = getPlayerById(playerId);
  if (!player) {
    return [];
  }

  // Search all zones for valid targets
  const battlefieldValid = player.battlefield.filter((c) =>
    isValidSacrificeTarget(c, target)
  );
  const handValid = player.hand.filter((c) =>
    isValidDiscardTarget(c, target)
  );

  return [...battlefieldValid, ...handValid];
}

/**
 * Check if a specific card is a valid target for a target specification
 */
export function isValidTarget(
  card: CardInstance,
  target: TargetSpecification,
  playerId: string
): boolean {
  const player = getPlayerById(playerId);
  if (!player) {
    return false;
  }

  // Check if player controls the card
  if (card.controllerId !== playerId) {
    return false;
  }

  // Check which zone the card is in
  if (player.battlefield.some((c) => c.instanceId === card.instanceId)) {
    return isValidSacrificeTarget(card, target);
  }

  if (player.hand.some((c) => c.instanceId === card.instanceId)) {
    return isValidDiscardTarget(card, target);
  }

  return false;
}
