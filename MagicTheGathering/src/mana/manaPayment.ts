import {
  ManaColor,
  ManaSymbol,
  ManaCost,
  ColoredManaSymbol,
  GenericManaSymbol,
} from '../types/mana';
import { PRIMARY_COLORS } from './colors';
import {
  getColoredManaRequirements,
  getGenericManaRequirement,
  hasXInCost,
} from './manaCost';
import { ManaPool } from './manaPool';

/**
 * Result of a payment attempt
 */
export interface PaymentResult {
  success: boolean;
  remaining: ManaSymbol[];
  error?: string;
  manaUsed?: ManaSymbol[];
}

/**
 * Suggested payment for a mana cost
 */
export interface PaymentSuggestion {
  symbols: ManaSymbol[];
  poolAfterPayment: ManaPool;
}

/**
 * Validate if a mana pool can pay a mana cost
 * Does not modify the pool
 */
export function validatePayment(
  pool: ManaPool,
  cost: ManaCost,
  xValue: number = 0
): boolean {
  return pool.canPay(cost, xValue);
}

/**
 * Suggest which mana to use to pay a cost
 * Returns null if payment is not possible
 * Uses smart selection to preserve valuable mana
 */
export function suggestPayment(
  pool: ManaPool,
  cost: ManaCost,
  xValue: number = 0
): ManaSymbol[] | null {
  if (!pool.canPay(cost, xValue)) {
    return null;
  }

  const suggestion: ManaSymbol[] = [];
  const workingPool = pool.clone();

  // First, allocate colored mana requirements
  const coloredReqs = getColoredManaRequirements(cost);
  for (const [color, required] of coloredReqs) {
    for (let i = 0; i < required; i++) {
      suggestion.push({ type: 'colored', color } as ColoredManaSymbol);
      workingPool.remove(color, 1);
    }
  }

  // Calculate generic requirement
  let genericRequired = getGenericManaRequirement(cost);
  if (hasXInCost(cost)) {
    genericRequired += xValue;
  }

  // For generic mana, use smart selection
  if (genericRequired > 0) {
    const genericPayment = selectManaForGeneric(workingPool, genericRequired);
    suggestion.push(...genericPayment);
  }

  return suggestion;
}

/**
 * Select mana to pay generic costs
 * Strategy: Preserve colored mana that might be needed for future spells
 * Priority: Colorless > Colors with most available > Colors with least available
 */
function selectManaForGeneric(pool: ManaPool, amount: number): ManaSymbol[] {
  const selected: ManaSymbol[] = [];
  let remaining = amount;

  // Use colorless first (it can only pay generic)
  const colorlessAvailable = pool.getByColor(ManaColor.Colorless);
  const colorlessUsed = Math.min(colorlessAvailable, remaining);
  for (let i = 0; i < colorlessUsed; i++) {
    selected.push({ type: 'colored', color: ManaColor.Colorless } as ColoredManaSymbol);
    pool.remove(ManaColor.Colorless, 1);
  }
  remaining -= colorlessUsed;

  // Then use colored mana, prioritizing colors with most available
  // (preserves colors you have less of for specific requirements)
  if (remaining > 0) {
    const colorsByAvailability = [...PRIMARY_COLORS].sort(
      (a, b) => pool.getByColor(b) - pool.getByColor(a)
    );

    for (const color of colorsByAvailability) {
      if (remaining <= 0) break;

      const available = pool.getByColor(color);
      const used = Math.min(available, remaining);

      for (let i = 0; i < used; i++) {
        selected.push({ type: 'colored', color } as ColoredManaSymbol);
        pool.remove(color, 1);
      }
      remaining -= used;
    }
  }

  return selected;
}

/**
 * Automatically pay a mana cost from a pool
 * Returns a PaymentResult with success status and details
 */
export function autoPayment(
  pool: ManaPool,
  cost: ManaCost,
  xValue: number = 0
): PaymentResult {
  // Validate first
  if (!pool.canPay(cost, xValue)) {
    return {
      success: false,
      remaining: getRemainingRequirements(pool, cost, xValue),
      error: 'Insufficient mana to pay cost',
    };
  }

  // Get the suggested payment
  const suggestion = suggestPayment(pool, cost, xValue);
  if (!suggestion) {
    return {
      success: false,
      remaining: [],
      error: 'Failed to calculate payment',
    };
  }

  // Execute the payment
  const success = pool.pay(cost, xValue);

  return {
    success,
    remaining: [],
    manaUsed: suggestion,
  };
}

/**
 * Calculate what mana requirements cannot be met
 */
function getRemainingRequirements(
  pool: ManaPool,
  cost: ManaCost,
  xValue: number
): ManaSymbol[] {
  const remaining: ManaSymbol[] = [];
  const workingPool = pool.clone();

  // Check colored requirements
  const coloredReqs = getColoredManaRequirements(cost);
  for (const [color, required] of coloredReqs) {
    const available = workingPool.getByColor(color);
    const deficit = Math.max(0, required - available);

    // Remove what we can
    workingPool.remove(color, Math.min(available, required));

    // Track deficit
    for (let i = 0; i < deficit; i++) {
      remaining.push({ type: 'colored', color } as ColoredManaSymbol);
    }
  }

  // Check generic requirement
  let genericRequired = getGenericManaRequirement(cost);
  if (hasXInCost(cost)) {
    genericRequired += xValue;
  }

  const totalRemaining = workingPool.getTotal();
  const genericDeficit = Math.max(0, genericRequired - totalRemaining);

  if (genericDeficit > 0) {
    remaining.push({ type: 'generic', amount: genericDeficit } as GenericManaSymbol);
  }

  return remaining;
}

/**
 * Check if a specific payment (array of symbols) can pay a cost
 */
export function canPaymentSatisfyCost(
  payment: ManaSymbol[],
  cost: ManaCost,
  xValue: number = 0
): boolean {
  // Build a temporary pool from the payment
  const tempPool = new ManaPool();

  for (const symbol of payment) {
    if (symbol.type === 'colored') {
      tempPool.add(symbol.color, 1);
    }
    // Generic symbols in payment don't make sense - they represent requirements, not resources
  }

  return tempPool.canPay(cost, xValue);
}

/**
 * Calculate the optimal payment for a cost given future costs
 * Tries to preserve mana that will be needed for upcoming spells
 */
export function calculateOptimalPayment(
  pool: ManaPool,
  currentCost: ManaCost,
  futureCosts: ManaCost[],
  xValue: number = 0
): ManaSymbol[] | null {
  if (!pool.canPay(currentCost, xValue)) {
    return null;
  }

  // Calculate future colored requirements
  const futureColoredNeeds = new Map<ManaColor, number>();
  for (const futureCost of futureCosts) {
    const reqs = getColoredManaRequirements(futureCost);
    for (const [color, amount] of reqs) {
      const current = futureColoredNeeds.get(color) || 0;
      futureColoredNeeds.set(color, current + amount);
    }
  }

  const suggestion: ManaSymbol[] = [];
  const workingPool = pool.clone();

  // Pay colored requirements (no choice here)
  const coloredReqs = getColoredManaRequirements(currentCost);
  for (const [color, required] of coloredReqs) {
    for (let i = 0; i < required; i++) {
      suggestion.push({ type: 'colored', color } as ColoredManaSymbol);
      workingPool.remove(color, 1);
    }
  }

  // For generic, prioritize using mana not needed for future
  let genericRequired = getGenericManaRequirement(currentCost);
  if (hasXInCost(currentCost)) {
    genericRequired += xValue;
  }

  if (genericRequired > 0) {
    // Use colorless first
    const colorlessAvailable = workingPool.getByColor(ManaColor.Colorless);
    const colorlessUsed = Math.min(colorlessAvailable, genericRequired);
    for (let i = 0; i < colorlessUsed; i++) {
      suggestion.push({ type: 'colored', color: ManaColor.Colorless } as ColoredManaSymbol);
      workingPool.remove(ManaColor.Colorless, 1);
    }
    genericRequired -= colorlessUsed;

    // Sort colors by "expendability" - how much excess we have over future needs
    if (genericRequired > 0) {
      const colorsByExpendability = [...PRIMARY_COLORS].sort((a, b) => {
        const aAvailable = workingPool.getByColor(a);
        const bAvailable = workingPool.getByColor(b);
        const aNeeded = futureColoredNeeds.get(a) || 0;
        const bNeeded = futureColoredNeeds.get(b) || 0;
        const aExcess = aAvailable - aNeeded;
        const bExcess = bAvailable - bNeeded;
        return bExcess - aExcess; // Higher excess = more expendable
      });

      for (const color of colorsByExpendability) {
        if (genericRequired <= 0) break;

        const available = workingPool.getByColor(color);
        const used = Math.min(available, genericRequired);

        for (let i = 0; i < used; i++) {
          suggestion.push({ type: 'colored', color } as ColoredManaSymbol);
          workingPool.remove(color, 1);
        }
        genericRequired -= used;
      }
    }
  }

  return suggestion;
}

/**
 * Format a payment suggestion as a readable string
 */
export function formatPaymentSuggestion(symbols: ManaSymbol[]): string {
  const counts = new Map<string, number>();

  for (const symbol of symbols) {
    if (symbol.type === 'colored') {
      const key = symbol.color;
      counts.set(key, (counts.get(key) || 0) + 1);
    } else if (symbol.type === 'generic') {
      counts.set('generic', (counts.get('generic') || 0) + symbol.amount);
    }
  }

  const parts: string[] = [];

  // Generic first
  const generic = counts.get('generic');
  if (generic) {
    parts.push(`{${generic}}`);
  }

  // Then colors in WUBRG order
  for (const color of [...PRIMARY_COLORS, ManaColor.Colorless]) {
    const count = counts.get(color);
    if (count) {
      for (let i = 0; i < count; i++) {
        parts.push(`{${color}}`);
      }
    }
  }

  return parts.join('');
}
