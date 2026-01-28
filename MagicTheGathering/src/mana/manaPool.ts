import {
  ManaColor,
  ManaSymbol,
  ManaCost,
  ManaPool as ManaPoolData,
  createEmptyManaPool,
  ColoredManaSymbol,
} from '../types/mana';
import { PRIMARY_COLORS, PAYABLE_COLORS, PayableManaColor } from './colors';
import { getColoredManaRequirements, getGenericManaRequirement, hasXInCost } from './manaCost';

/**
 * ManaPool class for managing a player's available mana
 */
export class ManaPool {
  private pool: ManaPoolData;

  constructor(initialPool?: Partial<ManaPoolData>) {
    this.pool = createEmptyManaPool();
    if (initialPool) {
      for (const color of PAYABLE_COLORS) {
        const value = initialPool[color];
        if (value !== undefined) {
          this.pool[color] = value;
        }
      }
    }
  }

  /**
   * Add mana of a specific color to the pool
   */
  add(color: ManaColor, amount: number): void {
    if (amount < 0) {
      throw new Error('Cannot add negative mana');
    }
    if (color === ManaColor.Generic) {
      throw new Error('Cannot add generic mana to pool - use a specific color');
    }
    const payableColor = color as PayableManaColor;
    this.pool[payableColor] = (this.pool[payableColor] || 0) + amount;
  }

  /**
   * Remove mana of a specific color from the pool
   * Returns true if successful, false if insufficient mana
   */
  remove(color: ManaColor, amount: number): boolean {
    if (amount < 0) {
      throw new Error('Cannot remove negative mana');
    }
    if (color === ManaColor.Generic) {
      throw new Error('Cannot remove generic mana - specify a color');
    }
    const payableColor = color as PayableManaColor;
    const current = this.pool[payableColor] || 0;
    if (current < amount) {
      return false;
    }
    this.pool[payableColor] = current - amount;
    return true;
  }

  /**
   * Check if the pool can pay a mana cost
   * Does not modify the pool
   */
  canPay(cost: ManaCost, xValue: number = 0): boolean {
    // Create a working copy
    const working = { ...this.pool };

    // First, pay colored requirements
    const coloredReqs = getColoredManaRequirements(cost);
    for (const [color, required] of coloredReqs) {
      if (color === ManaColor.Generic) continue;
      const payableColor = color as PayableManaColor;
      const available = working[payableColor] || 0;
      if (available < required) {
        return false;
      }
      working[payableColor] = available - required;
    }

    // Calculate generic requirement (including X if present)
    let genericRequired = getGenericManaRequirement(cost);
    if (hasXInCost(cost)) {
      genericRequired += xValue;
    }

    // Check if remaining mana can cover generic cost
    const remainingTotal = PAYABLE_COLORS.reduce((sum, c) => sum + (working[c] || 0), 0);
    return remainingTotal >= genericRequired;
  }

  /**
   * Pay a mana cost from the pool
   * Returns true if successful, false if insufficient mana
   * Modifies the pool if successful
   */
  pay(cost: ManaCost, xValue: number = 0): boolean {
    if (!this.canPay(cost, xValue)) {
      return false;
    }

    // Pay colored requirements first
    const coloredReqs = getColoredManaRequirements(cost);
    for (const [color, required] of coloredReqs) {
      if (color === ManaColor.Generic) continue;
      const payableColor = color as PayableManaColor;
      this.pool[payableColor] -= required;
    }

    // Calculate generic requirement
    let genericRequired = getGenericManaRequirement(cost);
    if (hasXInCost(cost)) {
      genericRequired += xValue;
    }

    // Pay generic with least valuable mana first (colorless, then colors)
    // Strategy: Use colorless first, then colors that have the most available
    if (genericRequired > 0) {
      // Use colorless first
      const colorlessAvailable = this.pool[ManaColor.Colorless] || 0;
      const colorlessUsed = Math.min(colorlessAvailable, genericRequired);
      this.pool[ManaColor.Colorless] -= colorlessUsed;
      genericRequired -= colorlessUsed;

      // Then use colored mana, prioritizing colors with most available
      if (genericRequired > 0) {
        const sortedColors = [...PRIMARY_COLORS].sort(
          (a, b) => (this.pool[b] || 0) - (this.pool[a] || 0)
        );

        for (const color of sortedColors) {
          if (genericRequired <= 0) break;
          const available = this.pool[color] || 0;
          const used = Math.min(available, genericRequired);
          this.pool[color] -= used;
          genericRequired -= used;
        }
      }
    }

    return true;
  }

  /**
   * Empty the mana pool (called at end of phases)
   */
  empty(): void {
    for (const color of PAYABLE_COLORS) {
      this.pool[color] = 0;
    }
  }

  /**
   * Get total mana in the pool
   */
  getTotal(): number {
    return PAYABLE_COLORS.reduce((sum, color) => sum + (this.pool[color] || 0), 0);
  }

  /**
   * Get mana of a specific color
   */
  getByColor(color: ManaColor): number {
    if (color === ManaColor.Generic) {
      return this.getTotal();
    }
    const payableColor = color as PayableManaColor;
    return this.pool[payableColor] || 0;
  }

  /**
   * Convert pool to array of mana symbols
   */
  toArray(): ManaSymbol[] {
    const symbols: ManaSymbol[] = [];

    for (const color of PAYABLE_COLORS) {
      const amount = this.pool[color] || 0;
      for (let i = 0; i < amount; i++) {
        symbols.push({
          type: 'colored',
          color,
        } as ColoredManaSymbol);
      }
    }

    return symbols;
  }

  /**
   * Get a copy of the raw pool data
   */
  getData(): ManaPoolData {
    return { ...this.pool };
  }

  /**
   * Create a clone of this mana pool
   */
  clone(): ManaPool {
    return new ManaPool(this.pool);
  }

  /**
   * Check if the pool is empty
   */
  isEmpty(): boolean {
    return this.getTotal() === 0;
  }

  /**
   * Get a string representation of the pool
   */
  toString(): string {
    const parts: string[] = [];
    for (const color of PAYABLE_COLORS) {
      const amount = this.pool[color] || 0;
      if (amount > 0) {
        parts.push(`${color}:${amount}`);
      }
    }
    return parts.length > 0 ? parts.join(', ') : '(empty)';
  }
}

/**
 * Create a mana pool from a string like "WWUUBR" or "2W1U"
 */
export function createManaPoolFromString(manaString: string): ManaPool {
  const pool = new ManaPool();
  const upper = manaString.toUpperCase();

  let i = 0;
  while (i < upper.length) {
    const char = upper[i];

    // Check for number prefix
    if (/\d/.test(char)) {
      let numStr = char;
      while (i + 1 < upper.length && /\d/.test(upper[i + 1])) {
        i++;
        numStr += upper[i];
      }
      const amount = parseInt(numStr, 10);

      // Look for color after number
      if (i + 1 < upper.length) {
        const nextChar = upper[i + 1];
        const color = charToColor(nextChar);
        if (color) {
          pool.add(color, amount);
          i += 2;
          continue;
        }
      }
      // No color after number - treat as colorless
      pool.add(ManaColor.Colorless, amount);
      i++;
      continue;
    }

    // Single color character
    const color = charToColor(char);
    if (color) {
      pool.add(color, 1);
    }
    i++;
  }

  return pool;
}

/**
 * Convert a character to ManaColor
 */
function charToColor(char: string): ManaColor | null {
  switch (char.toUpperCase()) {
    case 'W':
      return ManaColor.White;
    case 'U':
      return ManaColor.Blue;
    case 'B':
      return ManaColor.Black;
    case 'R':
      return ManaColor.Red;
    case 'G':
      return ManaColor.Green;
    case 'C':
      return ManaColor.Colorless;
    default:
      return null;
  }
}
