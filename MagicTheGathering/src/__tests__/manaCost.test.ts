import {
  ManaColor,
  ManaCost,
} from '../types/mana';
import {
  parseManaString,
  getConvertedManaCost,
  formatManaCost,
  getManaSymbols,
  hasXInCost,
  getColoredManaRequirements,
  getGenericManaRequirement,
  compareManaCosts,
  createEmptyManaCost,
  addManaCosts,
  isFreeCost,
} from '../mana/manaCost';

describe('parseManaString', () => {
  describe('simple formats', () => {
    it('should parse single white mana {W}', () => {
      const cost = parseManaString('{W}');
      expect(cost.symbols).toHaveLength(1);
      expect(cost.symbols[0]).toEqual({ type: 'colored', color: ManaColor.White });
      expect(cost.convertedManaCost).toBe(1);
    });

    it('should parse single blue mana {U}', () => {
      const cost = parseManaString('{U}');
      expect(cost.symbols).toHaveLength(1);
      expect(cost.symbols[0]).toEqual({ type: 'colored', color: ManaColor.Blue });
    });

    it('should parse single black mana {B}', () => {
      const cost = parseManaString('{B}');
      expect(cost.symbols).toHaveLength(1);
      expect(cost.symbols[0]).toEqual({ type: 'colored', color: ManaColor.Black });
    });

    it('should parse single red mana {R}', () => {
      const cost = parseManaString('{R}');
      expect(cost.symbols).toHaveLength(1);
      expect(cost.symbols[0]).toEqual({ type: 'colored', color: ManaColor.Red });
    });

    it('should parse single green mana {G}', () => {
      const cost = parseManaString('{G}');
      expect(cost.symbols).toHaveLength(1);
      expect(cost.symbols[0]).toEqual({ type: 'colored', color: ManaColor.Green });
    });

    it('should parse colorless mana {C}', () => {
      const cost = parseManaString('{C}');
      expect(cost.symbols).toHaveLength(1);
      expect(cost.symbols[0]).toEqual({ type: 'colored', color: ManaColor.Colorless });
    });

    it('should parse generic mana {2}', () => {
      const cost = parseManaString('{2}');
      expect(cost.symbols).toHaveLength(1);
      expect(cost.symbols[0]).toEqual({ type: 'generic', amount: 2 });
      expect(cost.convertedManaCost).toBe(2);
    });

    it('should parse multi-digit generic mana {10}', () => {
      const cost = parseManaString('{10}');
      expect(cost.symbols).toHaveLength(1);
      expect(cost.symbols[0]).toEqual({ type: 'generic', amount: 10 });
      expect(cost.convertedManaCost).toBe(10);
    });
  });

  describe('complex formats', () => {
    it('should parse {2}{W}{W}', () => {
      const cost = parseManaString('{2}{W}{W}');
      expect(cost.symbols).toHaveLength(3);
      expect(cost.symbols[0]).toEqual({ type: 'generic', amount: 2 });
      expect(cost.symbols[1]).toEqual({ type: 'colored', color: ManaColor.White });
      expect(cost.symbols[2]).toEqual({ type: 'colored', color: ManaColor.White });
      expect(cost.convertedManaCost).toBe(4);
    });

    it('should parse {X}{R}{R}', () => {
      const cost = parseManaString('{X}{R}{R}');
      expect(cost.symbols).toHaveLength(3);
      expect(cost.symbols[0]).toEqual({ type: 'x' });
      expect(cost.symbols[1]).toEqual({ type: 'colored', color: ManaColor.Red });
      expect(cost.symbols[2]).toEqual({ type: 'colored', color: ManaColor.Red });
      expect(cost.convertedManaCost).toBe(2);
      expect(hasXInCost(cost)).toBe(true);
    });

    it('should parse {3}{W}{U}{B}', () => {
      const cost = parseManaString('{3}{W}{U}{B}');
      expect(cost.symbols).toHaveLength(4);
      expect(cost.convertedManaCost).toBe(6);
    });

    it('should parse {5}{G}{G}{G}', () => {
      const cost = parseManaString('{5}{G}{G}{G}');
      expect(cost.symbols).toHaveLength(4);
      expect(cost.convertedManaCost).toBe(8);
    });
  });

  describe('hybrid mana formats', () => {
    it('should parse {W/U}', () => {
      const cost = parseManaString('{W/U}');
      expect(cost.symbols).toHaveLength(1);
      expect(cost.symbols[0]).toEqual({
        type: 'hybrid',
        colors: [ManaColor.White, ManaColor.Blue],
      });
      expect(cost.convertedManaCost).toBe(1);
    });

    it('should parse {B/G}', () => {
      const cost = parseManaString('{B/G}');
      expect(cost.symbols).toHaveLength(1);
      expect(cost.symbols[0]).toEqual({
        type: 'hybrid',
        colors: [ManaColor.Black, ManaColor.Green],
      });
    });

    it('should parse {R/W}', () => {
      const cost = parseManaString('{R/W}');
      expect(cost.symbols).toHaveLength(1);
      expect(cost.symbols[0]).toEqual({
        type: 'hybrid',
        colors: [ManaColor.Red, ManaColor.White],
      });
    });

    it('should parse multiple hybrid symbols {W/U}{B/R}', () => {
      const cost = parseManaString('{W/U}{B/R}');
      expect(cost.symbols).toHaveLength(2);
      expect(cost.symbols[0]).toEqual({
        type: 'hybrid',
        colors: [ManaColor.White, ManaColor.Blue],
      });
      expect(cost.symbols[1]).toEqual({
        type: 'hybrid',
        colors: [ManaColor.Black, ManaColor.Red],
      });
      expect(cost.convertedManaCost).toBe(2);
    });

    it('should parse {2}{W/U}{B/G}', () => {
      const cost = parseManaString('{2}{W/U}{B/G}');
      expect(cost.symbols).toHaveLength(3);
      expect(cost.convertedManaCost).toBe(4);
    });
  });

  describe('phyrexian mana formats', () => {
    it('should parse {W/P}', () => {
      const cost = parseManaString('{W/P}');
      expect(cost.symbols).toHaveLength(1);
      expect(cost.symbols[0]).toEqual({
        type: 'phyrexian',
        color: ManaColor.White,
      });
      expect(cost.convertedManaCost).toBe(1);
    });

    it('should parse {U/P}', () => {
      const cost = parseManaString('{U/P}');
      expect(cost.symbols).toHaveLength(1);
      expect(cost.symbols[0]).toEqual({
        type: 'phyrexian',
        color: ManaColor.Blue,
      });
    });

    it('should parse {B/P}', () => {
      const cost = parseManaString('{B/P}');
      expect(cost.symbols).toHaveLength(1);
      expect(cost.symbols[0]).toEqual({
        type: 'phyrexian',
        color: ManaColor.Black,
      });
    });

    it('should parse {R/P}', () => {
      const cost = parseManaString('{R/P}');
      expect(cost.symbols).toHaveLength(1);
      expect(cost.symbols[0]).toEqual({
        type: 'phyrexian',
        color: ManaColor.Red,
      });
    });

    it('should parse {G/P}', () => {
      const cost = parseManaString('{G/P}');
      expect(cost.symbols).toHaveLength(1);
      expect(cost.symbols[0]).toEqual({
        type: 'phyrexian',
        color: ManaColor.Green,
      });
    });

    it('should parse multiple phyrexian symbols {W/P}{U/P}', () => {
      const cost = parseManaString('{W/P}{U/P}');
      expect(cost.symbols).toHaveLength(2);
      expect(cost.symbols[0]).toEqual({
        type: 'phyrexian',
        color: ManaColor.White,
      });
      expect(cost.symbols[1]).toEqual({
        type: 'phyrexian',
        color: ManaColor.Blue,
      });
      expect(cost.convertedManaCost).toBe(2);
    });

    it('should parse {2}{B/P}{R/P}', () => {
      const cost = parseManaString('{2}{B/P}{R/P}');
      expect(cost.symbols).toHaveLength(3);
      expect(cost.convertedManaCost).toBe(4);
    });
  });

  describe('special mana formats', () => {
    it('should parse X mana {X}', () => {
      const cost = parseManaString('{X}');
      expect(cost.symbols).toHaveLength(1);
      expect(cost.symbols[0]).toEqual({ type: 'x' });
      expect(cost.convertedManaCost).toBe(0);
    });

    it('should parse snow mana {S}', () => {
      const cost = parseManaString('{S}');
      expect(cost.symbols).toHaveLength(1);
      expect(cost.symbols[0]).toEqual({ type: 'snow' });
      expect(cost.convertedManaCost).toBe(1);
    });

    it('should parse {X}{S}', () => {
      const cost = parseManaString('{X}{S}');
      expect(cost.symbols).toHaveLength(2);
      expect(cost.convertedManaCost).toBe(1);
    });

    it('should parse {2}{X}{W}', () => {
      const cost = parseManaString('{2}{X}{W}');
      expect(cost.symbols).toHaveLength(3);
      expect(cost.convertedManaCost).toBe(3);
    });
  });

  describe('non-bracketed format support', () => {
    it('should parse simple format 2WW', () => {
      const cost = parseManaString('2WW');
      expect(cost.symbols).toHaveLength(3);
      expect(cost.symbols[0]).toEqual({ type: 'generic', amount: 2 });
      expect(cost.symbols[1]).toEqual({ type: 'colored', color: ManaColor.White });
      expect(cost.symbols[2]).toEqual({ type: 'colored', color: ManaColor.White });
      expect(cost.convertedManaCost).toBe(4);
    });

    it('should parse 3WUB', () => {
      const cost = parseManaString('3WUB');
      expect(cost.symbols).toHaveLength(4);
      expect(cost.convertedManaCost).toBe(6);
    });

    it('should parse W', () => {
      const cost = parseManaString('W');
      expect(cost.symbols).toHaveLength(1);
      expect(cost.symbols[0]).toEqual({ type: 'colored', color: ManaColor.White });
    });

    it('should parse 5', () => {
      const cost = parseManaString('5');
      expect(cost.symbols).toHaveLength(1);
      expect(cost.symbols[0]).toEqual({ type: 'generic', amount: 5 });
    });
  });

  describe('case insensitivity', () => {
    it('should parse lowercase {w}', () => {
      const cost = parseManaString('{w}');
      expect(cost.symbols).toHaveLength(1);
      expect(cost.symbols[0]).toEqual({ type: 'colored', color: ManaColor.White });
    });

    it('should parse mixed case {2}{w}{u}', () => {
      const cost = parseManaString('{2}{w}{u}');
      expect(cost.symbols).toHaveLength(3);
      expect(cost.convertedManaCost).toBe(4);
    });

    it('should parse lowercase hybrid {w/u}', () => {
      const cost = parseManaString('{w/u}');
      expect(cost.symbols).toHaveLength(1);
      expect(cost.symbols[0]).toEqual({
        type: 'hybrid',
        colors: [ManaColor.White, ManaColor.Blue],
      });
    });

    it('should parse lowercase phyrexian {w/p}', () => {
      const cost = parseManaString('{w/p}');
      expect(cost.symbols).toHaveLength(1);
      expect(cost.symbols[0]).toEqual({
        type: 'phyrexian',
        color: ManaColor.White,
      });
    });
  });

  describe('edge cases', () => {
    it('should parse empty string', () => {
      const cost = parseManaString('');
      expect(cost.symbols).toHaveLength(0);
      expect(cost.convertedManaCost).toBe(0);
    });

    it('should parse whitespace', () => {
      const cost = parseManaString('   ');
      expect(cost.symbols).toHaveLength(0);
      expect(cost.convertedManaCost).toBe(0);
    });

    it('should parse with extra whitespace {2} {W} {W}', () => {
      const cost = parseManaString('{2} {W} {W}');
      expect(cost.symbols).toHaveLength(3);
      expect(cost.convertedManaCost).toBe(4);
    });

    it('should handle very large generic mana {999}', () => {
      const cost = parseManaString('{999}');
      expect(cost.symbols).toHaveLength(1);
      expect(cost.symbols[0]).toEqual({ type: 'generic', amount: 999 });
      expect(cost.convertedManaCost).toBe(999);
    });

    it('should parse complex real-world cost {3}{W}{U}{B}{R}{G}', () => {
      const cost = parseManaString('{3}{W}{U}{B}{R}{G}');
      expect(cost.symbols).toHaveLength(6);
      expect(cost.convertedManaCost).toBe(8);
    });
  });
});

describe('getConvertedManaCost', () => {
  it('should return CMC for simple cost', () => {
    const cost = parseManaString('{2}{W}');
    expect(getConvertedManaCost(cost)).toBe(3);
  });

  it('should return CMC for complex cost', () => {
    const cost = parseManaString('{3}{W}{U}{B}');
    expect(getConvertedManaCost(cost)).toBe(6);
  });

  it('should return 0 for empty cost', () => {
    const cost = createEmptyManaCost();
    expect(getConvertedManaCost(cost)).toBe(0);
  });

  it('should return CMC with X (X does not count)', () => {
    const cost = parseManaString('{X}{R}{R}');
    expect(getConvertedManaCost(cost)).toBe(2);
  });

  it('should return CMC with hybrid mana', () => {
    const cost = parseManaString('{2}{W/U}{B/G}');
    expect(getConvertedManaCost(cost)).toBe(4);
  });

  it('should return CMC with phyrexian mana', () => {
    const cost = parseManaString('{2}{W/P}{U/P}');
    expect(getConvertedManaCost(cost)).toBe(4);
  });
});

describe('formatManaCost', () => {
  it('should format simple cost', () => {
    const cost = parseManaString('{2}{W}');
    expect(formatManaCost(cost)).toBe('{2}{W}');
  });

  it('should format complex cost', () => {
    const cost = parseManaString('{3}{W}{U}{B}');
    expect(formatManaCost(cost)).toBe('{3}{W}{U}{B}');
  });

  it('should format empty cost', () => {
    const cost = createEmptyManaCost();
    expect(formatManaCost(cost)).toBe('');
  });

  it('should format hybrid mana', () => {
    const cost = parseManaString('{W/U}{B/G}');
    expect(formatManaCost(cost)).toBe('{W/U}{B/G}');
  });

  it('should format phyrexian mana', () => {
    const cost = parseManaString('{W/P}{U/P}');
    expect(formatManaCost(cost)).toBe('{W/P}{U/P}');
  });

  it('should format X mana', () => {
    const cost = parseManaString('{X}{R}{R}');
    expect(formatManaCost(cost)).toBe('{X}{R}{R}');
  });

  it('should format snow mana', () => {
    const cost = parseManaString('{S}');
    expect(formatManaCost(cost)).toBe('{S}');
  });

  it('should format complex real-world cost', () => {
    const cost = parseManaString('{3}{W}{U}{B}{R}{G}');
    expect(formatManaCost(cost)).toBe('{3}{W}{U}{B}{R}{G}');
  });

  it('should round-trip parse and format', () => {
    const original = '{2}{W/U}{B/P}{X}{S}';
    const cost = parseManaString(original);
    const formatted = formatManaCost(cost);
    expect(formatted).toBe(original);
  });
});

describe('getManaSymbols', () => {
  it('should return all symbols', () => {
    const cost = parseManaString('{2}{W}{U}');
    const symbols = getManaSymbols(cost);
    expect(symbols).toHaveLength(3);
  });

  it('should return copy of symbols array', () => {
    const cost = parseManaString('{W}');
    const symbols1 = getManaSymbols(cost);
    const symbols2 = getManaSymbols(cost);
    expect(symbols1).not.toBe(symbols2);
    expect(symbols1).toEqual(symbols2);
  });

  it('should return empty array for empty cost', () => {
    const cost = createEmptyManaCost();
    const symbols = getManaSymbols(cost);
    expect(symbols).toHaveLength(0);
  });

  it('should include all symbol types', () => {
    const cost = parseManaString('{2}{W}{W/U}{B/P}{X}{S}');
    const symbols = getManaSymbols(cost);
    expect(symbols).toHaveLength(6);
    expect(symbols.some((s) => s.type === 'generic')).toBe(true);
    expect(symbols.some((s) => s.type === 'colored')).toBe(true);
    expect(symbols.some((s) => s.type === 'hybrid')).toBe(true);
    expect(symbols.some((s) => s.type === 'phyrexian')).toBe(true);
    expect(symbols.some((s) => s.type === 'x')).toBe(true);
    expect(symbols.some((s) => s.type === 'snow')).toBe(true);
  });
});

describe('hasXInCost', () => {
  it('should return true for cost with X', () => {
    const cost = parseManaString('{X}');
    expect(hasXInCost(cost)).toBe(true);
  });

  it('should return true for cost with X and other symbols', () => {
    const cost = parseManaString('{X}{R}{R}');
    expect(hasXInCost(cost)).toBe(true);
  });

  it('should return false for cost without X', () => {
    const cost = parseManaString('{2}{W}{U}');
    expect(hasXInCost(cost)).toBe(false);
  });

  it('should return false for empty cost', () => {
    const cost = createEmptyManaCost();
    expect(hasXInCost(cost)).toBe(false);
  });

  it('should return false for cost with only colored mana', () => {
    const cost = parseManaString('{W}{U}{B}');
    expect(hasXInCost(cost)).toBe(false);
  });

  it('should return false for cost with hybrid and phyrexian', () => {
    const cost = parseManaString('{W/U}{B/P}');
    expect(hasXInCost(cost)).toBe(false);
  });
});

describe('getColoredManaRequirements', () => {
  it('should return empty map for cost with no colored mana', () => {
    const cost = parseManaString('{2}');
    const requirements = getColoredManaRequirements(cost);
    expect(requirements.size).toBe(0);
  });

  it('should count single colored mana', () => {
    const cost = parseManaString('{W}');
    const requirements = getColoredManaRequirements(cost);
    expect(requirements.get(ManaColor.White)).toBe(1);
  });

  it('should count multiple of same color', () => {
    const cost = parseManaString('{W}{W}{W}');
    const requirements = getColoredManaRequirements(cost);
    expect(requirements.get(ManaColor.White)).toBe(3);
  });

  it('should count multiple colors', () => {
    const cost = parseManaString('{W}{U}{B}{R}{G}');
    const requirements = getColoredManaRequirements(cost);
    expect(requirements.get(ManaColor.White)).toBe(1);
    expect(requirements.get(ManaColor.Blue)).toBe(1);
    expect(requirements.get(ManaColor.Black)).toBe(1);
    expect(requirements.get(ManaColor.Red)).toBe(1);
    expect(requirements.get(ManaColor.Green)).toBe(1);
  });

  it('should count mixed colors', () => {
    const cost = parseManaString('{2}{W}{W}{U}{B}');
    const requirements = getColoredManaRequirements(cost);
    expect(requirements.get(ManaColor.White)).toBe(2);
    expect(requirements.get(ManaColor.Blue)).toBe(1);
    expect(requirements.get(ManaColor.Black)).toBe(1);
    expect(requirements.get(ManaColor.Red)).toBeUndefined();
  });

  it('should not count generic mana', () => {
    const cost = parseManaString('{2}{W}');
    const requirements = getColoredManaRequirements(cost);
    expect(requirements.size).toBe(1);
    expect(requirements.get(ManaColor.White)).toBe(1);
  });

  it('should not count hybrid mana', () => {
    const cost = parseManaString('{W/U}');
    const requirements = getColoredManaRequirements(cost);
    expect(requirements.size).toBe(0);
  });

  it('should not count phyrexian mana', () => {
    const cost = parseManaString('{W/P}');
    const requirements = getColoredManaRequirements(cost);
    expect(requirements.size).toBe(0);
  });

  it('should not count X or snow mana', () => {
    const cost = parseManaString('{X}{S}{W}');
    const requirements = getColoredManaRequirements(cost);
    expect(requirements.size).toBe(1);
    expect(requirements.get(ManaColor.White)).toBe(1);
  });

  it('should count colorless mana', () => {
    const cost = parseManaString('{C}');
    const requirements = getColoredManaRequirements(cost);
    expect(requirements.get(ManaColor.Colorless)).toBe(1);
  });

  it('should handle complex cost', () => {
    const cost = parseManaString('{3}{W}{W}{U}{B}{R}{G}{C}');
    const requirements = getColoredManaRequirements(cost);
    expect(requirements.get(ManaColor.White)).toBe(2);
    expect(requirements.get(ManaColor.Blue)).toBe(1);
    expect(requirements.get(ManaColor.Black)).toBe(1);
    expect(requirements.get(ManaColor.Red)).toBe(1);
    expect(requirements.get(ManaColor.Green)).toBe(1);
    expect(requirements.get(ManaColor.Colorless)).toBe(1);
  });
});

describe('getGenericManaRequirement', () => {
  it('should return 0 for cost with no generic mana', () => {
    const cost = parseManaString('{W}{U}');
    expect(getGenericManaRequirement(cost)).toBe(0);
  });

  it('should return generic amount for single generic', () => {
    const cost = parseManaString('{2}');
    expect(getGenericManaRequirement(cost)).toBe(2);
  });

  it('should sum multiple generic symbols', () => {
    const cost = parseManaString('{2}{3}');
    expect(getGenericManaRequirement(cost)).toBe(5);
  });

  it('should return generic from mixed cost', () => {
    const cost = parseManaString('{3}{W}{U}');
    expect(getGenericManaRequirement(cost)).toBe(3);
  });

  it('should return 0 for empty cost', () => {
    const cost = createEmptyManaCost();
    expect(getGenericManaRequirement(cost)).toBe(0);
  });

  it('should not count colored mana', () => {
    const cost = parseManaString('{W}{W}{W}');
    expect(getGenericManaRequirement(cost)).toBe(0);
  });

  it('should not count hybrid mana', () => {
    const cost = parseManaString('{W/U}{B/G}');
    expect(getGenericManaRequirement(cost)).toBe(0);
  });

  it('should not count phyrexian mana', () => {
    const cost = parseManaString('{W/P}{U/P}');
    expect(getGenericManaRequirement(cost)).toBe(0);
  });

  it('should not count X mana', () => {
    const cost = parseManaString('{X}{2}');
    expect(getGenericManaRequirement(cost)).toBe(2);
  });

  it('should not count snow mana', () => {
    const cost = parseManaString('{S}{2}');
    expect(getGenericManaRequirement(cost)).toBe(2);
  });

  it('should handle large generic amounts', () => {
    const cost = parseManaString('{999}');
    expect(getGenericManaRequirement(cost)).toBe(999);
  });
});

describe('compareManaCosts', () => {
  it('should sort by CMC ascending', () => {
    const cost1 = parseManaString('{2}');
    const cost2 = parseManaString('{3}');
    expect(compareManaCosts(cost1, cost2)).toBeLessThan(0);
    expect(compareManaCosts(cost2, cost1)).toBeGreaterThan(0);
  });

  it('should return 0 for equal CMC and colors', () => {
    const cost1 = parseManaString('{2}');
    const cost2 = parseManaString('{2}');
    expect(compareManaCosts(cost1, cost2)).toBe(0);
  });

  it('should sort by color count when CMC equal', () => {
    const cost1 = parseManaString('{2}');
    const cost2 = parseManaString('{W}{U}');
    expect(compareManaCosts(cost1, cost2)).toBeLessThan(0);
  });

  it('should sort by WUBRG order when CMC and color count equal', () => {
    const cost1 = parseManaString('{W}');
    const cost2 = parseManaString('{U}');
    expect(compareManaCosts(cost1, cost2)).toBeLessThan(0);
  });

  it('should handle complex costs', () => {
    const cost1 = parseManaString('{3}{W}{U}');
    const cost2 = parseManaString('{4}{B}');
    // cost1 CMC = 5, cost2 CMC = 5, so compare by color count
    // cost1 has 2 colors, cost2 has 1 color, so cost2 < cost1
    expect(compareManaCosts(cost1, cost2)).toBeGreaterThan(0);
  });

  it('should handle empty costs', () => {
    const cost1 = createEmptyManaCost();
    const cost2 = parseManaString('{W}');
    expect(compareManaCosts(cost1, cost2)).toBeLessThan(0);
  });
});

describe('createEmptyManaCost', () => {
  it('should create cost with no symbols', () => {
    const cost = createEmptyManaCost();
    expect(cost.symbols).toHaveLength(0);
  });

  it('should create cost with CMC 0', () => {
    const cost = createEmptyManaCost();
    expect(cost.convertedManaCost).toBe(0);
  });

  it('should create new instance each time', () => {
    const cost1 = createEmptyManaCost();
    const cost2 = createEmptyManaCost();
    expect(cost1).not.toBe(cost2);
    expect(cost1).toEqual(cost2);
  });
});

describe('addManaCosts', () => {
  it('should add two simple costs', () => {
    const cost1 = parseManaString('{2}');
    const cost2 = parseManaString('{3}');
    const result = addManaCosts(cost1, cost2);
    expect(result.convertedManaCost).toBe(5);
    expect(result.symbols).toHaveLength(2);
  });

  it('should add colored mana costs', () => {
    const cost1 = parseManaString('{W}');
    const cost2 = parseManaString('{U}');
    const result = addManaCosts(cost1, cost2);
    expect(result.convertedManaCost).toBe(2);
    expect(result.symbols).toHaveLength(2);
  });

  it('should add mixed costs', () => {
    const cost1 = parseManaString('{2}{W}');
    const cost2 = parseManaString('{U}{B}');
    const result = addManaCosts(cost1, cost2);
    // {2}{W} = CMC 3, {U}{B} = CMC 2, total = 5
    expect(result.convertedManaCost).toBe(5);
    expect(result.symbols).toHaveLength(4);
  });

  it('should add empty cost', () => {
    const cost1 = parseManaString('{2}{W}');
    const cost2 = createEmptyManaCost();
    const result = addManaCosts(cost1, cost2);
    expect(result.convertedManaCost).toBe(3);
    expect(result.symbols).toHaveLength(2);
  });

  it('should add two empty costs', () => {
    const cost1 = createEmptyManaCost();
    const cost2 = createEmptyManaCost();
    const result = addManaCosts(cost1, cost2);
    expect(result.convertedManaCost).toBe(0);
    expect(result.symbols).toHaveLength(0);
  });

  it('should add complex costs', () => {
    const cost1 = parseManaString('{3}{W}{U}{B}');
    const cost2 = parseManaString('{2}{R}{G}');
    const result = addManaCosts(cost1, cost2);
    // {3}{W}{U}{B} = CMC 6, {2}{R}{G} = CMC 4, total = 10
    // symbols: {3}, {W}, {U}, {B}, {2}, {R}, {G} = 7 symbols
    expect(result.convertedManaCost).toBe(10);
    expect(result.symbols).toHaveLength(7);
  });

  it('should not mutate original costs', () => {
    const cost1 = parseManaString('{2}');
    const cost2 = parseManaString('{3}');
    const originalLength1 = cost1.symbols.length;
    const originalLength2 = cost2.symbols.length;
    addManaCosts(cost1, cost2);
    expect(cost1.symbols).toHaveLength(originalLength1);
    expect(cost2.symbols).toHaveLength(originalLength2);
  });

  it('should add costs with X', () => {
    const cost1 = parseManaString('{X}{R}');
    const cost2 = parseManaString('{2}');
    const result = addManaCosts(cost1, cost2);
    expect(result.convertedManaCost).toBe(3);
    expect(hasXInCost(result)).toBe(true);
  });
});

describe('isFreeCost', () => {
  it('should return true for empty cost', () => {
    const cost = createEmptyManaCost();
    expect(isFreeCost(cost)).toBe(true);
  });

  it('should return false for cost with generic mana', () => {
    const cost = parseManaString('{2}');
    expect(isFreeCost(cost)).toBe(false);
  });

  it('should return false for cost with colored mana', () => {
    const cost = parseManaString('{W}');
    expect(isFreeCost(cost)).toBe(false);
  });

  it('should return false for cost with X', () => {
    const cost = parseManaString('{X}');
    expect(isFreeCost(cost)).toBe(false);
  });

  it('should return false for cost with hybrid mana', () => {
    const cost = parseManaString('{W/U}');
    expect(isFreeCost(cost)).toBe(false);
  });

  it('should return false for cost with phyrexian mana', () => {
    const cost = parseManaString('{W/P}');
    expect(isFreeCost(cost)).toBe(false);
  });

  it('should return false for cost with snow mana', () => {
    const cost = parseManaString('{S}');
    expect(isFreeCost(cost)).toBe(false);
  });
});
