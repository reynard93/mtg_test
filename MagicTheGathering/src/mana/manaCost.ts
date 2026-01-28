import {
  ManaColor,
  ManaSymbol,
  ManaCost,
  ColoredManaSymbol,
  GenericManaSymbol,
  HybridManaSymbol,
  PhyrexianManaSymbol,
  calculateCMC,
} from '../types/mana';
import { PRIMARY_COLORS } from './colors';

/**
 * Parse a mana cost string into a ManaCost object
 * Supports formats: {W}, {U}, {B}, {R}, {G}, {C}, {2}, {X}, {W/U}, {W/P}
 * @param costString - Mana cost string like "{2}{W}{W}" or "2WW"
 */
export function parseManaString(costString: string): ManaCost {
  const symbols: ManaSymbol[] = [];

  // Normalize: handle both "{2}{W}{W}" and "2WW" formats
  const normalized = costString.toUpperCase();

  // Match bracketed symbols first: {W}, {2}, {W/U}, {W/P}, {X}, {S}
  const bracketRegex = /\{([^}]+)\}/g;
  let match: RegExpExecArray | null;
  const processedRanges: Array<{ start: number; end: number }> = [];

  while ((match = bracketRegex.exec(normalized)) !== null) {
    processedRanges.push({ start: match.index, end: match.index + match[0].length });
    const content = match[1];

    const symbol = parseSymbolContent(content);
    if (symbol) {
      symbols.push(symbol);
    }
  }

  // Process non-bracketed characters (simple format like "2WW")
  for (let i = 0; i < normalized.length; i++) {
    // Skip if this position was part of a bracketed symbol
    if (processedRanges.some((r) => i >= r.start && i < r.end)) {
      continue;
    }

    const char = normalized[i];

    // Skip whitespace and brackets
    if (char === ' ' || char === '{' || char === '}') {
      continue;
    }

    // Parse digit sequences for generic mana
    if (/\d/.test(char)) {
      let numStr = char;
      while (i + 1 < normalized.length && /\d/.test(normalized[i + 1])) {
        i++;
        numStr += normalized[i];
      }
      symbols.push({ type: 'generic', amount: parseInt(numStr, 10) });
      continue;
    }

    // Parse single color symbols
    const symbol = parseSymbolContent(char);
    if (symbol) {
      symbols.push(symbol);
    }
  }

  const cost: ManaCost = {
    symbols,
    convertedManaCost: 0,
  };
  cost.convertedManaCost = calculateCMC(cost);

  return cost;
}

/**
 * Parse the content inside a mana symbol (without braces)
 */
function parseSymbolContent(content: string): ManaSymbol | null {
  const upper = content.toUpperCase();

  // X mana
  if (upper === 'X') {
    return { type: 'x' };
  }

  // Snow mana
  if (upper === 'S') {
    return { type: 'snow' };
  }

  // Generic mana (numbers)
  if (/^\d+$/.test(upper)) {
    return { type: 'generic', amount: parseInt(upper, 10) };
  }

  // Hybrid mana: W/U, W/B, etc.
  if (upper.includes('/')) {
    const parts = upper.split('/');
    if (parts.length === 2) {
      // Phyrexian mana: W/P, U/P, etc.
      if (parts[1] === 'P') {
        const color = parseSingleColor(parts[0]);
        if (color !== null) {
          return { type: 'phyrexian', color } as PhyrexianManaSymbol;
        }
      }

      // Hybrid mana: W/U, B/R, etc.
      const color1 = parseSingleColor(parts[0]);
      const color2 = parseSingleColor(parts[1]);
      if (color1 !== null && color2 !== null) {
        return { type: 'hybrid', colors: [color1, color2] } as HybridManaSymbol;
      }
    }
    return null;
  }

  // Single colored mana
  const color = parseSingleColor(upper);
  if (color !== null) {
    return { type: 'colored', color } as ColoredManaSymbol;
  }

  return null;
}

/**
 * Parse a single color character to ManaColor
 */
function parseSingleColor(char: string): ManaColor | null {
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

/**
 * Get the converted mana cost (total mana value)
 */
export function getConvertedManaCost(cost: ManaCost): number {
  return cost.convertedManaCost;
}

/**
 * Format a ManaCost back to string representation
 */
export function formatManaCost(cost: ManaCost): string {
  return cost.symbols.map(formatSymbol).join('');
}

/**
 * Format a single mana symbol to string
 */
function formatSymbol(symbol: ManaSymbol): string {
  switch (symbol.type) {
    case 'generic':
      return `{${symbol.amount}}`;
    case 'colored':
      return `{${symbol.color}}`;
    case 'hybrid':
      return `{${symbol.colors[0]}/${symbol.colors[1]}}`;
    case 'phyrexian':
      return `{${symbol.color}/P}`;
    case 'snow':
      return '{S}';
    case 'x':
      return '{X}';
    default:
      return '';
  }
}

/**
 * Compare two mana costs for sorting
 * Returns negative if a < b, positive if a > b, 0 if equal
 * Primary sort: CMC ascending
 * Secondary sort: Color count ascending
 * Tertiary sort: WUBRG order
 */
export function compareManaCosts(a: ManaCost, b: ManaCost): number {
  // Primary: CMC
  const cmcDiff = a.convertedManaCost - b.convertedManaCost;
  if (cmcDiff !== 0) return cmcDiff;

  // Secondary: Color count
  const aColors = getColoredSymbolCount(a);
  const bColors = getColoredSymbolCount(b);
  const colorCountDiff = aColors - bColors;
  if (colorCountDiff !== 0) return colorCountDiff;

  // Tertiary: WUBRG order comparison
  const aColorValue = getColorOrderValue(a);
  const bColorValue = getColorOrderValue(b);
  return aColorValue - bColorValue;
}

/**
 * Count colored symbols in a mana cost
 */
function getColoredSymbolCount(cost: ManaCost): number {
  return cost.symbols.filter((s) => s.type === 'colored').length;
}

/**
 * Get a numeric value representing color order (WUBRG)
 */
function getColorOrderValue(cost: ManaCost): number {
  let value = 0;
  for (const symbol of cost.symbols) {
    if (symbol.type === 'colored') {
      const colorIndex = (PRIMARY_COLORS as readonly ManaColor[]).indexOf(symbol.color);
      if (colorIndex >= 0) {
        value = value * 10 + colorIndex;
      }
    }
  }
  return value;
}

/**
 * Get all mana symbols from a cost
 */
export function getManaSymbols(cost: ManaCost): ManaSymbol[] {
  return [...cost.symbols];
}

/**
 * Get colored mana requirements from a cost
 * Returns a map of color -> count
 */
export function getColoredManaRequirements(cost: ManaCost): Map<ManaColor, number> {
  const requirements = new Map<ManaColor, number>();

  for (const symbol of cost.symbols) {
    if (symbol.type === 'colored') {
      const current = requirements.get(symbol.color) || 0;
      requirements.set(symbol.color, current + 1);
    }
  }

  return requirements;
}

/**
 * Get the generic mana requirement from a cost
 */
export function getGenericManaRequirement(cost: ManaCost): number {
  return cost.symbols
    .filter((s): s is GenericManaSymbol => s.type === 'generic')
    .reduce((sum, s) => sum + s.amount, 0);
}

/**
 * Check if a mana cost contains X
 */
export function hasXInCost(cost: ManaCost): boolean {
  return cost.symbols.some((s) => s.type === 'x');
}

/**
 * Check if a mana cost is free (CMC 0 and no symbols)
 */
export function isFreeCost(cost: ManaCost): boolean {
  return cost.symbols.length === 0 || (cost.convertedManaCost === 0 && !hasXInCost(cost));
}

/**
 * Create an empty mana cost
 */
export function createEmptyManaCost(): ManaCost {
  return {
    symbols: [],
    convertedManaCost: 0,
  };
}

/**
 * Add two mana costs together
 */
export function addManaCosts(a: ManaCost, b: ManaCost): ManaCost {
  const combined: ManaCost = {
    symbols: [...a.symbols, ...b.symbols],
    convertedManaCost: 0,
  };
  combined.convertedManaCost = calculateCMC(combined);
  return combined;
}
