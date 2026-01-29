/**
 * Effect Executor - Central effect resolution system for Magic: The Gathering
 *
 * Handles execution of all game effects including damage, destruction, card drawing,
 * mana manipulation, and creature manipulation.
 */

import {
  Effect,
  EffectType,
  EffectDuration,
  TargetType,
  TargetSpecification,
  TargetRestriction,
} from '../../types/abilities';
import { CardInstance, Card, Counter, CounterType } from '../../types/card';
import { ManaColor, ManaCost, ManaPool } from '../../types/mana';
import { Zone } from '../../types/game';
import { usePlayerStore } from '../../store/playerStore';
import { useBattlefieldStore } from '../../store/battlefieldStore';
import { useGameStore } from '../../store/gameStore';

/**
 * Result object for effect execution
 */
export interface EffectResult {
  success: boolean;
  message?: string;
  targetsAffected?: string[];
  valueGenerated?: number | string;
  error?: string;
}

/**
 * Extended effect result with additional metadata
 */
export interface ExtendedEffectResult extends EffectResult {
  effectId?: string;
  duration?: EffectDuration;
  timestamp?: number;
}

/**
 * Validates if a target matches the target specification
 */
function validateTarget(
  targetId: string,
  targetType: TargetType,
  restrictions: TargetRestriction,
  controller: string
): boolean {
  // Validate controller restriction
  if (restrictions.controller) {
    switch (restrictions.controller) {
      case 'you':
        // Target must be controlled by the effect controller
        break;
      case 'opponent':
        // Target must be controlled by an opponent
        break;
      case 'any':
        // No restriction
        break;
    }
  }

  // Validate target type based on targetId format and available stores
  const battlefieldStore = useBattlefieldStore.getState();
  const playerStore = usePlayerStore.getState();

  switch (targetType) {
    case TargetType.Player:
      // Check if targetId matches a player
      const player = playerStore.getPlayer(targetId);
      if (!player) return false;
      break;

    case TargetType.Creature:
    case TargetType.Permanent:
      // Check if targetId is a permanent on the battlefield
      const permanent = battlefieldStore.getPermanent(targetId);
      if (!permanent) return false;
      break;

    case TargetType.Spell:
      // Check if targetId is a spell on the stack
      const gameStore = useGameStore.getState();
      const stackItem = gameStore.stack.find(
        (item) => 'id' in item && item.id === targetId
      );
      if (!stackItem) return false;
      break;

    case TargetType.Card:
      // Target could be in any zone
      break;

    case TargetType.Ability:
      // Target could be an ability on the stack
      break;
  }

  // Additional restrictions based on card properties
  if (restrictions.cardTypes) {
    const permanent = battlefieldStore.getPermanent(targetId);
    if (permanent) {
      const card = permanent.card;
      const hasMatchingType = restrictions.cardTypes.some((type) =>
        card.types.includes(type)
      );
      if (!hasMatchingType) return false;
    }
  }

  if (restrictions.colors) {
    const permanent = battlefieldStore.getPermanent(targetId);
    if (permanent) {
      const card = permanent.card;
      const hasMatchingColor = restrictions.colors.some((color) =>
        card.colorIdentity.has(color)
      );
      if (!hasMatchingColor) return false;
    }
  }

  if (restrictions.isTapped !== undefined) {
    const permanent = battlefieldStore.getPermanent(targetId);
    if (permanent && permanent.isTapped !== restrictions.isTapped) return false;
  }

  return true;
}

/**
 * Gets all valid targets based on target specification
 */
function getValidTargets(
  targetSpec: TargetSpecification,
  controller: string,
  sourceInstance: CardInstance
): string[] {
  const battlefieldStore = useBattlefieldStore.getState();
  const playerStore = usePlayerStore.getState();
  const gameStore = useGameStore.getState();

  const validTargets: string[] = [];

  switch (targetSpec.type) {
    case TargetType.Player:
      // All players are potential targets
      Object.keys(playerStore.players).forEach((playerId) => {
        if (
          validateTarget(
            playerId,
            TargetType.Player,
            targetSpec.restrictions,
            controller
          )
        ) {
          validTargets.push(playerId);
        }
      });
      break;

    case TargetType.Creature:
    case TargetType.Permanent:
      // All permanents are potential targets
      const permanentsMap = battlefieldStore.permanents;
      Object.values(permanentsMap).forEach((permanents: CardInstance[]) => {
        permanents.forEach((permanent: CardInstance) => {
          if (
            targetSpec.type === TargetType.Creature &&
            !permanent.card.types.includes('Creature' as any)
          ) {
            return;
          }
          if (
            validateTarget(
              permanent.instanceId,
              targetSpec.type,
              targetSpec.restrictions,
              controller
            )
          ) {
            validTargets.push(permanent.instanceId);
          }
        });
      });
      break;

    case TargetType.Spell:
      // Spells on the stack
      gameStore.stack.forEach((item: any) => {
        if ('id' in item) {
          if (
            validateTarget(
              item.id,
              TargetType.Spell,
              targetSpec.restrictions,
              controller
            )
          ) {
            validTargets.push(item.id);
          }
        }
      });
      break;

    case TargetType.Card:
      // Cards in any zone
      Object.values(playerStore.players).forEach((player: any) => {
        [
          ...player.hand,
          ...player.library,
          ...player.graveyard,
          ...player.exile,
        ].forEach((card) => {
          if (
            validateTarget(
              card.instanceId,
              TargetType.Card,
              targetSpec.restrictions,
              controller
            )
          ) {
            validTargets.push(card.instanceId);
          }
        });
      });
      break;

    case TargetType.Ability:
      // Abilities on the stack
      gameStore.stack.forEach((item) => {
        if (item.type === 'ability' && 'id' in item) {
          if (
            validateTarget(
              item.id,
              TargetType.Ability,
              targetSpec.restrictions,
              controller
            )
          ) {
            validTargets.push(item.id);
          }
        }
      });
      break;
  }

  return validTargets;
}

/**
 * Handler for Damage effect - deals damage to creatures or players
 */
function handleDamage(
  effect: Effect,
  source: CardInstance,
  targets: string[],
  controller: string
): EffectResult {
  const amount = typeof effect.value === 'number' ? effect.value : 1;
  const playerStore = usePlayerStore.getState();
  const battlefieldStore = useBattlefieldStore.getState();
  const affectedTargets: string[] = [];

  // Check if this is combat damage or spell damage
  const isCombatDamage = false; // Default to spell damage unless specified

  // Apply damage to each target
  for (const targetId of targets) {
    // Check if target is a player
    const player = playerStore.getPlayer(targetId);
    if (player) {
      playerStore.updateLife(targetId, -amount);
      affectedTargets.push(targetId);
      continue;
    }

    // Check if target is a permanent
    const permanent = battlefieldStore.getPermanent(targetId);
    if (permanent) {
      // Find which player controls this permanent
      const ownerId = permanent.controllerId;

      // Apply damage to the permanent
      const newDamage = permanent.damage + amount;

      // Update permanent damage
      battlefieldStore.permanents[ownerId] = battlefieldStore.permanents[
        ownerId
      ]?.map((card: CardInstance) =>
        card.instanceId === permanent.instanceId
          ? { ...card, damage: newDamage, markedDamage: newDamage }
          : card
      );

      // Check for destruction due to damage
      // Note: Actual destruction check should happen in the cleanup phase
      affectedTargets.push(targetId);
    }
  }

  return {
    success: affectedTargets.length > 0,
    message: `Dealt ${amount} damage to ${affectedTargets.length} target(s)`,
    targetsAffected: affectedTargets,
  };
}

/**
 * Handler for Destroy effect - destroys permanent cards
 */
function handleDestroy(
  effect: Effect,
  source: CardInstance,
  targets: string[],
  controller: string
): EffectResult {
  const battlefieldStore = useBattlefieldStore.getState();
  const playerStore = usePlayerStore.getState();
  const affectedTargets: string[] = [];

  for (const targetId of targets) {
    const permanent = battlefieldStore.getPermanent(targetId);
    if (!permanent) continue;

    const ownerId = permanent.controllerId;

    // Remove from battlefield and add to graveyard
    battlefieldStore.removePermanent(ownerId, targetId);

    // Find the card in player's data and move to graveyard
    playerStore.moveCard(ownerId, targetId, Zone.Battlefield, Zone.Graveyard);

    affectedTargets.push(targetId);
  }

  return {
    success: affectedTargets.length > 0,
    message: `Destroyed ${affectedTargets.length} permanent(s)`,
    targetsAffected: affectedTargets,
  };
}

/**
 * Handler for Exile effect - exiles cards from any zone
 */
function handleExile(
  effect: Effect,
  source: CardInstance,
  targets: string[],
  controller: string
): EffectResult {
  const playerStore = usePlayerStore.getState();
  const battlefieldStore = useBattlefieldStore.getState();
  const affectedTargets: string[] = [];

  for (const targetId of targets) {
    // Check battlefield first
    let moved = false;
    const permanents = battlefieldStore.permanents;
    for (const [playerId, cards] of Object.entries(permanents)) {
      const card = cards.find((c: CardInstance) => c.instanceId === targetId);
      if (card) {
        battlefieldStore.removePermanent(playerId, targetId);
        playerStore.moveCard(playerId, targetId, Zone.Battlefield, Zone.Exile);
        affectedTargets.push(targetId);
        moved = true;
        break;
      }
    }

    if (moved) continue;

    // Check player's zones
    const player = playerStore.getPlayer(controller);
    if (player) {
      // Check hand
      const handIndex = player.hand.findIndex((c: CardInstance) => c.instanceId === targetId);
      if (handIndex >= 0) {
        playerStore.moveCard(controller, targetId, Zone.Hand, Zone.Exile);
        affectedTargets.push(targetId);
        continue;
      }

      // Check graveyard
      const graveyardIndex = player.graveyard.findIndex(
        (c: CardInstance) => c.instanceId === targetId
      );
      if (graveyardIndex >= 0) {
        playerStore.moveCard(controller, targetId, Zone.Graveyard, Zone.Exile);
        affectedTargets.push(targetId);
        continue;
      }

      // Check library
      const libraryIndex = player.library.findIndex(
        (c: CardInstance) => c.instanceId === targetId
      );
      if (libraryIndex >= 0) {
        playerStore.moveCard(controller, targetId, Zone.Library, Zone.Exile);
        affectedTargets.push(targetId);
        continue;
      }
    }
  }

  return {
    success: affectedTargets.length > 0,
    message: `Exiled ${affectedTargets.length} card(s)`,
    targetsAffected: affectedTargets,
  };
}

/**
 * Handler for DrawCards effect - draws cards from library to hand
 */
function handleDrawCards(
  effect: Effect,
  source: CardInstance,
  targets: string[],
  controller: string
): EffectResult {
  const amount = typeof effect.value === 'number' ? effect.value : 1;
  const playerStore = usePlayerStore.getState();
  const affectedPlayers: string[] = [];

  // If no specific target, draw for controller
  const targetPlayers = targets.length > 0 ? targets : [controller];

  for (const playerId of targetPlayers) {
    const drawnCards: CardInstance[] = [];

    for (let i = 0; i < amount; i++) {
      const drawnCard = playerStore.drawCard(playerId);
      if (drawnCard) {
        drawnCards.push(drawnCard);
      } else {
        // Player has no more cards - handle game loss or just stop drawing
        break;
      }
    }

    if (drawnCards.length > 0) {
      affectedPlayers.push(playerId);
    }
  }

  return {
    success: affectedPlayers.length > 0,
    message: `Drew ${amount} card(s) for ${affectedPlayers.length} player(s)`,
    targetsAffected: affectedPlayers,
    valueGenerated: amount,
  };
}

/**
 * Handler for GainLife effect - increases player's life total
 */
function handleGainLife(
  effect: Effect,
  source: CardInstance,
  targets: string[],
  controller: string
): EffectResult {
  const amount = typeof effect.value === 'number' ? effect.value : 1;
  const playerStore = usePlayerStore.getState();
  const affectedPlayers: string[] = [];

  // If no specific target, gain life for controller
  const targetPlayers = targets.length > 0 ? targets : [controller];

  for (const playerId of targetPlayers) {
    playerStore.updateLife(playerId, amount);
    affectedPlayers.push(playerId);
  }

  return {
    success: affectedPlayers.length > 0,
    message: `Gained ${amount} life for ${affectedPlayers.length} player(s)`,
    targetsAffected: affectedPlayers,
    valueGenerated: amount,
  };
}

/**
 * Handler for LoseLife effect - decreases player's life total
 */
function handleLoseLife(
  effect: Effect,
  source: CardInstance,
  targets: string[],
  controller: string
): EffectResult {
  const amount = typeof effect.value === 'number' ? effect.value : 1;
  const playerStore = usePlayerStore.getState();
  const affectedPlayers: string[] = [];

  // If no specific target, lose life for controller
  const targetPlayers = targets.length > 0 ? targets : [controller];

  for (const playerId of targetPlayers) {
    playerStore.updateLife(playerId, -amount);
    affectedPlayers.push(playerId);
  }

  return {
    success: affectedPlayers.length > 0,
    message: `Lost ${amount} life for ${affectedPlayers.length} player(s)`,
    targetsAffected: affectedPlayers,
    valueGenerated: amount,
  };
}

/**
 * Handler for AddMana effect - adds mana to player's mana pool
 */
function handleAddMana(
  effect: Effect,
  source: CardInstance,
  targets: string[],
  controller: string
): EffectResult {
  const playerStore = usePlayerStore.getState();
  const affectedPlayers: string[] = [];

  // Parse mana value - could be a specific color or amount
  const manaValue = effect.value;

  // If no specific target, add mana for controller
  const targetPlayers = targets.length > 0 ? targets : [controller];

  for (const playerId of targetPlayers) {
    if (typeof manaValue === 'string') {
      // Handle mana color specification
      const color = manaValue as ManaColor;
      playerStore.addMana(playerId, color, 1);
    } else if (typeof manaValue === 'number') {
      // Generic mana - add as colorless
      playerStore.addMana(playerId, ManaColor.Colorless, manaValue);
    } else {
      // Default to colorless
      playerStore.addMana(playerId, ManaColor.Colorless, 1);
    }
    affectedPlayers.push(playerId);
  }

  return {
    success: affectedPlayers.length > 0,
    message: `Added mana to ${affectedPlayers.length} player(s)`,
    targetsAffected: affectedPlayers,
  };
}

/**
 * Handler for CreateToken effect - creates token creatures
 */
function handleCreateToken(
  effect: Effect,
  source: CardInstance,
  targets: string[],
  controller: string
): EffectResult {
  const battlefieldStore = useBattlefieldStore.getState();
  const playerStore = usePlayerStore.getState();

  // Parse token specification from effect value
  const tokenSpec = effect.value;

  // Default token values
  let tokenPower = 1;
  let tokenToughness = 1;
  let tokenName = 'Token';
  let tokenSubtypes: string[] = [];

  if (typeof tokenSpec === 'object' && tokenSpec !== null) {
    tokenPower = (tokenSpec as any).power ?? 1;
    tokenToughness = (tokenSpec as any).toughness ?? 1;
    tokenName = (tokenSpec as any).name ?? 'Token';
    tokenSubtypes = (tokenSpec as any).subtypes ?? [];
  } else if (typeof tokenSpec === 'string') {
    tokenName = tokenSpec;
  }

  // Create token card instance
  const tokenInstance: CardInstance = {
    instanceId: `token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    card: {
      id: `token_${tokenName.replace(/\s+/g, '_').toLowerCase()}`,
      name: tokenName,
      manaCost: null,
      colorIdentity: new Set(),
      types: ['Creature'],
      supertypes: [],
      subtypes: tokenSubtypes,
      text: '',
      flavorText: null,
      rarity: 'Common' as any,
      power: tokenPower,
      toughness: tokenToughness,
    } as any,
    controllerId: controller,
    ownerId: controller,
    isTapped: false,
    isFlipped: false,
    isFaceDown: false,
    isPhasedOut: false,
    counters: [],
    attachedTo: null,
    attachments: [],
    damage: 0,
    markedDamage: 0,
    summoningSickness: false,
    isToken: true,
    isCommander: false,
    modifiedPower: null,
    modifiedToughness: null,
  };

  // Add token to battlefield
  battlefieldStore.addPermanent(controller, tokenInstance);

  // Also add to player's battlefield array
  playerStore.moveCard(controller, tokenInstance.instanceId, Zone.Hand, Zone.Battlefield);

  return {
    success: true,
    message: `Created ${tokenName} token (${tokenPower}/${tokenToughness})`,
    targetsAffected: [tokenInstance.instanceId],
  };
}

/**
 * Handler for Tap effect - taps permanents
 */
function handleTap(
  effect: Effect,
  source: CardInstance,
  targets: string[],
  controller: string
): EffectResult {
  const battlefieldStore = useBattlefieldStore.getState();
  const affectedTargets: string[] = [];

  for (const targetId of targets) {
    const permanent = battlefieldStore.getPermanent(targetId);
    if (permanent && !permanent.isTapped) {
      battlefieldStore.tapPermanent(targetId);
      affectedTargets.push(targetId);
    }
  }

  return {
    success: affectedTargets.length > 0,
    message: `Tapped ${affectedTargets.length} permanent(s)`,
    targetsAffected: affectedTargets,
  };
}

/**
 * Handler for Untap effect - untaps permanents
 */
function handleUntap(
  effect: Effect,
  source: CardInstance,
  targets: string[],
  controller: string
): EffectResult {
  const battlefieldStore = useBattlefieldStore.getState();
  const affectedTargets: string[] = [];

  for (const targetId of targets) {
    const permanent = battlefieldStore.getPermanent(targetId);
    if (permanent && permanent.isTapped) {
      battlefieldStore.untapPermanent(targetId);
      affectedTargets.push(targetId);
    }
  }

  return {
    success: affectedTargets.length > 0,
    message: `Untapped ${affectedTargets.length} permanent(s)`,
    targetsAffected: affectedTargets,
  };
}

/**
 * Handler for ModifyPowerToughness effect - buffs or debuffs creatures
 */
function handleModifyPowerToughness(
  effect: Effect,
  source: CardInstance,
  targets: string[],
  controller: string
): EffectResult {
  const battlefieldStore = useBattlefieldStore.getState();
  const affectedTargets: string[] = [];

  // Parse modification values
  const modValue = effect.value;

  let powerMod = 0;
  let toughnessMod = 0;
  let setPower: number | null = null;
  let setToughness: number | null = null;

  if (typeof modValue === 'object' && modValue !== null) {
    powerMod = (modValue as any).power ?? 0;
    toughnessMod = (modValue as any).toughness ?? 0;
    setPower = (modValue as any).setPower ?? null;
    setToughness = (modValue as any).setToughness ?? null;
  } else if (typeof modValue === 'number') {
    powerMod = modValue;
    toughnessMod = modValue;
  }

  for (const targetId of targets) {
    const permanent = battlefieldStore.getPermanent(targetId);
    if (!permanent) continue;

    const ownerId = permanent.controllerId;
    const card = permanent.card;

    // Check if it's a creature
    if (!('power' in card && 'toughness' in card)) continue;

    const newPower =
      setPower !== null ? setPower : (card.power as number) + powerMod;
    const newToughness =
      setToughness !== null ? setToughness : (card.toughness as number) + toughnessMod;

    // Update the permanent
    battlefieldStore.permanents[ownerId] = battlefieldStore.permanents[
      ownerId
    ]?.map((p: CardInstance) =>
      p.instanceId === permanent.instanceId
        ? {
            ...p,
            modifiedPower: newPower,
            modifiedToughness: newToughness,
          }
        : p
    );

    affectedTargets.push(targetId);
  }

  return {
    success: affectedTargets.length > 0,
    message: `Modified power/toughness of ${affectedTargets.length} creature(s)`,
    targetsAffected: affectedTargets,
  };
}

/**
 * Handler for Counter effect - counters spells or abilities on the stack
 */
function handleCounter(
  effect: Effect,
  source: CardInstance,
  targets: string[],
  controller: string
): EffectResult {
  const gameStore = useGameStore.getState();
  const playerStore = usePlayerStore.getState();
  const affectedTargets: string[] = [];

  // Remove from stack and return to appropriate zone
  const newStack = gameStore.stack.filter((item: any) => {
    if (!('id' in item) || !targets.includes(item.id)) return true;

    // Found an item to counter
    affectedTargets.push(item.id);

    // Return to owner's hand (for spells) or handle appropriately
    if (item.type === 'spell') {
      playerStore.moveCard(
        item.controllerId,
        item.cardInstance.instanceId,
        Zone.Stack,
        Zone.Hand
      );
    } else if (item.type === 'ability') {
      // Abilities typically just fizzle
      // Could implement additional handling if needed
    }

    return false; // Remove from stack
  });

  // Update stack
  useGameStore.setState({ stack: newStack });

  return {
    success: affectedTargets.length > 0,
    message: `Countered ${affectedTargets.length} spell(s)/ability(ies)`,
    targetsAffected: affectedTargets,
  };
}

/**
 * Handler for ReturnToHand effect - bounces cards to owner's hand
 */
function handleReturnToHand(
  effect: Effect,
  source: CardInstance,
  targets: string[],
  controller: string
): EffectResult {
  const battlefieldStore = useBattlefieldStore.getState();
  const playerStore = usePlayerStore.getState();
  const affectedTargets: string[] = [];

  for (const targetId of targets) {
    const permanent = battlefieldStore.getPermanent(targetId);
    if (!permanent) continue;

    const ownerId = permanent.ownerId;
    battlefieldStore.removePermanent(permanent.controllerId, targetId);
    playerStore.moveCard(ownerId, targetId, Zone.Battlefield, Zone.Hand);
    affectedTargets.push(targetId);
  }

  return {
    success: affectedTargets.length > 0,
    message: `Returned ${affectedTargets.length} card(s) to hand`,
    targetsAffected: affectedTargets,
  };
}

/**
 * Handler for DiscardCards effect - forces discard
 */
function handleDiscardCards(
  effect: Effect,
  source: CardInstance,
  targets: string[],
  controller: string
): EffectResult {
  const amount = typeof effect.value === 'number' ? effect.value : 1;
  const playerStore = usePlayerStore.getState();
  const affectedPlayers: string[] = [];

  const targetPlayers = targets.length > 0 ? targets : [controller];

  for (const playerId of targetPlayers) {
    const player = playerStore.getPlayer(playerId);
    if (!player || player.hand.length === 0) continue;

    const cardsToDiscard = Math.min(amount, player.hand.length);
    for (let i = 0; i < cardsToDiscard; i++) {
      // Discard from the end of hand (in real game, player would choose)
      if (player.hand.length > 0) {
        const cardToDiscard = player.hand[player.hand.length - 1];
        playerStore.discardCard(playerId, cardToDiscard.instanceId);
      }
    }
    affectedPlayers.push(playerId);
  }

  return {
    success: affectedPlayers.length > 0,
    message: `Discarded ${amount} card(s) for ${affectedPlayers.length} player(s)`,
    targetsAffected: affectedPlayers,
    valueGenerated: amount,
  };
}

/**
 * Handler for AddCounters effect - adds counters to permanents
 */
function handleAddCounters(
  effect: Effect,
  source: CardInstance,
  targets: string[],
  controller: string
): EffectResult {
  const battlefieldStore = useBattlefieldStore.getState();
  const affectedTargets: string[] = [];

  // Parse counter info from effect value
  let counterType = '+1/+1';
  let amount = 1;

  if (typeof effect.value === 'object' && effect.value !== null) {
    counterType = (effect.value as any).type ?? '+1/+1';
    amount = (effect.value as any).amount ?? 1;
  } else if (typeof effect.value === 'number') {
    amount = effect.value;
  } else if (typeof effect.value === 'string') {
    counterType = effect.value;
  }

  for (const targetId of targets) {
    const permanent = battlefieldStore.getPermanent(targetId);
    if (!permanent) continue;

    // Find existing counter or add new one
    const existingCounter = permanent.counters.find((c) => c.type === counterType);
    if (existingCounter) {
      existingCounter.amount += amount;
    } else {
      permanent.counters.push({ type: counterType as any, amount });
    }

    affectedTargets.push(targetId);
  }

  return {
    success: affectedTargets.length > 0,
    message: `Added ${amount} ${counterType} counter(s) to ${affectedTargets.length} permanent(s)`,
    targetsAffected: affectedTargets,
    valueGenerated: amount,
  };
}

/**
 * Handler for RemoveCounters effect - removes counters from permanents
 */
function handleRemoveCounters(
  effect: Effect,
  source: CardInstance,
  targets: string[],
  controller: string
): EffectResult {
  const battlefieldStore = useBattlefieldStore.getState();
  const affectedTargets: string[] = [];

  let counterType = '+1/+1';
  let amount = 1;

  if (typeof effect.value === 'object' && effect.value !== null) {
    counterType = (effect.value as any).type ?? '+1/+1';
    amount = (effect.value as any).amount ?? 1;
  } else if (typeof effect.value === 'number') {
    amount = effect.value;
  }

  for (const targetId of targets) {
    const permanent = battlefieldStore.getPermanent(targetId);
    if (!permanent) continue;

    const counterIndex = permanent.counters.findIndex((c) => c.type === counterType);
    if (counterIndex === -1) continue;

    const counter = permanent.counters[counterIndex];
    counter.amount -= amount;

    if (counter.amount <= 0) {
      permanent.counters.splice(counterIndex, 1);
    }

    affectedTargets.push(targetId);
  }

  return {
    success: affectedTargets.length > 0,
    message: `Removed ${amount} ${counterType} counter(s) from ${affectedTargets.length} permanent(s)`,
    targetsAffected: affectedTargets,
  };
}

/**
 * Handler for Sacrifice effect - forces sacrifice
 */
function handleSacrifice(
  effect: Effect,
  source: CardInstance,
  targets: string[],
  controller: string
): EffectResult {
  const battlefieldStore = useBattlefieldStore.getState();
  const playerStore = usePlayerStore.getState();
  const affectedTargets: string[] = [];

  for (const targetId of targets) {
    const permanent = battlefieldStore.getPermanent(targetId);
    if (!permanent) continue;

    const ownerId = permanent.controllerId;
    battlefieldStore.removePermanent(ownerId, targetId);
    playerStore.moveCard(ownerId, targetId, Zone.Battlefield, Zone.Graveyard);
    affectedTargets.push(targetId);
  }

  return {
    success: affectedTargets.length > 0,
    message: `Sacrificed ${affectedTargets.length} permanent(s)`,
    targetsAffected: affectedTargets,
  };
}

/**
 * Handler for Mill effect - puts cards from library into graveyard
 */
function handleMill(
  effect: Effect,
  source: CardInstance,
  targets: string[],
  controller: string
): EffectResult {
  const amount = typeof effect.value === 'number' ? effect.value : 1;
  const playerStore = usePlayerStore.getState();
  const affectedPlayers: string[] = [];

  const targetPlayers = targets.length > 0 ? targets : [controller];

  for (const playerId of targetPlayers) {
    const player = playerStore.getPlayer(playerId);
    if (!player) continue;

    const toMill = Math.min(amount, player.library.length);
    for (let i = 0; i < toMill; i++) {
      // Mill from top of library
      if (player.library.length > 0) {
        const topCard = player.library[0];
        playerStore.moveCard(playerId, topCard.instanceId, Zone.Library, Zone.Graveyard);
      }
    }
    affectedPlayers.push(playerId);
  }

  return {
    success: affectedPlayers.length > 0,
    message: `Milled ${amount} card(s) for ${affectedPlayers.length} player(s)`,
    targetsAffected: affectedPlayers,
    valueGenerated: amount,
  };
}

/**
 * Handler for Scry effect - look at top cards and reorder/put on bottom
 */
function handleScry(
  effect: Effect,
  source: CardInstance,
  targets: string[],
  controller: string
): EffectResult {
  const amount = typeof effect.value === 'number' ? effect.value : 1;
  const playerStore = usePlayerStore.getState();

  const player = playerStore.getPlayer(controller);
  if (!player) {
    return { success: false, error: 'Player not found' };
  }

  // In a real implementation, this would show cards to player and let them choose
  // For now, we just mark the scry as having happened
  return {
    success: true,
    message: `Scry ${amount}`,
    targetsAffected: [controller],
    valueGenerated: amount,
  };
}

/**
 * Handler for Fight effect - two creatures deal damage to each other
 */
function handleFight(
  effect: Effect,
  source: CardInstance,
  targets: string[],
  controller: string
): EffectResult {
  const battlefieldStore = useBattlefieldStore.getState();

  if (targets.length < 2) {
    return { success: false, error: 'Fight requires two targets' };
  }

  const creature1 = battlefieldStore.getPermanent(targets[0]);
  const creature2 = battlefieldStore.getPermanent(targets[1]);

  if (!creature1 || !creature2) {
    return { success: false, error: 'One or both creatures not found' };
  }

  // Get powers
  const power1 = creature1.modifiedPower ?? ('power' in creature1.card ? creature1.card.power : 0);
  const power2 = creature2.modifiedPower ?? ('power' in creature2.card ? creature2.card.power : 0);

  // Deal damage to each other
  creature1.damage += power2;
  creature1.markedDamage += power2;
  creature2.damage += power1;
  creature2.markedDamage += power1;

  return {
    success: true,
    message: `${creature1.card.name} and ${creature2.card.name} fight`,
    targetsAffected: targets,
  };
}

/**
 * Handler for GrantAbility effect - gives keywords to creatures
 */
function handleGrantAbility(
  effect: Effect,
  source: CardInstance,
  targets: string[],
  controller: string
): EffectResult {
  const battlefieldStore = useBattlefieldStore.getState();
  const affectedTargets: string[] = [];

  const keyword = effect.value as string;

  for (const targetId of targets) {
    const permanent = battlefieldStore.getPermanent(targetId);
    if (!permanent) continue;

    // Add keyword to card's keywords if not already present
    if (!permanent.card.keywords) {
      permanent.card.keywords = [];
    }
    if (!permanent.card.keywords.includes(keyword as any)) {
      permanent.card.keywords.push(keyword as any);
    }

    affectedTargets.push(targetId);
  }

  return {
    success: affectedTargets.length > 0,
    message: `Granted ${keyword} to ${affectedTargets.length} creature(s)`,
    targetsAffected: affectedTargets,
  };
}

/**
 * Handler for Shuffle effect - shuffles a player's library
 * Note: Shuffle is typically done by modifying the library array directly
 */
function handleShuffle(
  effect: Effect,
  source: CardInstance,
  targets: string[],
  controller: string
): EffectResult {
  const playerStore = usePlayerStore.getState();
  const targetPlayers = targets.length > 0 ? targets : [controller];

  for (const playerId of targetPlayers) {
    const player = playerStore.getPlayer(playerId);
    if (player && player.library.length > 1) {
      // Fisher-Yates shuffle
      const library = [...player.library];
      for (let i = library.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [library[i], library[j]] = [library[j], library[i]];
      }
      // Note: In real implementation, this would update the store properly
    }
  }

  return {
    success: true,
    message: `Shuffled library for ${targetPlayers.length} player(s)`,
    targetsAffected: targetPlayers,
  };
}

/**
 * Handler for PutOnTopOfLibrary effect
 */
function handlePutOnTopOfLibrary(
  effect: Effect,
  source: CardInstance,
  targets: string[],
  controller: string
): EffectResult {
  const battlefieldStore = useBattlefieldStore.getState();
  const playerStore = usePlayerStore.getState();
  const affectedTargets: string[] = [];

  for (const targetId of targets) {
    const permanent = battlefieldStore.getPermanent(targetId);
    if (!permanent) continue;

    const ownerId = permanent.ownerId;
    battlefieldStore.removePermanent(permanent.controllerId, targetId);
    // Move to top of library
    const player = playerStore.getPlayer(ownerId);
    if (player) {
      player.library.unshift(permanent);
    }
    affectedTargets.push(targetId);
  }

  return {
    success: affectedTargets.length > 0,
    message: `Put ${affectedTargets.length} card(s) on top of library`,
    targetsAffected: affectedTargets,
  };
}

/**
 * Handler for PutOnBottomOfLibrary effect
 */
function handlePutOnBottomOfLibrary(
  effect: Effect,
  source: CardInstance,
  targets: string[],
  controller: string
): EffectResult {
  const battlefieldStore = useBattlefieldStore.getState();
  const playerStore = usePlayerStore.getState();
  const affectedTargets: string[] = [];

  for (const targetId of targets) {
    const permanent = battlefieldStore.getPermanent(targetId);
    if (!permanent) continue;

    const ownerId = permanent.ownerId;
    battlefieldStore.removePermanent(permanent.controllerId, targetId);
    // Move to bottom of library
    const player = playerStore.getPlayer(ownerId);
    if (player) {
      player.library.push(permanent);
    }
    affectedTargets.push(targetId);
  }

  return {
    success: affectedTargets.length > 0,
    message: `Put ${affectedTargets.length} card(s) on bottom of library`,
    targetsAffected: affectedTargets,
  };
}

/**
 * Handler for Investigate effect - creates a Clue token
 */
function handleInvestigate(
  effect: Effect,
  source: CardInstance,
  targets: string[],
  controller: string
): EffectResult {
  const battlefieldStore = useBattlefieldStore.getState();

  // Create Clue token
  const clueToken: CardInstance = {
    instanceId: `clue_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    card: {
      id: 'clue-token',
      name: 'Clue',
      manaCost: null,
      colorIdentity: new Set(),
      types: ['Artifact' as any],
      supertypes: [],
      subtypes: ['Clue'],
      text: '{2}, Sacrifice this artifact: Draw a card.',
      flavorText: null,
      rarity: 'Common' as any,
    } as any,
    controllerId: controller,
    ownerId: controller,
    isTapped: false,
    isFlipped: false,
    isFaceDown: false,
    isPhasedOut: false,
    counters: [],
    attachedTo: null,
    attachments: [],
    damage: 0,
    markedDamage: 0,
    summoningSickness: false,
    isToken: true,
    isCommander: false,
    modifiedPower: null,
    modifiedToughness: null,
  };

  battlefieldStore.addPermanent(controller, clueToken);

  return {
    success: true,
    message: 'Created a Clue token',
    targetsAffected: [clueToken.instanceId],
  };
}

/**
 * Handler for Proliferate effect - adds counters to any number of permanents/players
 */
function handleProliferate(
  effect: Effect,
  source: CardInstance,
  targets: string[],
  controller: string
): EffectResult {
  const battlefieldStore = useBattlefieldStore.getState();
  const playerStore = usePlayerStore.getState();
  const affectedTargets: string[] = [];

  // In a real implementation, player would choose which permanents/players to proliferate
  // For now, proliferate all permanents with counters controlled by the controller
  const permanents = battlefieldStore.permanents[controller] ?? [];
  
  for (const permanent of permanents) {
    if (permanent.counters.length > 0) {
      // Add one more of each counter type
      for (const counter of permanent.counters) {
        counter.amount += 1;
      }
      affectedTargets.push(permanent.instanceId);
    }
  }

  return {
    success: true,
    message: `Proliferated ${affectedTargets.length} permanent(s)`,
    targetsAffected: affectedTargets,
  };
}

/**
 * Main effect execution function
 * Dispatches to appropriate handler based on effect type
 */
export function executeEffect(
  effect: Effect,
  source: CardInstance,
  targets: string[],
  controller: string
): EffectResult {
  // Validate basic parameters
  if (!effect || !source || !controller) {
    return {
      success: false,
      error: 'Invalid effect execution parameters',
    };
  }

  // Handle effects with target specifications
  if (effect.target && targets.length === 0) {
    // Resolve targets based on specification
    const validTargets = getValidTargets(
      effect.target,
      controller,
      source
    );

    if (validTargets.length === 0) {
      return {
        success: false,
        error: 'No valid targets found for effect',
      };
    }

    // Use resolved targets
    targets = validTargets;
  }

  // Dispatch to appropriate handler
  try {
    switch (effect.type) {
      case EffectType.Damage:
        return handleDamage(effect, source, targets, controller);

      case EffectType.Destroy:
        return handleDestroy(effect, source, targets, controller);

      case EffectType.Exile:
        return handleExile(effect, source, targets, controller);

      case EffectType.ReturnToHand:
        return handleReturnToHand(effect, source, targets, controller);

      case EffectType.DrawCards:
        return handleDrawCards(effect, source, targets, controller);

      case EffectType.DiscardCards:
        return handleDiscardCards(effect, source, targets, controller);

      case EffectType.GainLife:
        return handleGainLife(effect, source, targets, controller);

      case EffectType.LoseLife:
        return handleLoseLife(effect, source, targets, controller);

      case EffectType.AddMana:
        return handleAddMana(effect, source, targets, controller);

      case EffectType.AddCounters:
        return handleAddCounters(effect, source, targets, controller);

      case EffectType.RemoveCounters:
        return handleRemoveCounters(effect, source, targets, controller);

      case EffectType.CreateToken:
        return handleCreateToken(effect, source, targets, controller);

      case EffectType.Tap:
        return handleTap(effect, source, targets, controller);

      case EffectType.Untap:
        return handleUntap(effect, source, targets, controller);

      case EffectType.ModifyPowerToughness:
        return handleModifyPowerToughness(effect, source, targets, controller);

      case EffectType.GrantAbility:
        return handleGrantAbility(effect, source, targets, controller);

      case EffectType.Shuffle:
        return handleShuffle(effect, source, targets, controller);

      case EffectType.Mill:
        return handleMill(effect, source, targets, controller);

      case EffectType.Scry:
        return handleScry(effect, source, targets, controller);

      case EffectType.Fight:
        return handleFight(effect, source, targets, controller);

      case EffectType.Counter:
        return handleCounter(effect, source, targets, controller);

      case EffectType.Sacrifice:
        return handleSacrifice(effect, source, targets, controller);

      case EffectType.PutOnTopOfLibrary:
        return handlePutOnTopOfLibrary(effect, source, targets, controller);

      case EffectType.PutOnBottomOfLibrary:
        return handlePutOnBottomOfLibrary(effect, source, targets, controller);

      case EffectType.Proliferate:
        return handleProliferate(effect, source, targets, controller);

      case EffectType.Investigate:
        return handleInvestigate(effect, source, targets, controller);

      default:
        return {
          success: false,
          error: `Unsupported effect type: ${effect.type}`,
        };
    }
  } catch (error) {
    return {
      success: false,
      error: `Error executing effect: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}

/**
 * Execute multiple effects in sequence
 */
export function executeEffects(
  effects: Effect[],
  source: CardInstance,
  targets: string[],
  controller: string
): ExtendedEffectResult[] {
  return effects.map((effect, index) => {
    const result = executeEffect(effect, source, targets, controller);
    return {
      ...result,
      effectId: `effect_${index}`,
      timestamp: Date.now(),
    };
  });
}

/**
 * Execute effect with duration handling
 * Returns information about the duration for tracking
 */
export function executeEffectWithDuration(
  effect: Effect,
  source: CardInstance,
  targets: string[],
  controller: string
): ExtendedEffectResult {
  const result = executeEffect(effect, source, targets, controller);

  // Track duration for effects that need it
  if (
    result.success &&
    effect.duration &&
    effect.duration !== EffectDuration.Permanent
  ) {
    // Duration effects need to be tracked and cleaned up at appropriate time
    // This would typically involve adding to a continuous effects tracker
    return {
      ...result,
      duration: effect.duration,
      timestamp: Date.now(),
    };
  }

  return {
    ...result,
    timestamp: Date.now(),
  };
}

/**
 * Check if an effect can be executed (validation only, no execution)
 */
export function canExecuteEffect(
  effect: Effect,
  source: CardInstance,
  targets: string[],
  controller: string
): { canExecute: boolean; reason?: string } {
  // Basic validation
  if (!effect || !source || !controller) {
    return { canExecute: false, reason: 'Invalid parameters' };
  }

  // Check target validity if specified
  if (effect.target && targets.length === 0) {
    const validTargets = getValidTargets(effect.target, controller, source);
    if (validTargets.length === 0) {
      return { canExecute: false, reason: 'No valid targets found' };
    }
  }

  // Check if targets are still valid
  for (const targetId of targets) {
    // For player targets
    const playerStore = usePlayerStore.getState();
    const player = playerStore.getPlayer(targetId);
    if (!player) {
      // For permanent targets
      const battlefieldStore = useBattlefieldStore.getState();
      const permanent = battlefieldStore.getPermanent(targetId);
      if (!permanent) {
        return {
          canExecute: false,
          reason: `Target ${targetId} not found`,
        };
      }
    }
  }

  return { canExecute: true };
}

/**
 * Get effect description for UI/logging purposes
 */
export function getEffectDescription(effect: Effect): string {
  const typeNames: Record<EffectType, string> = {
    [EffectType.Damage]: 'Deal Damage',
    [EffectType.Destroy]: 'Destroy',
    [EffectType.Exile]: 'Exile',
    [EffectType.ReturnToHand]: 'Return to Hand',
    [EffectType.ReturnToBattlefield]: 'Return to Battlefield',
    [EffectType.DrawCards]: 'Draw Cards',
    [EffectType.DiscardCards]: 'Discard Cards',
    [EffectType.GainLife]: 'Gain Life',
    [EffectType.LoseLife]: 'Lose Life',
    [EffectType.AddMana]: 'Add Mana',
    [EffectType.AddCounters]: 'Add Counters',
    [EffectType.RemoveCounters]: 'Remove Counters',
    [EffectType.CreateToken]: 'Create Token',
    [EffectType.Tap]: 'Tap',
    [EffectType.Untap]: 'Untap',
    [EffectType.GainControl]: 'Gain Control',
    [EffectType.ModifyPowerToughness]: 'Modify Power/Toughness',
    [EffectType.GrantAbility]: 'Grant Ability',
    [EffectType.PreventDamage]: 'Prevent Damage',
    [EffectType.Search]: 'Search',
    [EffectType.Shuffle]: 'Shuffle',
    [EffectType.Mill]: 'Mill',
    [EffectType.Scry]: 'Scry',
    [EffectType.Surveil]: 'Surveil',
    [EffectType.Fight]: 'Fight',
    [EffectType.Transform]: 'Transform',
    [EffectType.Copy]: 'Copy',
    [EffectType.Counter]: 'Counter',
    [EffectType.Sacrifice]: 'Sacrifice',
    [EffectType.PutOnTopOfLibrary]: 'Put on Top of Library',
    [EffectType.PutOnBottomOfLibrary]: 'Put on Bottom of Library',
    [EffectType.Proliferate]: 'Proliferate',
    [EffectType.Populate]: 'Populate',
    [EffectType.Investigate]: 'Investigate',
    [EffectType.Explore]: 'Explore',
    [EffectType.Amass]: 'Amass',
    [EffectType.Adapt]: 'Adapt',
    [EffectType.Connive]: 'Connive',
    [EffectType.Venture]: 'Venture',
    [EffectType.Learn]: 'Learn',
    [EffectType.Custom]: 'Custom',
  };

  let description = typeNames[effect.type] || 'Unknown Effect';

  // Add value information
  if (effect.value !== undefined) {
    description += ` (${effect.value})`;
  }

  // Add duration information
  if (effect.duration) {
    const durationNames: Record<EffectDuration, string> = {
      [EffectDuration.UntilEndOfTurn]: 'Until end of turn',
      [EffectDuration.UntilYourNextTurn]: 'Until your next turn',
      [EffectDuration.UntilEndOfCombat]: 'Until end of combat',
      [EffectDuration.AsLongAsYouControl]: 'As long as you control',
      [EffectDuration.Permanent]: 'Permanent',
      [EffectDuration.WhileOnBattlefield]: 'While on battlefield',
      [EffectDuration.WhileAttached]: 'While attached',
    };
    description += ` - ${durationNames[effect.duration] || effect.duration}`;
  }

  // Add target information
  if (effect.target) {
    description += ` - Target: ${effect.target.type}`;
  }

  return description;
}
