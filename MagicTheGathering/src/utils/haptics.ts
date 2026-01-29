/**
 * Haptic Feedback Utilities
 * 
 * Centralized haptic feedback patterns for consistent tactile responses
 * throughout the Magic: The Gathering app.
 */

import * as Haptics from 'expo-haptics';

// =============================================================================
// BASIC TAPS
// =============================================================================

/**
 * Light tap - selection feedback
 * Use for: Card selection, list item taps, toggles
 */
export async function lightTap(): Promise<void> {
  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

/**
 * Medium tap - confirmation feedback
 * Use for: Button presses, confirmations, standard actions
 */
export async function mediumTap(): Promise<void> {
  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
}

/**
 * Heavy tap - important action feedback
 * Use for: Dangerous actions, major confirmations, attacks
 */
export async function heavyTap(): Promise<void> {
  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
}

// =============================================================================
// NOTIFICATION PATTERNS
// =============================================================================

/**
 * Success feedback - positive outcome
 * Use for: Life gain, successful spell cast, victory
 */
export async function success(): Promise<void> {
  await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
}

/**
 * Warning feedback - caution needed
 * Use for: Low life warning, timeout warning, risky action
 */
export async function warning(): Promise<void> {
  await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
}

/**
 * Error feedback - negative outcome
 * Use for: Invalid action, insufficient mana, blocked action
 */
export async function error(): Promise<void> {
  await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
}

// =============================================================================
// GAME-SPECIFIC PATTERNS
// =============================================================================

/**
 * Damage pattern - player takes damage
 * Use for: Life loss, combat damage received
 */
export async function damage(): Promise<void> {
  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
}

/**
 * Heal pattern - life gained
 * Use for: Life gain effects
 */
export async function heal(): Promise<void> {
  await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
}

/**
 * Card tap pattern - tapping a permanent
 * Use for: Tapping lands, creatures, artifacts
 */
export async function cardTap(): Promise<void> {
  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

/**
 * Card untap pattern - untapping a permanent
 * Use for: Untap step, untap effects
 */
export async function cardUntap(): Promise<void> {
  await Haptics.selectionAsync();
}

/**
 * Spell cast pattern - casting a spell
 * Use for: Playing spells from hand
 */
export async function spellCast(): Promise<void> {
  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
}

/**
 * Combat pattern - declaring attackers/blockers
 * Use for: Combat phase actions
 */
export async function combat(): Promise<void> {
  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
}

/**
 * Phase change pattern - turn phase advances
 * Use for: Moving to next phase
 */
export async function phaseChange(): Promise<void> {
  await Haptics.selectionAsync();
}

/**
 * Turn change pattern - turn passes to next player
 * Use for: End of turn, your turn starts
 */
export async function turnChange(): Promise<void> {
  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
}

/**
 * Selection pattern - generic selection feedback
 * Use for: Picker changes, slider adjustments
 */
export async function selection(): Promise<void> {
  await Haptics.selectionAsync();
}

/**
 * Counter change pattern - adding/removing counters
 * Use for: +1/+1 counters, loyalty counters, etc.
 */
export async function counterChange(): Promise<void> {
  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

// =============================================================================
// PATTERN SEQUENCES
// =============================================================================

/**
 * Victory celebration - game won
 * Use for: Winning the game
 */
export async function victory(): Promise<void> {
  await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  await new Promise(resolve => setTimeout(resolve, 100));
  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  await new Promise(resolve => setTimeout(resolve, 100));
  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
}

/**
 * Defeat pattern - game lost
 * Use for: Losing the game
 */
export async function defeat(): Promise<void> {
  await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  await new Promise(resolve => setTimeout(resolve, 150));
  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
}

// =============================================================================
// EXPORTS
// =============================================================================

export const HapticPatterns = {
  // Basic
  lightTap,
  mediumTap,
  heavyTap,
  
  // Notifications
  success,
  warning,
  error,
  
  // Game-specific
  damage,
  heal,
  cardTap,
  cardUntap,
  spellCast,
  combat,
  phaseChange,
  turnChange,
  selection,
  counterChange,
  
  // Sequences
  victory,
  defeat,
} as const;

export default HapticPatterns;
