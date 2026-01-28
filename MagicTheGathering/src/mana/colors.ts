import { ManaColor, ColorIdentity } from '../types/mana';

/**
 * Mana color metadata including display properties
 */
export interface ManaColorInfo {
  name: string;
  symbol: string;
  hexColor: string;
}

/**
 * Complete mana color definitions with display properties
 */
export const MANA_COLORS: Record<ManaColor, ManaColorInfo> = {
  [ManaColor.White]: {
    name: 'White',
    symbol: 'W',
    hexColor: '#F8F6D8',
  },
  [ManaColor.Blue]: {
    name: 'Blue',
    symbol: 'U',
    hexColor: '#0E68AB',
  },
  [ManaColor.Black]: {
    name: 'Black',
    symbol: 'B',
    hexColor: '#150B00',
  },
  [ManaColor.Red]: {
    name: 'Red',
    symbol: 'R',
    hexColor: '#D3202A',
  },
  [ManaColor.Green]: {
    name: 'Green',
    symbol: 'G',
    hexColor: '#00733E',
  },
  [ManaColor.Colorless]: {
    name: 'Colorless',
    symbol: 'C',
    hexColor: '#CBC2BF',
  },
  [ManaColor.Generic]: {
    name: 'Generic',
    symbol: 'X',
    hexColor: '#CBC2BF',
  },
};

/**
 * Primary mana color type (the five colors of Magic)
 */
export type PrimaryManaColor =
  | ManaColor.White
  | ManaColor.Blue
  | ManaColor.Black
  | ManaColor.Red
  | ManaColor.Green;

/**
 * The five primary colors of Magic (WUBRG order)
 */
export const PRIMARY_COLORS: readonly PrimaryManaColor[] = [
  ManaColor.White,
  ManaColor.Blue,
  ManaColor.Black,
  ManaColor.Red,
  ManaColor.Green,
] as const;

/**
 * Payable mana color type (excludes Generic)
 */
export type PayableManaColor = Exclude<ManaColor, ManaColor.Generic>;

/**
 * All payable mana colors (excludes Generic which is only for costs)
 */
export const PAYABLE_COLORS: readonly PayableManaColor[] = [
  ManaColor.White,
  ManaColor.Blue,
  ManaColor.Black,
  ManaColor.Red,
  ManaColor.Green,
  ManaColor.Colorless,
] as const;

/**
 * Check if a color identity contains exactly one color
 */
export function isMonoColor(identity: ColorIdentity): boolean {
  const colorCount = PRIMARY_COLORS.filter((c) => identity.has(c)).length;
  return colorCount === 1;
}

/**
 * Check if a color identity contains more than one color
 */
export function isMultiColor(identity: ColorIdentity): boolean {
  const colorCount = PRIMARY_COLORS.filter((c) => identity.has(c)).length;
  return colorCount > 1;
}

/**
 * Check if a color identity is colorless (no primary colors)
 */
export function isColorless(identity: ColorIdentity): boolean {
  return PRIMARY_COLORS.every((c) => !identity.has(c));
}

/**
 * Get the color identity from an array of mana colors
 */
export function getColorIdentity(colors: ManaColor[]): ColorIdentity {
  const identity = new Set<ManaColor>();
  for (const color of colors) {
    // Only primary colors contribute to color identity
    if (isPrimaryColor(color)) {
      identity.add(color);
    }
  }
  return identity;
}

/**
 * Type guard to check if a color is a primary color
 */
export function isPrimaryColor(color: ManaColor): color is PrimaryManaColor {
  return (PRIMARY_COLORS as readonly ManaColor[]).includes(color);
}

/**
 * Get color identity from a mana cost string (e.g., "{2}{W}{U}")
 */
export function getColorIdentityFromCostString(costString: string): ColorIdentity {
  const identity = new Set<ManaColor>();
  const symbolRegex = /\{([WUBRGC])\}/gi;
  let match: RegExpExecArray | null;

  while ((match = symbolRegex.exec(costString)) !== null) {
    const symbol = match[1].toUpperCase();
    const color = Object.values(ManaColor).find(
      (c) => c === symbol && isPrimaryColor(c as ManaColor)
    );
    if (color) {
      identity.add(color as ManaColor);
    }
  }

  return identity;
}

/**
 * Format a color identity as a string (WUBRG order)
 */
export function formatColorIdentity(identity: ColorIdentity): string {
  return PRIMARY_COLORS.filter((c) => identity.has(c))
    .map((c) => MANA_COLORS[c].symbol)
    .join('');
}

/**
 * Get the number of colors in an identity
 */
export function getColorCount(identity: ColorIdentity): number {
  return PRIMARY_COLORS.filter((c) => identity.has(c)).length;
}

/**
 * Check if two color identities are equal
 */
export function colorIdentitiesEqual(a: ColorIdentity, b: ColorIdentity): boolean {
  if (a.size !== b.size) return false;
  for (const color of a) {
    if (!b.has(color)) return false;
  }
  return true;
}

/**
 * Check if identity A is a subset of identity B
 */
export function isColorIdentitySubset(subset: ColorIdentity, superset: ColorIdentity): boolean {
  for (const color of subset) {
    if (!superset.has(color)) return false;
  }
  return true;
}
