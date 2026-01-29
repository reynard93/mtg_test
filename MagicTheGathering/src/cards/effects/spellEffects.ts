import { Effect, EffectType, TargetSpecification, TargetType } from '../../types/abilities';
import { CardInstance, CardType, isCreature } from '../../types/card';
import { ManaColor } from '../../types/mana';

/**
 * Handler function for spell effects
 */
export type SpellEffectHandler = (
  targets: string[],
  controller: string,
  xValue?: number
) => SpellResult;

/**
 * Result of executing a spell
 */
export interface SpellResult {
  success: boolean;
  error?: string;
  effectsApplied: string[];
}

/**
 * Result of validating spell targets
 */
export interface TargetValidation {
  valid: boolean;
  invalidTargets: string[];
  reason?: string;
}

// Registry for spell effect handlers
const spellHandlers = new Map<string, SpellEffectHandler>();

// Mock game state access (would be connected to stores in real implementation)
let gameState: MockGameState = createMockGameState();

interface MockGameState {
  creatures: Map<string, CardInstance>;
  players: Map<string, { life: number; mana: Map<ManaColor, number> }>;
  stack: { id: string; cardId: string }[];
  graveyard: Map<string, CardInstance[]>;
  exile: Map<string, CardInstance[]>;
  hands: Map<string, CardInstance[]>;
  libraries: Map<string, CardInstance[]>;
}

function createMockGameState(): MockGameState {
  return {
    creatures: new Map(),
    players: new Map([
      ['player1', { life: 20, mana: new Map() }],
      ['player2', { life: 20, mana: new Map() }],
    ]),
    stack: [],
    graveyard: new Map([['player1', []], ['player2', []]]),
    exile: new Map([['player1', []], ['player2', []]]),
    hands: new Map([['player1', []], ['player2', []]]),
    libraries: new Map([['player1', []], ['player2', []]]),
  };
}

/**
 * Set game state for testing
 */
export function setGameState(state: MockGameState): void {
  gameState = state;
}

/**
 * Reset game state
 */
export function resetGameState(): void {
  gameState = createMockGameState();
}

/**
 * Register a spell effect handler
 */
export function registerSpellEffect(cardId: string, handler: SpellEffectHandler): void {
  spellHandlers.set(cardId, handler);
}

/**
 * Execute a spell's effects
 */
export function executeSpell(
  cardId: string,
  targets: string[],
  controller: string,
  xValue?: number
): SpellResult {
  const handler = spellHandlers.get(cardId);

  if (!handler) {
    return {
      success: false,
      error: `No handler registered for spell: ${cardId}`,
      effectsApplied: [],
    };
  }

  return handler(targets, controller, xValue);
}

/**
 * Validate targets for a spell
 */
export function validateTargets(
  cardId: string,
  targets: string[],
  targetSpecs: TargetSpecification[]
): TargetValidation {
  if (targets.length !== targetSpecs.length) {
    return {
      valid: false,
      invalidTargets: [],
      reason: `Expected ${targetSpecs.length} target(s), got ${targets.length}`,
    };
  }

  const invalidTargets: string[] = [];

  for (let i = 0; i < targets.length; i++) {
    const target = targets[i];
    const spec = targetSpecs[i];

    if (!isValidTarget(target, spec)) {
      invalidTargets.push(target);
    }
  }

  return {
    valid: invalidTargets.length === 0,
    invalidTargets,
    reason: invalidTargets.length > 0 ? 'Invalid target(s)' : undefined,
  };
}

/**
 * Check if a target is valid for a specification
 */
function isValidTarget(targetId: string, spec: TargetSpecification): boolean {
  const { type, restrictions } = spec;

  switch (type) {
    case TargetType.Creature: {
      const creature = gameState.creatures.get(targetId);
      if (!creature) return false;

      // Check color restrictions
      if (restrictions.colors && restrictions.colors.length > 0) {
        const hasColor = restrictions.colors.some(c => creature.card.colorIdentity.has(c));
        // For "nonblack" check, we'd need to handle this differently
        if (!hasColor) return false;
      }

      return true;
    }

    case TargetType.Player: {
      return gameState.players.has(targetId);
    }

    case TargetType.Spell: {
      return gameState.stack.some(item => item.id === targetId);
    }

    default:
      return true;
  }
}

// =============================================================================
// SPELL EFFECT IMPLEMENTATIONS
// =============================================================================

/**
 * Lightning Bolt - Deal 3 damage to any target
 */
registerSpellEffect('lightning-bolt', (targets, _controller) => {
  if (targets.length !== 1) {
    return { success: false, error: 'Lightning Bolt requires exactly 1 target', effectsApplied: [] };
  }

  const target = targets[0];
  const effectsApplied: string[] = [];

  // Check if target is a creature
  const creature = gameState.creatures.get(target);
  if (creature) {
    creature.damage += 3;
    effectsApplied.push(`Dealt 3 damage to ${creature.card.name}`);

    // Check if creature dies
    if (isCreature(creature.card)) {
      const toughness = creature.modifiedToughness ?? creature.card.toughness;
      if (creature.damage >= toughness) {
        effectsApplied.push(`${creature.card.name} dies`);
      }
    }
  }

  // Check if target is a player
  const player = gameState.players.get(target);
  if (player) {
    player.life -= 3;
    effectsApplied.push(`Dealt 3 damage to ${target}`);
  }

  return { success: true, effectsApplied };
});

/**
 * Counterspell - Counter target spell
 */
registerSpellEffect('counterspell', (targets, _controller) => {
  if (targets.length !== 1) {
    return { success: false, error: 'Counterspell requires exactly 1 target', effectsApplied: [] };
  }

  const targetId = targets[0];
  const stackIndex = gameState.stack.findIndex(item => item.id === targetId);

  if (stackIndex === -1) {
    return { success: false, error: 'Target spell not found on stack', effectsApplied: [] };
  }

  const spell = gameState.stack[stackIndex];
  gameState.stack.splice(stackIndex, 1);

  return {
    success: true,
    effectsApplied: [`Countered spell ${spell.cardId}`],
  };
});

/**
 * Swords to Plowshares - Exile target creature, controller gains life equal to power
 */
registerSpellEffect('swords-to-plowshares', (targets, _controller) => {
  if (targets.length !== 1) {
    return { success: false, error: 'Swords to Plowshares requires exactly 1 target', effectsApplied: [] };
  }

  const creature = gameState.creatures.get(targets[0]);
  if (!creature) {
    return { success: false, error: 'Target creature not found', effectsApplied: [] };
  }

  if (!isCreature(creature.card)) {
    return { success: false, error: 'Target is not a creature', effectsApplied: [] };
  }

  const power = creature.modifiedPower ?? creature.card.power;
  const controllerId = creature.controllerId;

  // Exile the creature
  gameState.creatures.delete(targets[0]);
  const exileZone = gameState.exile.get(creature.ownerId) || [];
  exileZone.push(creature);
  gameState.exile.set(creature.ownerId, exileZone);

  // Controller gains life
  const player = gameState.players.get(controllerId);
  if (player) {
    player.life += power;
  }

  return {
    success: true,
    effectsApplied: [
      `Exiled ${creature.card.name}`,
      `${controllerId} gained ${power} life`,
    ],
  };
});

/**
 * Giant Growth - Target creature gets +3/+3 until end of turn
 */
registerSpellEffect('giant-growth', (targets, _controller) => {
  if (targets.length !== 1) {
    return { success: false, error: 'Giant Growth requires exactly 1 target', effectsApplied: [] };
  }

  const creature = gameState.creatures.get(targets[0]);
  if (!creature) {
    return { success: false, error: 'Target creature not found', effectsApplied: [] };
  }

  if (!isCreature(creature.card)) {
    return { success: false, error: 'Target is not a creature', effectsApplied: [] };
  }

  // Apply buff (would be tracked by effect system for end of turn cleanup)
  const currentPower = creature.modifiedPower ?? creature.card.power;
  const currentToughness = creature.modifiedToughness ?? creature.card.toughness;
  creature.modifiedPower = currentPower + 3;
  creature.modifiedToughness = currentToughness + 3;

  return {
    success: true,
    effectsApplied: [`${creature.card.name} gets +3/+3 until end of turn`],
  };
});

/**
 * Doom Blade - Destroy target nonblack creature
 */
registerSpellEffect('doom-blade', (targets, _controller) => {
  if (targets.length !== 1) {
    return { success: false, error: 'Doom Blade requires exactly 1 target', effectsApplied: [] };
  }

  const creature = gameState.creatures.get(targets[0]);
  if (!creature) {
    return { success: false, error: 'Target creature not found', effectsApplied: [] };
  }

  // Check if creature is black
  if (creature.card.colorIdentity.has(ManaColor.Black)) {
    return { success: false, error: 'Cannot target black creatures', effectsApplied: [] };
  }

  // Destroy the creature
  gameState.creatures.delete(targets[0]);
  const graveyardZone = gameState.graveyard.get(creature.ownerId) || [];
  graveyardZone.push(creature);
  gameState.graveyard.set(creature.ownerId, graveyardZone);

  return {
    success: true,
    effectsApplied: [`Destroyed ${creature.card.name}`],
  };
});

/**
 * Brainstorm - Draw three cards, then put two cards from hand on top of library
 */
registerSpellEffect('brainstorm', (targets, controller) => {
  const hand = gameState.hands.get(controller);
  const library = gameState.libraries.get(controller);

  if (!hand || !library) {
    return { success: false, error: 'Player not found', effectsApplied: [] };
  }

  // Draw 3 cards
  const drawnCards: CardInstance[] = [];
  for (let i = 0; i < 3 && library.length > 0; i++) {
    const card = library.shift();
    if (card) {
      drawnCards.push(card);
      hand.push(card);
    }
  }

  // Note: The "put two back" part would need player interaction
  // For now, we just complete the draw portion
  return {
    success: true,
    effectsApplied: [
      `Drew ${drawnCards.length} cards`,
      'Player must put 2 cards from hand on top of library',
    ],
  };
});

/**
 * Dark Ritual - Add BBB
 */
registerSpellEffect('dark-ritual', (_targets, controller) => {
  const player = gameState.players.get(controller);
  if (!player) {
    return { success: false, error: 'Player not found', effectsApplied: [] };
  }

  const currentBlack = player.mana.get(ManaColor.Black) || 0;
  player.mana.set(ManaColor.Black, currentBlack + 3);

  return {
    success: true,
    effectsApplied: ['Added {B}{B}{B} to mana pool'],
  };
});

/**
 * Wrath of God - Destroy all creatures. They can't be regenerated.
 */
registerSpellEffect('wrath-of-god', (_targets, _controller) => {
  const destroyedNames: string[] = [];

  for (const [id, creature] of gameState.creatures) {
    const graveyardZone = gameState.graveyard.get(creature.ownerId) || [];
    graveyardZone.push(creature);
    gameState.graveyard.set(creature.ownerId, graveyardZone);
    destroyedNames.push(creature.card.name);
  }

  gameState.creatures.clear();

  return {
    success: true,
    effectsApplied: [
      `Destroyed ${destroyedNames.length} creature(s)`,
      ...destroyedNames.map(name => `${name} was destroyed`),
    ],
  };
});

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

/**
 * Get all registered spell IDs
 */
export function getRegisteredSpells(): string[] {
  return Array.from(spellHandlers.keys());
}

/**
 * Check if a spell has a registered handler
 */
export function hasSpellHandler(cardId: string): boolean {
  return spellHandlers.has(cardId);
}

/**
 * Create effect for dealing damage
 */
export function createDamageEffect(amount: number): Effect {
  return {
    type: EffectType.Damage,
    value: amount,
  };
}

/**
 * Create effect for destroying a permanent
 */
export function createDestroyEffect(): Effect {
  return {
    type: EffectType.Destroy,
  };
}

/**
 * Create effect for drawing cards
 */
export function createDrawEffect(count: number): Effect {
  return {
    type: EffectType.DrawCards,
    value: count,
  };
}

/**
 * Create effect for gaining life
 */
export function createGainLifeEffect(amount: number): Effect {
  return {
    type: EffectType.GainLife,
    value: amount,
  };
}

/**
 * Create effect for countering a spell
 */
export function createCounterEffect(): Effect {
  return {
    type: EffectType.Counter,
  };
}
