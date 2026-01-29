import { ManaColor } from '../types/mana';
import {
  MANA_COLORS,
  PRIMARY_COLORS,
  PAYABLE_COLORS,
  isMonoColor,
  isMultiColor,
  isColorless,
  getColorIdentity,
  isPrimaryColor,
  getColorIdentityFromCostString,
  formatColorIdentity,
  getColorCount,
  colorIdentitiesEqual,
  isColorIdentitySubset,
  ManaColorInfo,
} from '../mana/colors';

describe('Color Utilities', () => {
  describe('MANA_COLORS constant', () => {
    it('should have all seven mana colors defined', () => {
      expect(Object.keys(MANA_COLORS)).toHaveLength(7);
    });

    it('should have White color with correct properties', () => {
      const white = MANA_COLORS[ManaColor.White];
      expect(white.name).toBe('White');
      expect(white.symbol).toBe('W');
      expect(white.hexColor).toBe('#F8F6D8');
    });

    it('should have Blue color with correct properties', () => {
      const blue = MANA_COLORS[ManaColor.Blue];
      expect(blue.name).toBe('Blue');
      expect(blue.symbol).toBe('U');
      expect(blue.hexColor).toBe('#0E68AB');
    });

    it('should have Black color with correct properties', () => {
      const black = MANA_COLORS[ManaColor.Black];
      expect(black.name).toBe('Black');
      expect(black.symbol).toBe('B');
      expect(black.hexColor).toBe('#150B00');
    });

    it('should have Red color with correct properties', () => {
      const red = MANA_COLORS[ManaColor.Red];
      expect(red.name).toBe('Red');
      expect(red.symbol).toBe('R');
      expect(red.hexColor).toBe('#D3202A');
    });

    it('should have Green color with correct properties', () => {
      const green = MANA_COLORS[ManaColor.Green];
      expect(green.name).toBe('Green');
      expect(green.symbol).toBe('G');
      expect(green.hexColor).toBe('#00733E');
    });

    it('should have Colorless color with correct properties', () => {
      const colorless = MANA_COLORS[ManaColor.Colorless];
      expect(colorless.name).toBe('Colorless');
      expect(colorless.symbol).toBe('C');
      expect(colorless.hexColor).toBe('#CBC2BF');
    });

    it('should have Generic color with correct properties', () => {
      const generic = MANA_COLORS[ManaColor.Generic];
      expect(generic.name).toBe('Generic');
      expect(generic.symbol).toBe('X');
      expect(generic.hexColor).toBe('#CBC2BF');
    });

    it('should have unique hex colors for each color', () => {
      const hexColors = Object.values(MANA_COLORS).map((c) => c.hexColor);
      const uniqueHexColors = new Set(hexColors);
      // Colorless and Generic share the same hex color
      expect(uniqueHexColors.size).toBe(6);
    });

    it('should have unique symbols for each color', () => {
      const symbols = Object.values(MANA_COLORS).map((c) => c.symbol);
      const uniqueSymbols = new Set(symbols);
      expect(uniqueSymbols.size).toBe(7);
    });
  });

  describe('PRIMARY_COLORS constant', () => {
    it('should contain exactly five colors', () => {
      expect(PRIMARY_COLORS).toHaveLength(5);
    });

    it('should be in WUBRG order', () => {
      expect(PRIMARY_COLORS).toEqual([
        ManaColor.White,
        ManaColor.Blue,
        ManaColor.Black,
        ManaColor.Red,
        ManaColor.Green,
      ]);
    });

    it('should not include Colorless', () => {
      expect(PRIMARY_COLORS).not.toContain(ManaColor.Colorless);
    });

    it('should not include Generic', () => {
      expect(PRIMARY_COLORS).not.toContain(ManaColor.Generic);
    });


  });

  describe('PAYABLE_COLORS constant', () => {
    it('should contain exactly six colors', () => {
      expect(PAYABLE_COLORS).toHaveLength(6);
    });

    it('should include all primary colors', () => {
      PRIMARY_COLORS.forEach((color) => {
        expect(PAYABLE_COLORS).toContain(color);
      });
    });

    it('should include Colorless', () => {
      expect(PAYABLE_COLORS).toContain(ManaColor.Colorless);
    });

    it('should not include Generic', () => {
      expect(PAYABLE_COLORS).not.toContain(ManaColor.Generic);
    });

    it('should be in WUBRG + C order', () => {
      expect(PAYABLE_COLORS).toEqual([
        ManaColor.White,
        ManaColor.Blue,
        ManaColor.Black,
        ManaColor.Red,
        ManaColor.Green,
        ManaColor.Colorless,
      ]);
    });


  });

  describe('isPrimaryColor()', () => {
    it('should return true for White', () => {
      expect(isPrimaryColor(ManaColor.White)).toBe(true);
    });

    it('should return true for Blue', () => {
      expect(isPrimaryColor(ManaColor.Blue)).toBe(true);
    });

    it('should return true for Black', () => {
      expect(isPrimaryColor(ManaColor.Black)).toBe(true);
    });

    it('should return true for Red', () => {
      expect(isPrimaryColor(ManaColor.Red)).toBe(true);
    });

    it('should return true for Green', () => {
      expect(isPrimaryColor(ManaColor.Green)).toBe(true);
    });

    it('should return false for Colorless', () => {
      // Colorless is not a primary color
      expect(isPrimaryColor(ManaColor.Colorless)).toBe(false);
    });

    it('should return false for Generic', () => {
      expect(isPrimaryColor(ManaColor.Generic)).toBe(false);
    });
  });

  describe('isMonoColor()', () => {
    it('should return true for single White color', () => {
      const identity = new Set([ManaColor.White]);
      expect(isMonoColor(identity)).toBe(true);
    });

    it('should return true for single Blue color', () => {
      const identity = new Set([ManaColor.Blue]);
      expect(isMonoColor(identity)).toBe(true);
    });

    it('should return true for single Black color', () => {
      const identity = new Set([ManaColor.Black]);
      expect(isMonoColor(identity)).toBe(true);
    });

    it('should return true for single Red color', () => {
      const identity = new Set([ManaColor.Red]);
      expect(isMonoColor(identity)).toBe(true);
    });

    it('should return true for single Green color', () => {
      const identity = new Set([ManaColor.Green]);
      expect(isMonoColor(identity)).toBe(true);
    });

    it('should return false for two colors', () => {
      const identity = new Set([ManaColor.White, ManaColor.Blue]);
      expect(isMonoColor(identity)).toBe(false);
    });

    it('should return false for three colors', () => {
      const identity = new Set([ManaColor.White, ManaColor.Blue, ManaColor.Black]);
      expect(isMonoColor(identity)).toBe(false);
    });

    it('should return false for five colors', () => {
      const identity = new Set([
        ManaColor.White,
        ManaColor.Blue,
        ManaColor.Black,
        ManaColor.Red,
        ManaColor.Green,
      ]);
      expect(isMonoColor(identity)).toBe(false);
    });

    it('should return false for empty identity', () => {
      const identity = new Set<ManaColor>();
      expect(isMonoColor(identity)).toBe(false);
    });

    it('should return false for colorless-only identity', () => {
      // Colorless is not a primary color, so it doesn't count as mono-color
      const identity = new Set([ManaColor.Colorless]);
      expect(isMonoColor(identity)).toBe(false);
    });
  });

  describe('isMultiColor()', () => {
    it('should return false for single color', () => {
      const identity = new Set([ManaColor.White]);
      expect(isMultiColor(identity)).toBe(false);
    });

    it('should return true for two colors', () => {
      const identity = new Set([ManaColor.White, ManaColor.Blue]);
      expect(isMultiColor(identity)).toBe(true);
    });

    it('should return true for three colors', () => {
      const identity = new Set([ManaColor.White, ManaColor.Blue, ManaColor.Black]);
      expect(isMultiColor(identity)).toBe(true);
    });

    it('should return true for four colors', () => {
      const identity = new Set([
        ManaColor.White,
        ManaColor.Blue,
        ManaColor.Black,
        ManaColor.Red,
      ]);
      expect(isMultiColor(identity)).toBe(true);
    });

    it('should return true for five colors', () => {
      const identity = new Set([
        ManaColor.White,
        ManaColor.Blue,
        ManaColor.Black,
        ManaColor.Red,
        ManaColor.Green,
      ]);
      expect(isMultiColor(identity)).toBe(true);
    });

    it('should return false for empty identity', () => {
      const identity = new Set<ManaColor>();
      expect(isMultiColor(identity)).toBe(false);
    });

    it('should return false for colorless identity', () => {
      const identity = new Set([ManaColor.Colorless]);
      expect(isMultiColor(identity)).toBe(false);
    });

    it('should ignore Colorless when counting colors', () => {
      // Colorless is not a primary color, so it doesn't count toward multi-color
      const identity = new Set([ManaColor.White, ManaColor.Colorless]);
      expect(isMultiColor(identity)).toBe(false);
    });

    it('should ignore Generic when counting colors', () => {
      const identity = new Set([ManaColor.White, ManaColor.Generic]);
      expect(isMultiColor(identity)).toBe(false);
    });
  });

  describe('isColorless()', () => {
    it('should return true for empty identity', () => {
      const identity = new Set<ManaColor>();
      expect(isColorless(identity)).toBe(true);
    });

    it('should return true for Colorless only', () => {
      // Colorless is not a primary color, so isColorless returns true
      const identity = new Set([ManaColor.Colorless]);
      expect(isColorless(identity)).toBe(true);
    });

    it('should return true for Generic only', () => {
      const identity = new Set([ManaColor.Generic]);
      expect(isColorless(identity)).toBe(true);
    });

    it('should return true for Colorless and Generic', () => {
      // Neither are primary colors, so isColorless returns true
      const identity = new Set([ManaColor.Colorless, ManaColor.Generic]);
      expect(isColorless(identity)).toBe(true);
    });

    it('should return false for White', () => {
      const identity = new Set([ManaColor.White]);
      expect(isColorless(identity)).toBe(false);
    });

    it('should return false for White and Colorless', () => {
      const identity = new Set([ManaColor.White, ManaColor.Colorless]);
      expect(isColorless(identity)).toBe(false);
    });

    it('should return false for any primary color', () => {
      PRIMARY_COLORS.forEach((color) => {
        const identity = new Set([color]);
        expect(isColorless(identity)).toBe(false);
      });
    });
  });

  describe('getColorIdentity()', () => {
    it('should return empty set for empty array', () => {
      const identity = getColorIdentity([]);
      expect(identity.size).toBe(0);
    });

    it('should return single color for single primary color', () => {
      const identity = getColorIdentity([ManaColor.White]);
      expect(identity).toEqual(new Set([ManaColor.White]));
    });

    it('should return unique colors for duplicate primary colors', () => {
      const identity = getColorIdentity([ManaColor.White, ManaColor.White]);
      expect(identity).toEqual(new Set([ManaColor.White]));
    });

    it('should return multiple colors for multiple primary colors', () => {
      const identity = getColorIdentity([ManaColor.White, ManaColor.Blue, ManaColor.Black]);
      expect(identity).toEqual(
        new Set([ManaColor.White, ManaColor.Blue, ManaColor.Black])
      );
    });

    it('should exclude Colorless from identity', () => {
      // getColorIdentity only includes primary colors
      const identity = getColorIdentity([ManaColor.White, ManaColor.Colorless]);
      expect(identity).toEqual(new Set([ManaColor.White]));
    });

    it('should exclude Generic from identity', () => {
      const identity = getColorIdentity([ManaColor.Blue, ManaColor.Generic]);
      expect(identity).toEqual(new Set([ManaColor.Blue]));
    });

    it('should exclude both Colorless and Generic', () => {
      // getColorIdentity only includes primary colors
      const identity = getColorIdentity([
        ManaColor.White,
        ManaColor.Colorless,
        ManaColor.Generic,
      ]);
      expect(identity).toEqual(new Set([ManaColor.White]));
    });

    it('should return empty set for only Colorless and Generic', () => {
      // getColorIdentity only includes primary colors, neither Colorless nor Generic are primary
      const identity = getColorIdentity([ManaColor.Colorless, ManaColor.Generic]);
      expect(identity.size).toBe(0);
    });

    it('should handle all five primary colors', () => {
      const identity = getColorIdentity([
        ManaColor.White,
        ManaColor.Blue,
        ManaColor.Black,
        ManaColor.Red,
        ManaColor.Green,
      ]);
      expect(identity).toEqual(
        new Set([
          ManaColor.White,
          ManaColor.Blue,
          ManaColor.Black,
          ManaColor.Red,
          ManaColor.Green,
        ])
      );
    });
  });

  describe('getColorIdentityFromCostString()', () => {
    it('should return empty set for empty string', () => {
      const identity = getColorIdentityFromCostString('');
      expect(identity.size).toBe(0);
    });

    it('should parse single White symbol', () => {
      const identity = getColorIdentityFromCostString('{W}');
      expect(identity).toEqual(new Set([ManaColor.White]));
    });

    it('should parse single Blue symbol', () => {
      const identity = getColorIdentityFromCostString('{U}');
      expect(identity).toEqual(new Set([ManaColor.Blue]));
    });

    it('should parse single Black symbol', () => {
      const identity = getColorIdentityFromCostString('{B}');
      expect(identity).toEqual(new Set([ManaColor.Black]));
    });

    it('should parse single Red symbol', () => {
      const identity = getColorIdentityFromCostString('{R}');
      expect(identity).toEqual(new Set([ManaColor.Red]));
    });

    it('should parse single Green symbol', () => {
      const identity = getColorIdentityFromCostString('{G}');
      expect(identity).toEqual(new Set([ManaColor.Green]));
    });

    it('should parse multiple color symbols', () => {
      const identity = getColorIdentityFromCostString('{W}{U}{B}');
      expect(identity).toEqual(new Set([ManaColor.White, ManaColor.Blue, ManaColor.Black]));
    });

    it('should ignore generic mana symbols', () => {
      const identity = getColorIdentityFromCostString('{2}{W}{U}');
      expect(identity).toEqual(new Set([ManaColor.White, ManaColor.Blue]));
    });

    it('should ignore Colorless symbol', () => {
      // getColorIdentityFromCostString only includes primary colors
      const identity = getColorIdentityFromCostString('{W}{C}{U}');
      expect(identity).toEqual(new Set([ManaColor.White, ManaColor.Blue]));
    });

    it('should ignore Generic X symbol', () => {
      const identity = getColorIdentityFromCostString('{X}{W}');
      expect(identity).toEqual(new Set([ManaColor.White]));
    });

    it('should handle duplicate color symbols', () => {
      const identity = getColorIdentityFromCostString('{W}{W}{U}');
      expect(identity).toEqual(new Set([ManaColor.White, ManaColor.Blue]));
    });

    it('should handle all five colors', () => {
      const identity = getColorIdentityFromCostString('{W}{U}{B}{R}{G}');
      expect(identity).toEqual(
        new Set([
          ManaColor.White,
          ManaColor.Blue,
          ManaColor.Black,
          ManaColor.Red,
          ManaColor.Green,
        ])
      );
    });

    it('should be case insensitive', () => {
      const identity = getColorIdentityFromCostString('{w}{u}{b}');
      expect(identity).toEqual(new Set([ManaColor.White, ManaColor.Blue, ManaColor.Black]));
    });

    it('should handle mixed case', () => {
      const identity = getColorIdentityFromCostString('{W}{u}{B}');
      expect(identity).toEqual(new Set([ManaColor.White, ManaColor.Blue, ManaColor.Black]));
    });

    it('should handle complex cost string', () => {
      const identity = getColorIdentityFromCostString('{3}{W}{U}{B}{2}{R}{G}');
      expect(identity).toEqual(
        new Set([
          ManaColor.White,
          ManaColor.Blue,
          ManaColor.Black,
          ManaColor.Red,
          ManaColor.Green,
        ])
      );
    });

    it('should ignore invalid symbols', () => {
      const identity = getColorIdentityFromCostString('{W}{Z}{U}');
      expect(identity).toEqual(new Set([ManaColor.White, ManaColor.Blue]));
    });
  });

  describe('formatColorIdentity()', () => {
    it('should return empty string for empty identity', () => {
      const identity = new Set<ManaColor>();
      expect(formatColorIdentity(identity)).toBe('');
    });

    it('should format single White color', () => {
      const identity = new Set([ManaColor.White]);
      expect(formatColorIdentity(identity)).toBe('W');
    });

    it('should format single Blue color', () => {
      const identity = new Set([ManaColor.Blue]);
      expect(formatColorIdentity(identity)).toBe('U');
    });

    it('should format single Black color', () => {
      const identity = new Set([ManaColor.Black]);
      expect(formatColorIdentity(identity)).toBe('B');
    });

    it('should format single Red color', () => {
      const identity = new Set([ManaColor.Red]);
      expect(formatColorIdentity(identity)).toBe('R');
    });

    it('should format single Green color', () => {
      const identity = new Set([ManaColor.Green]);
      expect(formatColorIdentity(identity)).toBe('G');
    });

    it('should format multiple colors in WUBRG order', () => {
      const identity = new Set([ManaColor.Green, ManaColor.White, ManaColor.Blue]);
      expect(formatColorIdentity(identity)).toBe('WUG');
    });

    it('should format two colors in WUBRG order', () => {
      const identity = new Set([ManaColor.Blue, ManaColor.White]);
      expect(formatColorIdentity(identity)).toBe('WU');
    });

    it('should format three colors in WUBRG order', () => {
      const identity = new Set([ManaColor.Red, ManaColor.White, ManaColor.Black]);
      expect(formatColorIdentity(identity)).toBe('WBR');
    });

    it('should format all five colors in WUBRG order', () => {
      const identity = new Set([
        ManaColor.Green,
        ManaColor.Red,
        ManaColor.Black,
        ManaColor.Blue,
        ManaColor.White,
      ]);
      expect(formatColorIdentity(identity)).toBe('WUBRG');
    });

    it('should ignore Colorless in identity', () => {
      // formatColorIdentity only formats primary colors
      const identity = new Set([ManaColor.White, ManaColor.Colorless]);
      expect(formatColorIdentity(identity)).toBe('W');
    });

    it('should ignore Generic in identity', () => {
      const identity = new Set([ManaColor.Blue, ManaColor.Generic]);
      expect(formatColorIdentity(identity)).toBe('U');
    });

    it('should ignore both Colorless and Generic', () => {
      // formatColorIdentity only formats primary colors
      const identity = new Set([ManaColor.White, ManaColor.Colorless, ManaColor.Generic]);
      expect(formatColorIdentity(identity)).toBe('W');
    });
  });

  describe('getColorCount()', () => {
    it('should return 0 for empty identity', () => {
      const identity = new Set<ManaColor>();
      expect(getColorCount(identity)).toBe(0);
    });

    it('should return 1 for single color', () => {
      const identity = new Set([ManaColor.White]);
      expect(getColorCount(identity)).toBe(1);
    });

    it('should return 2 for two colors', () => {
      const identity = new Set([ManaColor.White, ManaColor.Blue]);
      expect(getColorCount(identity)).toBe(2);
    });

    it('should return 3 for three colors', () => {
      const identity = new Set([ManaColor.White, ManaColor.Blue, ManaColor.Black]);
      expect(getColorCount(identity)).toBe(3);
    });

    it('should return 4 for four colors', () => {
      const identity = new Set([
        ManaColor.White,
        ManaColor.Blue,
        ManaColor.Black,
        ManaColor.Red,
      ]);
      expect(getColorCount(identity)).toBe(4);
    });

    it('should return 5 for all five colors', () => {
      const identity = new Set([
        ManaColor.White,
        ManaColor.Blue,
        ManaColor.Black,
        ManaColor.Red,
        ManaColor.Green,
      ]);
      expect(getColorCount(identity)).toBe(5);
    });

    it('should not count Colorless', () => {
      // getColorCount only counts primary colors
      const identity = new Set([ManaColor.White, ManaColor.Colorless]);
      expect(getColorCount(identity)).toBe(1);
    });

    it('should not count Generic', () => {
      const identity = new Set([ManaColor.Blue, ManaColor.Generic]);
      expect(getColorCount(identity)).toBe(1);
    });

    it('should not count Colorless or Generic', () => {
      // getColorCount only counts primary colors
      const identity = new Set([ManaColor.Colorless, ManaColor.Generic]);
      expect(getColorCount(identity)).toBe(0);
    });
  });

  describe('colorIdentitiesEqual()', () => {
    it('should return true for two empty identities', () => {
      const a = new Set<ManaColor>();
      const b = new Set<ManaColor>();
      expect(colorIdentitiesEqual(a, b)).toBe(true);
    });

    it('should return true for identical single color identities', () => {
      const a = new Set([ManaColor.White]);
      const b = new Set([ManaColor.White]);
      expect(colorIdentitiesEqual(a, b)).toBe(true);
    });

    it('should return true for identical multi-color identities', () => {
      const a = new Set([ManaColor.White, ManaColor.Blue, ManaColor.Black]);
      const b = new Set([ManaColor.Black, ManaColor.White, ManaColor.Blue]);
      expect(colorIdentitiesEqual(a, b)).toBe(true);
    });

    it('should return false for different single colors', () => {
      const a = new Set([ManaColor.White]);
      const b = new Set([ManaColor.Blue]);
      expect(colorIdentitiesEqual(a, b)).toBe(false);
    });

    it('should return false for different multi-color identities', () => {
      const a = new Set([ManaColor.White, ManaColor.Blue]);
      const b = new Set([ManaColor.White, ManaColor.Black]);
      expect(colorIdentitiesEqual(a, b)).toBe(false);
    });

    it('should return false when one is empty and other is not', () => {
      const a = new Set<ManaColor>();
      const b = new Set([ManaColor.White]);
      expect(colorIdentitiesEqual(a, b)).toBe(false);
    });

    it('should return false when sizes differ', () => {
      const a = new Set([ManaColor.White]);
      const b = new Set([ManaColor.White, ManaColor.Blue]);
      expect(colorIdentitiesEqual(a, b)).toBe(false);
    });

    it('should return true for all five colors in different order', () => {
      const a = new Set([
        ManaColor.White,
        ManaColor.Blue,
        ManaColor.Black,
        ManaColor.Red,
        ManaColor.Green,
      ]);
      const b = new Set([
        ManaColor.Green,
        ManaColor.Red,
        ManaColor.Black,
        ManaColor.Blue,
        ManaColor.White,
      ]);
      expect(colorIdentitiesEqual(a, b)).toBe(true);
    });
  });

  describe('isColorIdentitySubset()', () => {
    it('should return true for empty subset of empty superset', () => {
      const subset = new Set<ManaColor>();
      const superset = new Set<ManaColor>();
      expect(isColorIdentitySubset(subset, superset)).toBe(true);
    });

    it('should return true for empty subset of non-empty superset', () => {
      const subset = new Set<ManaColor>();
      const superset = new Set([ManaColor.White]);
      expect(isColorIdentitySubset(subset, superset)).toBe(true);
    });

    it('should return true for identical single color identities', () => {
      const subset = new Set([ManaColor.White]);
      const superset = new Set([ManaColor.White]);
      expect(isColorIdentitySubset(subset, superset)).toBe(true);
    });

    it('should return true for single color subset of multi-color superset', () => {
      const subset = new Set([ManaColor.White]);
      const superset = new Set([ManaColor.White, ManaColor.Blue]);
      expect(isColorIdentitySubset(subset, superset)).toBe(true);
    });

    it('should return true for multi-color subset of larger superset', () => {
      const subset = new Set([ManaColor.White, ManaColor.Blue]);
      const superset = new Set([ManaColor.White, ManaColor.Blue, ManaColor.Black]);
      expect(isColorIdentitySubset(subset, superset)).toBe(true);
    });

    it('should return true for identical multi-color identities', () => {
      const subset = new Set([ManaColor.White, ManaColor.Blue, ManaColor.Black]);
      const superset = new Set([ManaColor.White, ManaColor.Blue, ManaColor.Black]);
      expect(isColorIdentitySubset(subset, superset)).toBe(true);
    });

    it('should return false for non-empty subset of empty superset', () => {
      const subset = new Set([ManaColor.White]);
      const superset = new Set<ManaColor>();
      expect(isColorIdentitySubset(subset, superset)).toBe(false);
    });

    it('should return false when subset has color not in superset', () => {
      const subset = new Set([ManaColor.White, ManaColor.Blue]);
      const superset = new Set([ManaColor.White]);
      expect(isColorIdentitySubset(subset, superset)).toBe(false);
    });

    it('should return false when subset has different color', () => {
      const subset = new Set([ManaColor.Blue]);
      const superset = new Set([ManaColor.White]);
      expect(isColorIdentitySubset(subset, superset)).toBe(false);
    });

    it('should return false when subset has extra color', () => {
      const subset = new Set([ManaColor.White, ManaColor.Blue, ManaColor.Black]);
      const superset = new Set([ManaColor.White, ManaColor.Blue]);
      expect(isColorIdentitySubset(subset, superset)).toBe(false);
    });

    it('should return true for all five colors as subset of all five', () => {
      const subset = new Set([
        ManaColor.White,
        ManaColor.Blue,
        ManaColor.Black,
        ManaColor.Red,
        ManaColor.Green,
      ]);
      const superset = new Set([
        ManaColor.White,
        ManaColor.Blue,
        ManaColor.Black,
        ManaColor.Red,
        ManaColor.Green,
      ]);
      expect(isColorIdentitySubset(subset, superset)).toBe(true);
    });

    it('should return true for four colors as subset of all five', () => {
      const subset = new Set([ManaColor.White, ManaColor.Blue, ManaColor.Black, ManaColor.Red]);
      const superset = new Set([
        ManaColor.White,
        ManaColor.Blue,
        ManaColor.Black,
        ManaColor.Red,
        ManaColor.Green,
      ]);
      expect(isColorIdentitySubset(subset, superset)).toBe(true);
    });
  });

  describe('Integration tests', () => {
    it('should correctly identify mono-white card', () => {
      const costString = '{W}{W}';
      const identity = getColorIdentityFromCostString(costString);
      expect(isMonoColor(identity)).toBe(true);
      expect(formatColorIdentity(identity)).toBe('W');
      expect(getColorCount(identity)).toBe(1);
    });

    it('should correctly identify multi-color card (Azorius)', () => {
      const costString = '{W}{U}{W}';
      const identity = getColorIdentityFromCostString(costString);
      expect(isMultiColor(identity)).toBe(true);
      expect(formatColorIdentity(identity)).toBe('WU');
      expect(getColorCount(identity)).toBe(2);
    });

    it('should correctly identify five-color card', () => {
      const costString = '{W}{U}{B}{R}{G}';
      const identity = getColorIdentityFromCostString(costString);
      expect(isMultiColor(identity)).toBe(true);
      expect(formatColorIdentity(identity)).toBe('WUBRG');
      expect(getColorCount(identity)).toBe(5);
    });

    it('should correctly identify colorless card', () => {
      const costString = '{3}{C}';
      const identity = getColorIdentityFromCostString(costString);
      // Colorless symbol is ignored by getColorIdentityFromCostString
      expect(isColorless(identity)).toBe(true);
      expect(formatColorIdentity(identity)).toBe('');
      expect(getColorCount(identity)).toBe(0);
    });

    it('should correctly identify card with generic mana', () => {
      const costString = '{2}{W}{U}';
      const identity = getColorIdentityFromCostString(costString);
      expect(isMultiColor(identity)).toBe(true);
      expect(formatColorIdentity(identity)).toBe('WU');
      expect(getColorCount(identity)).toBe(2);
    });

    it('should correctly compare two identical identities', () => {
      const identity1 = getColorIdentityFromCostString('{W}{U}{B}');
      const identity2 = getColorIdentityFromCostString('{B}{W}{U}');
      expect(colorIdentitiesEqual(identity1, identity2)).toBe(true);
    });

    it('should correctly identify subset relationships', () => {
      const monoWhite = getColorIdentityFromCostString('{W}');
      const azorious = getColorIdentityFromCostString('{W}{U}');
      const fiveColor = getColorIdentityFromCostString('{W}{U}{B}{R}{G}');

      expect(isColorIdentitySubset(monoWhite, azorious)).toBe(true);
      expect(isColorIdentitySubset(azorious, fiveColor)).toBe(true);
      expect(isColorIdentitySubset(monoWhite, fiveColor)).toBe(true);
      expect(isColorIdentitySubset(fiveColor, monoWhite)).toBe(false);
    });

    it('should handle complex card with all mana types', () => {
      const costString = '{3}{W}{U}{B}{R}{G}{C}{X}';
      const identity = getColorIdentityFromCostString(costString);
      // Colorless and Generic are ignored by getColorIdentityFromCostString
      expect(getColorCount(identity)).toBe(5);
      expect(formatColorIdentity(identity)).toBe('WUBRG');
      expect(isMultiColor(identity)).toBe(true);
    });
  });
});
