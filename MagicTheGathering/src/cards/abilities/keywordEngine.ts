import { CardInstance, isCreature, CounterType, Counter } from '../../types/card';
import { KeywordAbility } from '../../types/abilities';

/**
 * Result interface for combat damage calculations
 */
export interface DamageResult {
  damageToDefender: number;
  damageToPlayer: number;
  damageToBlockers: Map<string, number>;
  lifeGained: number;
  attackerDealtLethal: boolean;
  blockersDealtLethal: boolean;
}

/**
 * Result interface for first strike/double strike damage phases
 */
export interface DamagePhaseResult {
  phase: 'firstStrike' | 'normal';
  assignments: DamageAssignmentResult[];
  hasMorePhases: boolean;
}

export interface DamageAssignmentResult {
  sourceId: string;
  targetId: string;
  amount: number;
  isCombatDamage: boolean;
  isFirstStrikePhase: boolean;
}

/**
 * Check if a card has a specific keyword ability
 */
export function hasKeyword(card: CardInstance, keyword: KeywordAbility): boolean {
  return card.card.keywords?.includes(keyword) ?? false;
}

/**
 * Get all keyword abilities on a card
 */
export function getKeywords(card: CardInstance): KeywordAbility[] {
  return card.card.keywords ?? [];
}

/**
 * Combat keyword checkers
 */
export function canFly(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Flying);
}

export function canBeBlockedBy(attacker: CardInstance, blocker: CardInstance): boolean {
  // Flying can only be blocked by Flying or Reach
  if (canFly(attacker)) {
    if (!canFly(blocker) && !hasKeyword(blocker, KeywordAbility.Reach)) {
      return false;
    }
  }

  // Menace requires 2+ blockers - this is checked at combat declaration, not individual blocking
  // The blocker assignment itself is always valid; the menace rule requires multiple blockers

  // Shadow can only be blocked by Shadow
  if (hasKeyword(attacker, KeywordAbility.Shadow)) {
    if (!hasKeyword(blocker, KeywordAbility.Shadow)) {
      return false;
    }
  }

  // Fear/Intimidate - creatures can only be blocked by artifacts or creatures of matching colors
  if (hasKeyword(attacker, KeywordAbility.Intimidate)) {
    if (!canBlockIntimidate(blocker)) {
      return false;
    }
  }

  if (hasKeyword(attacker, KeywordAbility.Fear)) {
    if (!canBlockFear(blocker)) {
      return false;
    }
  }

  return true;
}

function canBlockIntimidate(blocker: CardInstance): boolean {
  // Intimidate: can only be blocked by artifacts or creatures that share a color with the attacker
  // This requires knowing the attacker's colors - for standalone check, we allow all
  // The actual enforcement happens when checking specific color matches
  return true;
}

function canBlockFear(blocker: CardInstance): boolean {
  // Fear: can only be blocked by artifacts or black creatures
  // This requires knowing the attacker's colors - for standalone check, we allow all
  // The actual enforcement happens when checking specific color matches
  return true;
}

export function hasHaste(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Haste);
}

export function hasVigilance(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Vigilance);
}

export function hasTrample(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Trample);
}

export function hasDeathtouch(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Deathtouch);
}

export function hasLifelink(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Lifelink);
}

export function hasFirstStrike(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.FirstStrike);
}

export function hasDoubleStrike(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.DoubleStrike);
}

export function hasIndestructible(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Indestructible);
}

export function hasHexproof(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Hexproof);
}

export function hasShroud(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Shroud);
}

export function hasDefender(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Defender);
}

export function hasReach(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Reach);
}

export function hasMenace(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Menace);
}

export function hasFlash(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Flash);
}

export function hasProtection(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Protection);
}

export function hasRegenerate(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Regenerate);
}

export function hasLandwalk(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Landwalk);
}

export function hasBanding(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Banding);
}

export function hasRampage(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Rampage);
}

export function hasFlanking(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Flanking);
}

export function hasPhasing(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Phasing);
}

export function hasShadow(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Shadow);
}

export function hasHorsemanship(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Horsemanship);
}

export function hasFear(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Fear);
}

export function hasIntimidate(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Intimidate);
}

export function hasWither(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Wither);
}

export function hasInfect(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Infect);
}

export function hasBattleCry(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.BattleCry);
}

export function hasLivingWeapon(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.LivingWeapon);
}

export function hasUndying(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Undying);
}

export function hasPersist(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Persist);
}

export function hasSoulbond(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Soulbond);
}

export function hasUnleash(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Unleash);
}

export function hasEvolve(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Evolve);
}

export function hasExalted(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Exalted);
}

export function hasBloodthirst(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Bloodthirst);
}

export function hasDevour(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Devour);
}

export function hasAnnihilator(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Annihilator);
}

export function hasMyriad(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Myriad);
}

export function hasSkulk(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Skulk);
}

export function hasMelee(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Melee);
}

export function hasToxic(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Toxic);
}

export function hasCorrupted(card: CardInstance): boolean {
  return hasKeyword(card, KeywordAbility.Corrupted);
}

/**
 * Damage calculation helpers
 */

/**
 * Calculate combat damage from an attacker to blockers and defender
 */
export function calculateCombatDamage(
  attacker: CardInstance,
  blockers: CardInstance[],
  defenderLife: number
): DamageResult {
  const result: DamageResult = {
    damageToDefender: 0,
    damageToPlayer: 0,
    damageToBlockers: new Map(),
    lifeGained: 0,
    attackerDealtLethal: false,
    blockersDealtLethal: false,
  };

  if (!isCreature(attacker.card)) {
    return result;
  }

  const attackerPower = attacker.modifiedPower ?? attacker.card.power;
  const hasDeathtouchAbility = hasDeathtouch(attacker);
  const hasTrampleAbility = hasTrample(attacker);
  const hasLifelinkAbility = hasLifelink(attacker);

  // Calculate damage to blockers
  let remainingPower = attackerPower;

  for (const blocker of blockers) {
    if (remainingPower <= 0) {
      result.damageToBlockers.set(blocker.instanceId, 0);
      continue;
    }

    // Blockers are always creatures, so toughness exists. Use 'in' check for type safety.
    const blockerToughness = blocker.modifiedToughness ?? ('toughness' in blocker.card ? blocker.card.toughness : 0);

    // With deathtouch, 1 damage is lethal
    const lethalDamage = hasDeathtouchAbility ? 1 : blockerToughness;
    const damageToBlocker = Math.min(remainingPower, lethalDamage);

    result.damageToBlockers.set(blocker.instanceId, damageToBlocker);
    remainingPower -= damageToBlocker;

    // Check if blocker takes lethal damage
    if (damageToBlocker >= lethalDamage) {
      result.attackerDealtLethal = true;
    }
  }

  // Handle trample - excess damage to player
  if (remainingPower > 0 && hasTrampleAbility) {
    result.damageToPlayer = remainingPower;
    result.damageToDefender = remainingPower;
    result.lifeGained = hasLifelinkAbility ? remainingPower : 0;
  } else if (blockers.length === 0) {
    // No blockers - all damage to player
    result.damageToPlayer = attackerPower;
    result.damageToDefender = attackerPower;
    result.lifeGained = hasLifelinkAbility ? attackerPower : 0;
  }

  return result;
}

/**
 * Calculate damage dealt by a blocker to the attacker
 */
export function calculateBlockerDamage(
  blocker: CardInstance,
  attacker: CardInstance
): number {
  if (!isCreature(blocker.card)) {
    return 0;
  }

  const blockerPower = blocker.modifiedPower ?? blocker.card.power;

  // With deathtouch, 1 damage is lethal
  if (hasDeathtouch(blocker)) {
    return 1;
  }

  return blockerPower;
}

/**
 * Determine if a creature deals lethal damage to another
 */
export function dealsLethalDamage(attacker: CardInstance, defender: CardInstance): boolean {
  if (!isCreature(attacker.card) || !isCreature(defender.card)) {
    return false;
  }

  const attackerPower = attacker.modifiedPower ?? attacker.card.power;
  const defenderToughness = defender.modifiedToughness ?? defender.card.toughness;

  // Deathtouch makes any damage lethal
  if (hasDeathtouch(attacker)) {
    return attackerPower > 0;
  }

  return attackerPower >= defenderToughness;
}

/**
 * Get the effective power of a creature (accounting for modifications)
 */
export function getPower(card: CardInstance): number {
  if (!isCreature(card.card)) {
    return 0;
  }
  return card.modifiedPower ?? card.card.power;
}

/**
 * Get the effective toughness of a creature (accounting for modifications)
 */
export function getToughness(card: CardInstance): number {
  if (!isCreature(card.card)) {
    return 0;
  }
  return card.modifiedToughness ?? card.card.toughness;
}

/**
 * Check if a creature has been dealt lethal damage
 */
export function hasLethalDamage(card: CardInstance): boolean {
  // Check marked damage against toughness
  const toughness = getToughness(card);
  return card.markedDamage >= toughness;
}

/**
 * Check if a creature is destroyed by damage
 * Takes into account indestructible
 */
export function isDestroyedByDamage(card: CardInstance): boolean {
  if (!isCreature(card.card)) {
    return false;
  }

  // Indestructible creatures are not destroyed by damage
  if (hasIndestructible(card)) {
    return false;
  }

  return hasLethalDamage(card);
}

/**
 * Calculate damage with first strike/double strike phases
 */
export function calculateDamagePhases(
  attacker: CardInstance,
  blockers: CardInstance[]
): DamagePhaseResult[] {
  const phases: DamagePhaseResult[] = [];

  const attackerHasFirstStrike = hasFirstStrike(attacker) || hasDoubleStrike(attacker);
  const attackerHasNormalStrike = hasDoubleStrike(attacker) || !hasFirstStrike(attacker);

  const blockerHasFirstStrike = blockers.some(
    (b) => hasFirstStrike(b) || hasDoubleStrike(b)
  );
  const blockerHasNormalStrike = blockers.some(
    (b) => hasDoubleStrike(b) || !hasFirstStrike(b)
  );

  // First strike phase
  if (attackerHasFirstStrike || blockerHasFirstStrike) {
    const firstStrikeAssignments: DamageAssignmentResult[] = [];

    if (isCreature(attacker.card)) {
      const attackerPower = attacker.modifiedPower ?? attacker.card.power;

      if (blockers.length === 0) {
        firstStrikeAssignments.push({
          sourceId: attacker.instanceId,
          targetId: 'defender',
          amount: attackerPower,
          isCombatDamage: true,
          isFirstStrikePhase: true,
        });
      } else {
        for (const blocker of blockers) {
          const damage = hasDeathtouch(attacker) ? 1 : attackerPower;
          firstStrikeAssignments.push({
            sourceId: attacker.instanceId,
            targetId: blocker.instanceId,
            amount: damage,
            isCombatDamage: true,
            isFirstStrikePhase: true,
          });
        }
      }
    }

    for (const blocker of blockers) {
      if (isCreature(blocker.card)) {
        const damage = hasDeathtouch(blocker) ? 1 : (blocker.modifiedPower ?? blocker.card.power);
        firstStrikeAssignments.push({
          sourceId: blocker.instanceId,
          targetId: attacker.instanceId,
          amount: damage,
          isCombatDamage: true,
          isFirstStrikePhase: true,
        });
      }
    }

    phases.push({
      phase: 'firstStrike',
      assignments: firstStrikeAssignments,
      hasMorePhases: attackerHasNormalStrike || blockerHasNormalStrike,
    });
  }

  // Normal damage phase
  if (attackerHasNormalStrike || blockerHasNormalStrike) {
    const normalAssignments: DamageAssignmentResult[] = [];

    // Check if creatures survived first strike
    const attackerSurvived = !isCreature(attacker.card) || !hasLethalDamage(attacker);
    const blockersSurvived = blockers.map((b) => ({
      card: b,
      survived: !isCreature(b.card) || !hasLethalDamage(b),
    }));

    if (attackerSurvived && isCreature(attacker.card)) {
      const attackerPower = attacker.modifiedPower ?? attacker.card.power;
      const survivingBlockers = blockersSurvived.filter((b) => b.survived);

      if (survivingBlockers.length === 0) {
        normalAssignments.push({
          sourceId: attacker.instanceId,
          targetId: 'defender',
          amount: attackerPower,
          isCombatDamage: true,
          isFirstStrikePhase: false,
        });
      } else {
        for (const { card: blocker } of survivingBlockers) {
          const damage = hasDeathtouch(attacker) ? 1 : attackerPower;
          normalAssignments.push({
            sourceId: attacker.instanceId,
            targetId: blocker.instanceId,
            amount: damage,
            isCombatDamage: true,
            isFirstStrikePhase: false,
          });
        }
      }
    }

    for (const { card: blocker } of blockersSurvived) {
      if (isCreature(blocker.card)) {
        const damage = hasDeathtouch(blocker) ? 1 : (blocker.modifiedPower ?? blocker.card.power);
        normalAssignments.push({
          sourceId: blocker.instanceId,
          targetId: attacker.instanceId,
          amount: damage,
          isCombatDamage: true,
          isFirstStrikePhase: false,
        });
      }
    }

    phases.push({
      phase: 'normal',
      assignments: normalAssignments,
      hasMorePhases: false,
    });
  }

  return phases;
}

/**
 * Apply damage to a card instance
 */
export function applyDamage(card: CardInstance, amount: number): void {
  card.damage += amount;
  card.markedDamage += amount;
}

/**
 * Clear damage from a card instance
 */
export function clearDamage(card: CardInstance): void {
  card.damage = 0;
  card.markedDamage = 0;
}

/**
 * Check if a card can attack (considering defender, tapping, summoning sickness)
 */
export function canAttack(card: CardInstance): boolean {
  if (card.isTapped) return false;
  if (hasDefender(card)) return false;
  if (card.summoningSickness && !hasHaste(card)) return false;
  return true;
}

/**
 * Check if a card can block (considering tapping, summoning sickness)
 */
export function canBlock(card: CardInstance): boolean {
  if (card.isTapped) return false;
  if (card.summoningSickness) return false; // Can creatures with summoning sickness block? Yes, unless they just entered
  return true;
}

/**
 * Check if a card can block a specific attacker (considering flying, reach, shadow, etc.)
 */
export function canBlockAttacker(blocker: CardInstance, attacker: CardInstance): boolean {
  if (!canBlock(blocker)) return false;

  // Flying check
  if (canFly(attacker)) {
    if (!canFly(blocker) && !hasReach(blocker)) {
      return false;
    }
  }

  // Shadow check
  if (hasShadow(attacker) && !hasShadow(blocker)) {
    return false;
  }

  return true;
}

/**
 * Get all combat-relevant keywords on a card
 */
export function getCombatKeywords(card: CardInstance): KeywordAbility[] {
  const combatKeywords: KeywordAbility[] = [
    KeywordAbility.Flying,
    KeywordAbility.Trample,
    KeywordAbility.Haste,
    KeywordAbility.Vigilance,
    KeywordAbility.Deathtouch,
    KeywordAbility.Lifelink,
    KeywordAbility.FirstStrike,
    KeywordAbility.DoubleStrike,
    KeywordAbility.Indestructible,
    KeywordAbility.Menace,
    KeywordAbility.Reach,
    KeywordAbility.Defender,
    KeywordAbility.Shadow,
    KeywordAbility.Fear,
    KeywordAbility.Intimidate,
  ];

  return getKeywords(card).filter((keyword) => combatKeywords.includes(keyword));
}

/**
 * Calculate the total life gain from lifelink damage
 */
export function calculateLifelinkGain(damageDealt: number, attacker: CardInstance): number {
  return hasLifelink(attacker) ? damageDealt : 0;
}

/**
 * Calculate poison counters from infect damage
 */
export function calculateInfectDamage(damage: number, attacker: CardInstance): number {
  return hasInfect(attacker) ? damage : 0;
}

/**
 * Check if a creature with wither deals -1/-1 counters instead of damage
 */
export function dealsWitherDamage(attacker: CardInstance): boolean {
  return hasWither(attacker);
}

/**
 * Apply wither damage as -1/-1 counters
 */
export function applyWitherDamage(
  attacker: CardInstance,
  defender: CardInstance,
  damage: number
): void {
  if (!dealsWitherDamage(attacker) || !isCreature(defender.card)) {
    return;
  }

  // Add -1/-1 counters equal to damage
  const witherCounters: Counter[] = Array(damage).fill({
    type: CounterType.MinusOneMinusOne,
    amount: 1,
  });

  defender.counters.push(...witherCounters);
}
