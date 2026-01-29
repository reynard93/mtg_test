import {
  TriggeredAbility,
  TriggerCondition,
  TriggerSource,
  EffectCondition,
} from '../../types/abilities';
import { CardType } from '../../types/card';

/**
 * Represents a game event that can trigger triggered abilities.
 */
export interface GameEvent {
  type: TriggerCondition;
  sourceCardId?: string;
  sourcePlayerId?: string;
  targetCardId?: string;
  targetPlayerId?: string;
  value?: number;
  metadata?: Record<string, unknown>;
}

/**
 * Represents an instance of a triggered ability that should be put on the stack.
 */
export interface TriggeredAbilityInstance {
  ability: TriggeredAbility;
  sourceCardId: string;
  controllerId: string;
}

/**
 * Internal registration entry for tracking triggers.
 */
interface RegisteredTrigger {
  ability: TriggeredAbility;
  sourceCardId: string;
  controllerId: string;
}

/**
 * Triggered Abilities Engine
 *
 * Manages the registration and firing of triggered abilities in response to game events.
 * This is the central event-driven trigger system for Magic: The Gathering.
 */
export class TriggeredAbilitiesEngine {
  // Map of trigger condition to registered triggers for efficient lookup
  private triggersByCondition: Map<TriggerCondition, RegisteredTrigger[]> = new Map();

  // Map of card ID to registered triggers for quick unregistration
  private triggersByCardId: Map<string, RegisteredTrigger[]> = new Map();

  // Map of controller ID to their triggers
  private triggersByController: Map<string, RegisteredTrigger[]> = new Map();

  // Optional: reference to game store for adding to stack (set externally)
  private stackAdder?: (item: TriggeredAbilityInstance) => void;

  /**
   * Register a triggered ability with the engine.
   * @param cardId - The ID of the card that has the triggered ability
   * @param trigger - The triggered ability to register
   * @param controllerId - The ID of the player who controls this ability
   */
  registerTrigger(cardId: string, trigger: TriggeredAbility, controllerId: string): void {
    const registeredTrigger: RegisteredTrigger = {
      ability: trigger,
      sourceCardId: cardId,
      controllerId,
    };

    // Add to triggersByCondition for efficient event matching
    const conditionTriggers = this.triggersByCondition.get(trigger.trigger) || [];
    conditionTriggers.push(registeredTrigger);
    this.triggersByCondition.set(trigger.trigger, conditionTriggers);

    // Add to triggersByCardId for quick unregistration
    const cardTriggers = this.triggersByCardId.get(cardId) || [];
    cardTriggers.push(registeredTrigger);
    this.triggersByCardId.set(cardId, cardTriggers);

    // Add to triggersByController for controller-based lookups
    const controllerTriggers = this.triggersByController.get(controllerId) || [];
    controllerTriggers.push(registeredTrigger);
    this.triggersByController.set(controllerId, controllerTriggers);

    // Handle "whenever you control a..." type triggers by also registering
    // with a special key for controller-based lookups if needed
    if (trigger.triggerSource?.controller === 'any') {
      this.registerControllerAgnosticTrigger(registeredTrigger);
    }
  }

  /**
   * Unregister all triggered abilities for a specific card.
   * @param cardId - The ID of the card whose triggers should be unregistered
   */
  unregisterTrigger(cardId: string): void {
    const cardTriggers = this.triggersByCardId.get(cardId);
    if (!cardTriggers) {
      return;
    }

    // Remove from triggersByCondition
    for (const trigger of cardTriggers) {
      const conditionTriggers = this.triggersByCondition.get(trigger.ability.trigger);
      if (conditionTriggers) {
        const index = conditionTriggers.indexOf(trigger);
        if (index > -1) {
          conditionTriggers.splice(index, 1);
        }
        if (conditionTriggers.length === 0) {
          this.triggersByCondition.delete(trigger.ability.trigger);
        }
      }

      // Remove from triggersByController
      const controllerTriggers = this.triggersByController.get(trigger.controllerId);
      if (controllerTriggers) {
        const idx = controllerTriggers.indexOf(trigger);
        if (idx > -1) {
          controllerTriggers.splice(idx, 1);
        }
      }
    }

    // Remove from triggersByCardId
    this.triggersByCardId.delete(cardId);
  }

  /**
   * Unregister all triggers for a specific controller.
   * @param controllerId - The ID of the player whose triggers should be unregistered
   */
  unregisterControllerTriggers(controllerId: string): void {
    const controllerTriggers = this.triggersByController.get(controllerId) || [];
    for (const trigger of controllerTriggers) {
      // Remove from triggersByCondition
      const conditionTriggers = this.triggersByCondition.get(trigger.ability.trigger);
      if (conditionTriggers) {
        const index = conditionTriggers.indexOf(trigger);
        if (index > -1) {
          conditionTriggers.splice(index, 1);
        }
        if (conditionTriggers.length === 0) {
          this.triggersByCondition.delete(trigger.ability.trigger);
        }
      }

      // Remove from triggersByCardId
      const cardTriggers = this.triggersByCardId.get(trigger.sourceCardId);
      if (cardTriggers) {
        const idx = cardTriggers.indexOf(trigger);
        if (idx > -1) {
          cardTriggers.splice(idx, 1);
        }
        if (cardTriggers.length === 0) {
          this.triggersByCardId.delete(trigger.sourceCardId);
        }
      }
    }

    // Remove from triggersByController
    this.triggersByController.delete(controllerId);
  }

  /**
   * Emit a game event and check all registered triggers.
   * @param event - The game event to process
   * @returns Array of triggered ability instances that should be put on the stack
   */
  emitEvent(event: GameEvent): TriggeredAbilityInstance[] {
    const triggeredAbilities = this.checkTriggers(event);

    // If a stack adder is configured, add abilities to the stack
    if (this.stackAdder) {
      for (const instance of triggeredAbilities) {
        this.stackAdder(instance);
      }
    }

    return triggeredAbilities;
  }

  /**
   * Check all registered triggers against a game event.
   * @param event - The game event to check against
   * @returns Array of triggered ability instances that match the event
   */
  checkTriggers(event: GameEvent): TriggeredAbilityInstance[] {
    const matchingTriggers = this.getPotentialTriggers(event);

    const triggeredInstances: TriggeredAbilityInstance[] = [];

    for (const trigger of matchingTriggers) {
      // Check if the ability should trigger (matches condition and source)
      if (this.matchesTriggerCondition(trigger.ability.trigger, event)) {
        if (this.matchesTriggerSource(
          trigger.ability.triggerSource,
          event,
          trigger.sourceCardId
        )) {
          // Check intervening if condition (e.g., "whenever you draw a card,
          // if it's the first card you've drawn this turn")
          if (this.checkInterveningIfCondition(trigger.ability.intervening, event)) {
            triggeredInstances.push({
              ability: trigger.ability,
              sourceCardId: trigger.sourceCardId,
              controllerId: trigger.controllerId,
            });
          }
        }
      }
    }

    return triggeredInstances;
  }

  /**
   * Get potential triggers that could match the event based on condition type.
   * @param event - The game event
   * @returns Array of registered triggers that might match
   */
  private getPotentialTriggers(event: GameEvent): RegisteredTrigger[] {
    // Get all triggers registered for this event type
    const conditionTriggers = this.triggersByCondition.get(event.type) || [];

    // For "controller" based triggers, also need to check triggers from that controller
    const allControllerTriggers: RegisteredTrigger[] = [];

    for (const trigger of conditionTriggers) {
      const triggerSource = trigger.ability.triggerSource;

      // If trigger has no source or is self-only, it's already in conditionTriggers
      if (!triggerSource || triggerSource.self) {
        allControllerTriggers.push(trigger);
      }
      // If trigger is for "you" (controller of the trigger card)
      else if (triggerSource.controller === 'you') {
        allControllerTriggers.push(trigger);
      }
      // If trigger is for "opponent"
      else if (triggerSource.controller === 'opponent') {
        allControllerTriggers.push(trigger);
      }
      // If trigger is for "any" controller
      else if (triggerSource.controller === 'any') {
        allControllerTriggers.push(trigger);
      }
    }

    return allControllerTriggers;
  }

  /**
   * Check if a trigger condition matches a game event.
   * @param condition - The trigger condition to check
   * @param event - The game event to match against
   * @returns True if the condition matches the event
   */
  matchesTriggerCondition(condition: TriggerCondition, event: GameEvent): boolean {
    return condition === event.type;
  }

  /**
   * Check if a trigger source matches the event context.
   * @param source - The trigger source specification
   * @param event - The game event
   * @param triggerCardId - The ID of the card with the trigger
   * @returns True if the source matches the event
   */
  matchesTriggerSource(
    source: TriggerSource | undefined,
    event: GameEvent,
    triggerCardId: string
  ): boolean {
    // If no source specified, it can trigger from any source
    if (!source) {
      return true;
    }

    // "self" - the card with the ability is the source of the event
    if (source.self) {
      return event.sourceCardId === triggerCardId;
    }

    // Controller-based source
    if (source.controller) {
      return this.checkControllerMatch(source.controller, event, triggerCardId);
    }

    // Card type based source
    if (source.cardTypes && event.sourceCardId) {
      // Would need card type lookup - this is handled externally
      // by providing card type info in event.metadata
      const eventCardTypes = event.metadata?.['cardTypes'] as CardType[] | undefined;
      if (eventCardTypes) {
        const matchesType = source.cardTypes.some(type => eventCardTypes.includes(type));
        if (!matchesType) {
          return false;
        }
      }
    }

    // Subtype based source
    if (source.subtypes && event.sourceCardId) {
      const eventSubtypes = event.metadata?.['subtypes'] as string[] | undefined;
      if (eventSubtypes) {
        const matchesSubtype = source.subtypes.some(sub => eventSubtypes.includes(sub));
        if (!matchesSubtype) {
          return false;
        }
      }
    }

    // Name based source
    if (source.name && event.sourceCardId) {
      const eventCardName = event.metadata?.['cardName'] as string | undefined;
      if (eventCardName !== source.name) {
        return false;
      }
    }

    // Custom source matching
    if (source.custom) {
      const customMatch = event.metadata?.['customSourceMatch'] as boolean | undefined;
      if (!customMatch) {
        return false;
      }
    }

    return true;
  }

  /**
   * Check if controller matches the specified criteria.
   */
  private checkControllerMatch(
    controller: 'you' | 'opponent' | 'any',
    event: GameEvent,
    triggerCardId: string
  ): boolean {
    // We need the controller of the trigger card to compare
    const triggerController = this.getControllerOfCard(triggerCardId);
    if (!triggerController) {
      return false;
    }

    switch (controller) {
      case 'you':
        // The source of the event must be controlled by the same controller
        // as the trigger card
        return event.sourcePlayerId === triggerController;

      case 'opponent':
        // The source of the event must be controlled by an opponent
        // of the trigger card's controller
        return event.sourcePlayerId !== triggerController;

      case 'any':
        // Any controller is fine
        return true;

      default:
        return false;
    }
  }

  /**
   * Get the controller of a specific card.
   * This is a placeholder - actual implementation would query the game state.
   */
  private getControllerOfCard(cardId: string): string | undefined {
    // In a real implementation, this would query the game state
    // For now, we can check if we have this info in triggersByCardId
    const cardTriggers = this.triggersByCardId.get(cardId);
    if (cardTriggers && cardTriggers.length > 0) {
      return cardTriggers[0].controllerId;
    }
    return undefined;
  }

  /**
   * Check intervening "if" condition for the trigger.
   * @param condition - The intervening if condition
   * @param event - The game event
   * @returns True if the condition passes or doesn't exist
   */
  private checkInterveningIfCondition(
    condition: EffectCondition | undefined,
    event: GameEvent
  ): boolean {
    if (!condition) {
      return true;
    }

    // Evaluate the condition based on game state
    // This is a simplified implementation - real implementation would
    // evaluate the condition string against the actual game state
    const conditionMet = event.metadata?.['interveningIfCondition'] as boolean | undefined;

    if (condition.type === 'if') {
      return conditionMet !== false;
    } else if (condition.type === 'unless') {
      return conditionMet !== true;
    }

    return true;
  }

  /**
   * Register a controller-agnostic trigger (triggers from any controller's cards).
   */
  private registerControllerAgnosticTrigger(trigger: RegisteredTrigger): void {
    // Store in a separate map for controller-agnostic triggers
    // These are already in triggersByCondition, but we need additional
    // handling when checking triggers
  }

  /**
   * Set the stack adder function for automatically adding abilities to the stack.
   * @param adder - Function to call when abilities should be added to the stack
   */
  setStackAdder(adder: (item: TriggeredAbilityInstance) => void): void {
    this.stackAdder = adder;
  }

  /**
   * Get the count of registered triggers.
   */
  getTriggerCount(): number {
    let count = 0;
    for (const triggers of this.triggersByCondition.values()) {
      count += triggers.length;
    }
    return count;
  }

  /**
   * Get all triggers for a specific card.
   */
  getTriggersForCard(cardId: string): TriggeredAbilityInstance[] {
    const cardTriggers = this.triggersByCardId.get(cardId);
    if (!cardTriggers) {
      return [];
    }

    return cardTriggers.map(trigger => ({
      ability: trigger.ability,
      sourceCardId: trigger.sourceCardId,
      controllerId: trigger.controllerId,
    }));
  }

  /**
   * Clear all registered triggers.
   */
  clear(): void {
    this.triggersByCondition.clear();
    this.triggersByCardId.clear();
    this.triggersByController.clear();
  }

  /**
   * Check if any triggers match a condition type (for optimization).
   */
  hasTriggersForCondition(condition: TriggerCondition): boolean {
    const triggers = this.triggersByCondition.get(condition);
    return triggers !== undefined && triggers.length > 0;
  }
}

// Export a singleton instance for easy use
export const triggeredAbilitiesEngine = new TriggeredAbilitiesEngine();

// ============================================================================
// Helper Functions for Creating Common Trigger Types
// ============================================================================

/**
 * Create an "Enters the Battlefield" (ETB) triggered ability
 */
export function createETBTrigger(
  sourceCardId: string,
  effects: TriggeredAbility['effects'],
  options: {
    text?: string;
    optional?: boolean;
    triggerSource?: TriggerSource;
  } = {}
): TriggeredAbility {
  return {
    id: `${sourceCardId}-etb`,
    sourceCardId,
    text: options.text ?? 'When this creature enters the battlefield...',
    type: 'Triggered' as any,
    trigger: TriggerCondition.EntersBattlefield,
    triggerSource: options.triggerSource ?? { self: true },
    effects,
    optional: options.optional,
  };
}

/**
 * Create a "Dies" triggered ability (when this creature dies)
 */
export function createDeathTrigger(
  sourceCardId: string,
  effects: TriggeredAbility['effects'],
  options: {
    text?: string;
    optional?: boolean;
    triggerSource?: TriggerSource;
  } = {}
): TriggeredAbility {
  return {
    id: `${sourceCardId}-death`,
    sourceCardId,
    text: options.text ?? 'When this creature dies...',
    type: 'Triggered' as any,
    trigger: TriggerCondition.Dies,
    triggerSource: options.triggerSource ?? { self: true },
    effects,
    optional: options.optional,
  };
}

/**
 * Create a "Leaves the Battlefield" triggered ability
 */
export function createLTBTrigger(
  sourceCardId: string,
  effects: TriggeredAbility['effects'],
  options: {
    text?: string;
    optional?: boolean;
    triggerSource?: TriggerSource;
  } = {}
): TriggeredAbility {
  return {
    id: `${sourceCardId}-ltb`,
    sourceCardId,
    text: options.text ?? 'When this permanent leaves the battlefield...',
    type: 'Triggered' as any,
    trigger: TriggerCondition.LeavesBattlefield,
    triggerSource: options.triggerSource ?? { self: true },
    effects,
    optional: options.optional,
  };
}

/**
 * Create an "Attacks" triggered ability
 */
export function createAttackTrigger(
  sourceCardId: string,
  effects: TriggeredAbility['effects'],
  options: {
    text?: string;
    optional?: boolean;
    attacksAlone?: boolean;
  } = {}
): TriggeredAbility {
  return {
    id: `${sourceCardId}-attack`,
    sourceCardId,
    text: options.text ?? 'Whenever this creature attacks...',
    type: 'Triggered' as any,
    trigger: options.attacksAlone ? TriggerCondition.AttacksAlone : TriggerCondition.Attacks,
    triggerSource: { self: true },
    effects,
    optional: options.optional,
  };
}

/**
 * Create a "Deals Combat Damage to Player" triggered ability
 */
export function createCombatDamageTrigger(
  sourceCardId: string,
  effects: TriggeredAbility['effects'],
  options: {
    text?: string;
    optional?: boolean;
    toPlayerOnly?: boolean;
  } = {}
): TriggeredAbility {
  return {
    id: `${sourceCardId}-combat-damage`,
    sourceCardId,
    text: options.text ?? 'Whenever this creature deals combat damage to a player...',
    type: 'Triggered' as any,
    trigger: options.toPlayerOnly 
      ? TriggerCondition.DealsCombatDamageToPlayer 
      : TriggerCondition.DealsCombatDamage,
    triggerSource: { self: true },
    effects,
    optional: options.optional,
  };
}

/**
 * Create a "Beginning of Upkeep" triggered ability
 */
export function createUpkeepTrigger(
  sourceCardId: string,
  effects: TriggeredAbility['effects'],
  options: {
    text?: string;
    optional?: boolean;
    controller?: 'you' | 'opponent' | 'any';
  } = {}
): TriggeredAbility {
  return {
    id: `${sourceCardId}-upkeep`,
    sourceCardId,
    text: options.text ?? 'At the beginning of your upkeep...',
    type: 'Triggered' as any,
    trigger: TriggerCondition.BeginningOfUpkeep,
    triggerSource: options.controller ? { controller: options.controller } : undefined,
    effects,
    optional: options.optional,
  };
}

/**
 * Create an "End Step" triggered ability
 */
export function createEndStepTrigger(
  sourceCardId: string,
  effects: TriggeredAbility['effects'],
  options: {
    text?: string;
    optional?: boolean;
    controller?: 'you' | 'opponent' | 'any';
  } = {}
): TriggeredAbility {
  return {
    id: `${sourceCardId}-endstep`,
    sourceCardId,
    text: options.text ?? 'At the beginning of the end step...',
    type: 'Triggered' as any,
    trigger: TriggerCondition.BeginningOfEndStep,
    triggerSource: options.controller ? { controller: options.controller } : undefined,
    effects,
    optional: options.optional,
  };
}

/**
 * Create a "Whenever you cast a spell" triggered ability
 */
export function createSpellCastTrigger(
  sourceCardId: string,
  effects: TriggeredAbility['effects'],
  options: {
    text?: string;
    optional?: boolean;
    controller?: 'you' | 'opponent' | 'any';
    cardTypes?: CardType[];
  } = {}
): TriggeredAbility {
  return {
    id: `${sourceCardId}-spellcast`,
    sourceCardId,
    text: options.text ?? 'Whenever you cast a spell...',
    type: 'Triggered' as any,
    trigger: TriggerCondition.SpellCast,
    triggerSource: {
      controller: options.controller ?? 'you',
      cardTypes: options.cardTypes,
    },
    effects,
    optional: options.optional,
  };
}

/**
 * Create a "Whenever a creature you control dies" triggered ability
 */
export function createCreatureDeathTrigger(
  sourceCardId: string,
  effects: TriggeredAbility['effects'],
  options: {
    text?: string;
    optional?: boolean;
    controller?: 'you' | 'opponent' | 'any';
    subtypes?: string[];
  } = {}
): TriggeredAbility {
  return {
    id: `${sourceCardId}-creature-death`,
    sourceCardId,
    text: options.text ?? 'Whenever a creature you control dies...',
    type: 'Triggered' as any,
    trigger: TriggerCondition.CreatureYouControlDies,
    triggerSource: {
      controller: options.controller ?? 'you',
      cardTypes: [CardType.Creature],
      subtypes: options.subtypes,
    },
    effects,
    optional: options.optional,
  };
}

/**
 * Create a "Whenever you gain life" triggered ability
 */
export function createLifeGainTrigger(
  sourceCardId: string,
  effects: TriggeredAbility['effects'],
  options: {
    text?: string;
    optional?: boolean;
  } = {}
): TriggeredAbility {
  return {
    id: `${sourceCardId}-lifegain`,
    sourceCardId,
    text: options.text ?? 'Whenever you gain life...',
    type: 'Triggered' as any,
    trigger: TriggerCondition.GainsLife,
    triggerSource: { controller: 'you' },
    effects,
    optional: options.optional,
  };
}

/**
 * Create a "Whenever you draw a card" triggered ability
 */
export function createDrawTrigger(
  sourceCardId: string,
  effects: TriggeredAbility['effects'],
  options: {
    text?: string;
    optional?: boolean;
    controller?: 'you' | 'opponent' | 'any';
  } = {}
): TriggeredAbility {
  return {
    id: `${sourceCardId}-draw`,
    sourceCardId,
    text: options.text ?? 'Whenever you draw a card...',
    type: 'Triggered' as any,
    trigger: TriggerCondition.DrawsCard,
    triggerSource: { controller: options.controller ?? 'you' },
    effects,
    optional: options.optional,
  };
}

/**
 * Create a "Landfall" triggered ability (whenever a land enters)
 */
export function createLandfallTrigger(
  sourceCardId: string,
  effects: TriggeredAbility['effects'],
  options: {
    text?: string;
    optional?: boolean;
    controller?: 'you' | 'opponent' | 'any';
  } = {}
): TriggeredAbility {
  return {
    id: `${sourceCardId}-landfall`,
    sourceCardId,
    text: options.text ?? 'Landfall - Whenever a land enters the battlefield under your control...',
    type: 'Triggered' as any,
    trigger: TriggerCondition.LandPlayed,
    triggerSource: { controller: options.controller ?? 'you' },
    effects,
    optional: options.optional,
  };
}

// ============================================================================
// Game Event Creation Helpers
// ============================================================================

/**
 * Create an ETB (enters the battlefield) game event
 */
export function createETBEvent(
  cardId: string,
  playerId: string,
  metadata?: Record<string, unknown>
): GameEvent {
  return {
    type: TriggerCondition.EntersBattlefield,
    sourceCardId: cardId,
    sourcePlayerId: playerId,
    metadata,
  };
}

/**
 * Create a death game event
 */
export function createDeathEvent(
  cardId: string,
  playerId: string,
  metadata?: Record<string, unknown>
): GameEvent {
  return {
    type: TriggerCondition.Dies,
    sourceCardId: cardId,
    sourcePlayerId: playerId,
    metadata,
  };
}

/**
 * Create an attack declaration game event
 */
export function createAttackEvent(
  attackerId: string,
  attackerControllerId: string,
  defenderId: string,
  metadata?: Record<string, unknown>
): GameEvent {
  return {
    type: TriggerCondition.Attacks,
    sourceCardId: attackerId,
    sourcePlayerId: attackerControllerId,
    targetPlayerId: defenderId,
    metadata,
  };
}

/**
 * Create a combat damage to player game event
 */
export function createCombatDamageEvent(
  sourceCardId: string,
  sourcePlayerId: string,
  targetPlayerId: string,
  damageAmount: number,
  metadata?: Record<string, unknown>
): GameEvent {
  return {
    type: TriggerCondition.DealsCombatDamageToPlayer,
    sourceCardId,
    sourcePlayerId,
    targetPlayerId,
    value: damageAmount,
    metadata,
  };
}

/**
 * Create a spell cast game event
 */
export function createSpellCastEvent(
  spellCardId: string,
  casterId: string,
  cardTypes: CardType[],
  metadata?: Record<string, unknown>
): GameEvent {
  return {
    type: TriggerCondition.SpellCast,
    sourceCardId: spellCardId,
    sourcePlayerId: casterId,
    metadata: {
      ...metadata,
      cardTypes,
    },
  };
}

/**
 * Create a life gain game event
 */
export function createLifeGainEvent(
  playerId: string,
  amount: number,
  sourceCardId?: string,
  metadata?: Record<string, unknown>
): GameEvent {
  return {
    type: TriggerCondition.GainsLife,
    sourceCardId,
    sourcePlayerId: playerId,
    value: amount,
    metadata,
  };
}

/**
 * Create a draw card game event
 */
export function createDrawEvent(
  playerId: string,
  cardId?: string,
  metadata?: Record<string, unknown>
): GameEvent {
  return {
    type: TriggerCondition.DrawsCard,
    sourceCardId: cardId,
    sourcePlayerId: playerId,
    metadata,
  };
}

/**
 * Create a beginning of upkeep game event
 */
export function createUpkeepEvent(
  playerId: string,
  metadata?: Record<string, unknown>
): GameEvent {
  return {
    type: TriggerCondition.BeginningOfUpkeep,
    sourcePlayerId: playerId,
    metadata,
  };
}

/**
 * Create a beginning of end step game event
 */
export function createEndStepEvent(
  playerId: string,
  metadata?: Record<string, unknown>
): GameEvent {
  return {
    type: TriggerCondition.BeginningOfEndStep,
    sourcePlayerId: playerId,
    metadata,
  };
}
