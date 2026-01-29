import {
  validatePayment,
  suggestPayment,
  autoPayment,
  canPaymentSatisfyCost,
  calculateOptimalPayment,
  formatPaymentSuggestion,
  PaymentResult,
} from '../mana/manaPayment';
import { ManaPool } from '../mana/manaPool';
import { ManaColor } from '../types/mana';
import { parseManaString } from '../mana/manaCost';

describe('manaPayment', () => {
  describe('validatePayment', () => {
    it('should return true for exact mana match', () => {
      const pool = new ManaPool({ [ManaColor.White]: 3, [ManaColor.Blue]: 1 });
      const cost = parseManaString('{2}{W}{U}');
      expect(validatePayment(pool, cost)).toBe(true);
    });

    it('should return true for overpayment with generic mana', () => {
      const pool = new ManaPool({ [ManaColor.White]: 3, [ManaColor.Blue]: 2 });
      const cost = parseManaString('{2}{W}{U}');
      expect(validatePayment(pool, cost)).toBe(true);
    });

    it('should return true for overpayment with colored mana', () => {
      const pool = new ManaPool({ [ManaColor.White]: 5 });
      const cost = parseManaString('{2}{W}');
      expect(validatePayment(pool, cost)).toBe(true);
    });

    it('should return false for insufficient colored mana', () => {
      const pool = new ManaPool({ [ManaColor.White]: 1, [ManaColor.Blue]: 1 });
      const cost = parseManaString('{2}{W}{U}');
      expect(validatePayment(pool, cost)).toBe(false);
    });

    it('should return false for insufficient generic mana', () => {
      const pool = new ManaPool({ [ManaColor.White]: 1 });
      const cost = parseManaString('{3}{W}');
      expect(validatePayment(pool, cost)).toBe(false);
    });

    it('should return false for empty pool', () => {
      const pool = new ManaPool();
      const cost = parseManaString('{1}');
      expect(validatePayment(pool, cost)).toBe(false);
    });

    it('should return true for free cost', () => {
      const pool = new ManaPool();
      const cost = parseManaString('');
      expect(validatePayment(pool, cost)).toBe(true);
    });

    it('should handle X costs with xValue = 0', () => {
      const pool = new ManaPool({ [ManaColor.Red]: 3 });
      const cost = parseManaString('{X}{R}');
      expect(validatePayment(pool, cost, 0)).toBe(true);
    });

    it('should handle X costs with positive xValue', () => {
      const pool = new ManaPool({ [ManaColor.Red]: 5 });
      const cost = parseManaString('{X}{R}');
      expect(validatePayment(pool, cost, 3)).toBe(true);
    });

    it('should return false when X cost exceeds available mana', () => {
      const pool = new ManaPool({ [ManaColor.Red]: 2 });
      const cost = parseManaString('{X}{R}');
      expect(validatePayment(pool, cost, 3)).toBe(false);
    });

    it('should handle multiple colored requirements', () => {
      const pool = new ManaPool({
        [ManaColor.White]: 2,
        [ManaColor.Blue]: 1,
        [ManaColor.Black]: 1,
      });
      const cost = parseManaString('{W}{W}{U}{B}');
      expect(validatePayment(pool, cost)).toBe(true);
    });

    it('should return false when one color is insufficient', () => {
      const pool = new ManaPool({
        [ManaColor.White]: 1,
        [ManaColor.Blue]: 1,
        [ManaColor.Black]: 1,
      });
      const cost = parseManaString('{W}{W}{U}{B}');
      expect(validatePayment(pool, cost)).toBe(false);
    });

    it('should allow colorless to pay generic', () => {
      const pool = new ManaPool({ [ManaColor.Colorless]: 3 });
      const cost = parseManaString('{3}');
      expect(validatePayment(pool, cost)).toBe(true);
    });

    it('should allow colored mana to pay generic', () => {
      const pool = new ManaPool({ [ManaColor.Green]: 3 });
      const cost = parseManaString('{3}');
      expect(validatePayment(pool, cost)).toBe(true);
    });
  });

  describe('suggestPayment', () => {
    it('should return null when payment is impossible', () => {
      const pool = new ManaPool({ [ManaColor.White]: 1 });
      const cost = parseManaString('{3}{W}');
      expect(suggestPayment(pool, cost)).toBeNull();
    });

    it('should suggest exact payment for exact match', () => {
      const pool = new ManaPool({ [ManaColor.White]: 3, [ManaColor.Blue]: 1 });
      const cost = parseManaString('{2}{W}{U}');
      const suggestion = suggestPayment(pool, cost);
      expect(suggestion).not.toBeNull();
      expect(suggestion).toHaveLength(4);
    });

    it('should preserve colored mana for generic payment', () => {
      const pool = new ManaPool({
        [ManaColor.Colorless]: 2,
        [ManaColor.White]: 3,
      });
      const cost = parseManaString('{2}');
      const suggestion = suggestPayment(pool, cost);
      expect(suggestion).not.toBeNull();
      // Should use colorless first
      const colorlessUsed = suggestion!.filter(
        (s) => s.type === 'colored' && s.color === ManaColor.Colorless
      ).length;
      expect(colorlessUsed).toBe(2);
    });

    it('should use colored mana for generic when colorless unavailable', () => {
      const pool = new ManaPool({ [ManaColor.White]: 3 });
      const cost = parseManaString('{2}');
      const suggestion = suggestPayment(pool, cost);
      expect(suggestion).not.toBeNull();
      expect(suggestion).toHaveLength(2);
      expect(suggestion![0].type).toBe('colored');
    });

    it('should prioritize colors with most availability for generic', () => {
      const pool = new ManaPool({
        [ManaColor.White]: 1,
        [ManaColor.Blue]: 5,
      });
      const cost = parseManaString('{2}');
      const suggestion = suggestPayment(pool, cost);
      expect(suggestion).not.toBeNull();
      // Should use Blue (more available) before White
      const blueUsed = suggestion!.filter(
        (s) => s.type === 'colored' && s.color === ManaColor.Blue
      ).length;
      expect(blueUsed).toBe(2);
    });

    it('should handle X costs with xValue = 0', () => {
      const pool = new ManaPool({ [ManaColor.Red]: 2 });
      const cost = parseManaString('{X}{R}');
      const suggestion = suggestPayment(pool, cost, 0);
      expect(suggestion).not.toBeNull();
      expect(suggestion).toHaveLength(1);
    });

    it('should handle X costs with positive xValue', () => {
      const pool = new ManaPool({ [ManaColor.Red]: 5 });
      const cost = parseManaString('{X}{R}');
      const suggestion = suggestPayment(pool, cost, 3);
      expect(suggestion).not.toBeNull();
      expect(suggestion).toHaveLength(4); // 3 for X + 1 for R
    });

    it('should allocate colored requirements first', () => {
      const pool = new ManaPool({
        [ManaColor.White]: 3,
        [ManaColor.Blue]: 1,
        [ManaColor.Colorless]: 5,
      });
      const cost = parseManaString('{2}{W}{U}');
      const suggestion = suggestPayment(pool, cost);
      expect(suggestion).not.toBeNull();
      // Should have W and U in suggestion
      const whiteUsed = suggestion!.filter(
        (s) => s.type === 'colored' && s.color === ManaColor.White
      ).length;
      const blueUsed = suggestion!.filter(
        (s) => s.type === 'colored' && s.color === ManaColor.Blue
      ).length;
      expect(whiteUsed).toBe(1);
      expect(blueUsed).toBe(1);
    });

    it('should not modify the original pool', () => {
      const pool = new ManaPool({ [ManaColor.White]: 3 });
      const originalTotal = pool.getTotal();
      const cost = parseManaString('{2}{W}');
      suggestPayment(pool, cost);
      expect(pool.getTotal()).toBe(originalTotal);
    });

    it('should handle complex multi-color costs', () => {
      const pool = new ManaPool({
        [ManaColor.White]: 3,
        [ManaColor.Blue]: 1,
        [ManaColor.Black]: 1,
        [ManaColor.Red]: 1,
        [ManaColor.Green]: 1,
        [ManaColor.Colorless]: 2,
      });
      const cost = parseManaString('{2}{W}{W}{U}{B}{R}{G}');
      const suggestion = suggestPayment(pool, cost);
      expect(suggestion).not.toBeNull();
      // 2 generic + 2 W + 1 U + 1 B + 1 R + 1 G = 8 total
      expect(suggestion).toHaveLength(8);
    });
  });

  describe('autoPayment', () => {
    it('should succeed and return manaUsed for valid payment', () => {
      const pool = new ManaPool({ [ManaColor.White]: 3, [ManaColor.Blue]: 1 });
      const cost = parseManaString('{2}{W}{U}');
      const result = autoPayment(pool, cost);
      expect(result.success).toBe(true);
      expect(result.manaUsed).not.toBeUndefined();
      expect(result.manaUsed).toHaveLength(4);
      expect(result.remaining).toHaveLength(0);
    });

    it('should fail and return error for insufficient mana', () => {
      const pool = new ManaPool({ [ManaColor.White]: 1 });
      const cost = parseManaString('{3}{W}');
      const result = autoPayment(pool, cost);
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
      expect(result.manaUsed).toBeUndefined();
    });

    it('should modify the pool on success', () => {
      const pool = new ManaPool({ [ManaColor.White]: 3 });
      const cost = parseManaString('{2}{W}');
      const initialTotal = pool.getTotal();
      autoPayment(pool, cost);
      expect(pool.getTotal()).toBe(initialTotal - 3);
    });

    it('should not modify the pool on failure', () => {
      const pool = new ManaPool({ [ManaColor.White]: 1 });
      const cost = parseManaString('{3}{W}');
      const initialTotal = pool.getTotal();
      autoPayment(pool, cost);
      expect(pool.getTotal()).toBe(initialTotal);
    });

    it('should return remaining requirements on failure', () => {
      const pool = new ManaPool({ [ManaColor.White]: 1 });
      const cost = parseManaString('{3}{W}');
      const result = autoPayment(pool, cost);
      expect(result.remaining.length).toBeGreaterThan(0);
    });

    it('should handle X costs with xValue = 0', () => {
      const pool = new ManaPool({ [ManaColor.Red]: 2 });
      const cost = parseManaString('{X}{R}');
      const result = autoPayment(pool, cost, 0);
      expect(result.success).toBe(true);
      expect(result.manaUsed).toHaveLength(1);
    });

    it('should handle X costs with positive xValue', () => {
      const pool = new ManaPool({ [ManaColor.Red]: 5 });
      const cost = parseManaString('{X}{R}');
      const result = autoPayment(pool, cost, 3);
      expect(result.success).toBe(true);
      expect(result.manaUsed).toHaveLength(4);
    });

    it('should fail X cost when xValue exceeds available mana', () => {
      const pool = new ManaPool({ [ManaColor.Red]: 2 });
      const cost = parseManaString('{X}{R}');
      const result = autoPayment(pool, cost, 3);
      expect(result.success).toBe(false);
    });

    it('should return PaymentResult structure', () => {
      const pool = new ManaPool({ [ManaColor.White]: 2 });
      const cost = parseManaString('{1}{W}');
      const result = autoPayment(pool, cost);
      expect(result).toHaveProperty('success');
      expect(result).toHaveProperty('remaining');
      expect(result).toHaveProperty('manaUsed');
      // error is optional, only present on failure
      expect(typeof result.success).toBe('boolean');
    });

    it('should clear remaining on success', () => {
      const pool = new ManaPool({ [ManaColor.White]: 3 });
      const cost = parseManaString('{2}{W}');
      const result = autoPayment(pool, cost);
      expect(result.remaining).toHaveLength(0);
    });

    it('should handle free costs', () => {
      const pool = new ManaPool();
      const cost = parseManaString('');
      const result = autoPayment(pool, cost);
      expect(result.success).toBe(true);
      expect(result.manaUsed).toHaveLength(0);
    });
  });

  describe('canPaymentSatisfyCost', () => {
    it('should return true for exact payment', () => {
      const payment: any[] = [
        { type: 'colored', color: ManaColor.White },
        { type: 'colored', color: ManaColor.White },
        { type: 'colored', color: ManaColor.Blue },
        { type: 'colored', color: ManaColor.Colorless },
        { type: 'colored', color: ManaColor.Colorless },
      ];
      const cost = parseManaString('{2}{W}{U}');
      expect(canPaymentSatisfyCost(payment, cost)).toBe(true);
    });

    it('should return true for overpayment', () => {
      const payment: any[] = [
        { type: 'colored', color: ManaColor.White },
        { type: 'colored', color: ManaColor.White },
        { type: 'colored', color: ManaColor.Blue },
        { type: 'colored', color: ManaColor.Colorless },
      ];
      const cost = parseManaString('{2}{W}{U}');
      expect(canPaymentSatisfyCost(payment, cost)).toBe(true);
    });

    it('should return false for insufficient payment', () => {
      const payment: any[] = [
        { type: 'colored', color: ManaColor.White },
        { type: 'colored', color: ManaColor.Blue },
      ];
      const cost = parseManaString('{2}{W}{U}');
      expect(canPaymentSatisfyCost(payment, cost)).toBe(false);
    });

    it('should return false for wrong color', () => {
      const payment: any[] = [
        { type: 'colored', color: ManaColor.Red },
        { type: 'colored', color: ManaColor.Red },
        { type: 'colored', color: ManaColor.Blue },
      ];
      const cost = parseManaString('{2}{W}{U}');
      expect(canPaymentSatisfyCost(payment, cost)).toBe(false);
    });

    it('should handle empty payment', () => {
      const payment: any[] = [];
      const cost = parseManaString('');
      expect(canPaymentSatisfyCost(payment, cost)).toBe(true);
    });

    it('should handle X costs', () => {
      const payment: any[] = [
        { type: 'colored', color: ManaColor.Red },
        { type: 'colored', color: ManaColor.Red },
        { type: 'colored', color: ManaColor.Red },
        { type: 'colored', color: ManaColor.Red },
      ];
      const cost = parseManaString('{X}{R}');
      expect(canPaymentSatisfyCost(payment, cost, 3)).toBe(true);
    });

    it('should ignore generic symbols in payment', () => {
      const payment: any[] = [
        { type: 'colored', color: ManaColor.White },
        { type: 'colored', color: ManaColor.Colorless },
        { type: 'colored', color: ManaColor.Colorless },
        { type: 'generic', amount: 2 },
      ];
      const cost = parseManaString('{2}{W}');
      // Generic symbols in payment are ignored
      expect(canPaymentSatisfyCost(payment, cost)).toBe(true);
    });
  });

  describe('calculateOptimalPayment', () => {
    it('should return null when current cost cannot be paid', () => {
      const pool = new ManaPool({ [ManaColor.White]: 1 });
      const currentCost = parseManaString('{3}{W}');
      const futureCosts = [parseManaString('{U}')];
      expect(calculateOptimalPayment(pool, currentCost, futureCosts)).toBeNull();
    });

    it('should preserve mana needed for future costs', () => {
      const pool = new ManaPool({
        [ManaColor.White]: 3,
        [ManaColor.Blue]: 1,
      });
      const currentCost = parseManaString('{2}');
      const futureCosts = [parseManaString('{U}')];
      const suggestion = calculateOptimalPayment(pool, currentCost, futureCosts);
      expect(suggestion).not.toBeNull();
      // Should use White (not needed for future) instead of Blue
      const whiteUsed = suggestion!.filter(
        (s) => s.type === 'colored' && s.color === ManaColor.White
      ).length;
      expect(whiteUsed).toBe(2);
    });

    it('should use colorless first for generic', () => {
      const pool = new ManaPool({
        [ManaColor.Colorless]: 2,
        [ManaColor.White]: 2,
      });
      const currentCost = parseManaString('{2}');
      const futureCosts = [parseManaString('{W}')];
      const suggestion = calculateOptimalPayment(pool, currentCost, futureCosts);
      expect(suggestion).not.toBeNull();
      const colorlessUsed = suggestion!.filter(
        (s) => s.type === 'colored' && s.color === ManaColor.Colorless
      ).length;
      expect(colorlessUsed).toBe(2);
    });

    it('should handle multiple future costs', () => {
      const pool = new ManaPool({
        [ManaColor.White]: 2,
        [ManaColor.Blue]: 2,
        [ManaColor.Red]: 2,
      });
      const currentCost = parseManaString('{2}');
      const futureCosts = [
        parseManaString('{W}'),
        parseManaString('{U}'),
      ];
      const suggestion = calculateOptimalPayment(pool, currentCost, futureCosts);
      expect(suggestion).not.toBeNull();
      // Should use Red (not needed for future)
      const redUsed = suggestion!.filter(
        (s) => s.type === 'colored' && s.color === ManaColor.Red
      ).length;
      expect(redUsed).toBe(2);
    });

    it('should handle X costs', () => {
      const pool = new ManaPool({
        [ManaColor.Red]: 5,
        [ManaColor.Blue]: 1,
      });
      const currentCost = parseManaString('{X}{R}');
      const futureCosts = [parseManaString('{U}')];
      const suggestion = calculateOptimalPayment(pool, currentCost, futureCosts, 2);
      expect(suggestion).not.toBeNull();
      expect(suggestion).toHaveLength(3); // 2 for X + 1 for R
    });

    it('should not modify the original pool', () => {
      const pool = new ManaPool({
        [ManaColor.White]: 3,
        [ManaColor.Blue]: 1,
      });
      const initialTotal = pool.getTotal();
      const currentCost = parseManaString('{2}');
      const futureCosts = [parseManaString('{U}')];
      calculateOptimalPayment(pool, currentCost, futureCosts);
      expect(pool.getTotal()).toBe(initialTotal);
    });

    it('should handle empty future costs', () => {
      const pool = new ManaPool({
        [ManaColor.White]: 3,
        [ManaColor.Blue]: 1,
      });
      const currentCost = parseManaString('{2}');
      const suggestion = calculateOptimalPayment(pool, currentCost, []);
      expect(suggestion).not.toBeNull();
      expect(suggestion).toHaveLength(2);
    });

    it('should prioritize expendable colors', () => {
      const pool = new ManaPool({
        [ManaColor.White]: 5,
        [ManaColor.Blue]: 1,
        [ManaColor.Red]: 1,
      });
      const currentCost = parseManaString('{3}');
      const futureCosts = [parseManaString('{U}{R}')];
      const suggestion = calculateOptimalPayment(pool, currentCost, futureCosts);
      expect(suggestion).not.toBeNull();
      // Should use White (excess over future needs)
      const whiteUsed = suggestion!.filter(
        (s) => s.type === 'colored' && s.color === ManaColor.White
      ).length;
      expect(whiteUsed).toBe(3);
    });
  });

  describe('formatPaymentSuggestion', () => {
    it('should format colored mana symbols', () => {
      const symbols: any[] = [
        { type: 'colored', color: ManaColor.White },
        { type: 'colored', color: ManaColor.White },
        { type: 'colored', color: ManaColor.Blue },
      ];
      const formatted = formatPaymentSuggestion(symbols);
      expect(formatted).toContain('{W}');
      expect(formatted).toContain('{U}');
    });

    it('should format generic mana symbols', () => {
      const symbols: any[] = [
        { type: 'generic', amount: 2 },
        { type: 'colored', color: ManaColor.White },
      ];
      const formatted = formatPaymentSuggestion(symbols);
      expect(formatted).toContain('{2}');
      expect(formatted).toContain('{W}');
    });

    it('should format empty payment', () => {
      const symbols: any[] = [];
      const formatted = formatPaymentSuggestion(symbols);
      expect(formatted).toBe('');
    });

    it('should group colors in WUBRG order', () => {
      const symbols: any[] = [
        { type: 'colored', color: ManaColor.Red },
        { type: 'colored', color: ManaColor.White },
        { type: 'colored', color: ManaColor.Blue },
      ];
      const formatted = formatPaymentSuggestion(symbols);
      const wIndex = formatted.indexOf('{W}');
      const uIndex = formatted.indexOf('{U}');
      const rIndex = formatted.indexOf('{R}');
      expect(wIndex).toBeLessThan(uIndex);
      expect(uIndex).toBeLessThan(rIndex);
    });

    it('should place generic first', () => {
      const symbols: any[] = [
        { type: 'colored', color: ManaColor.White },
        { type: 'generic', amount: 2 },
      ];
      const formatted = formatPaymentSuggestion(symbols);
      const genericIndex = formatted.indexOf('{2}');
      const whiteIndex = formatted.indexOf('{W}');
      expect(genericIndex).toBeLessThan(whiteIndex);
    });

    it('should handle colorless mana', () => {
      const symbols: any[] = [
        { type: 'colored', color: ManaColor.Colorless },
        { type: 'colored', color: ManaColor.Colorless },
      ];
      const formatted = formatPaymentSuggestion(symbols);
      expect(formatted).toContain('{C}');
    });

    it('should count multiple symbols of same color', () => {
      const symbols: any[] = [
        { type: 'colored', color: ManaColor.White },
        { type: 'colored', color: ManaColor.White },
        { type: 'colored', color: ManaColor.White },
      ];
      const formatted = formatPaymentSuggestion(symbols);
      const matches = formatted.match(/\{W\}/g);
      expect(matches).toHaveLength(3);
    });
  });

  describe('PaymentResult structure', () => {
    it('should have success property', () => {
      const pool = new ManaPool({ [ManaColor.White]: 1 });
      const cost = parseManaString('{1}{W}');
      const result = autoPayment(pool, cost);
      expect(typeof result.success).toBe('boolean');
    });

    it('should have remaining property', () => {
      const pool = new ManaPool({ [ManaColor.White]: 1 });
      const cost = parseManaString('{3}{W}');
      const result = autoPayment(pool, cost);
      expect(Array.isArray(result.remaining)).toBe(true);
    });

    it('should have optional error property', () => {
      const pool = new ManaPool({ [ManaColor.White]: 1 });
      const cost = parseManaString('{3}{W}');
      const result = autoPayment(pool, cost);
      expect(result.error).toBeDefined();
    });

    it('should have optional manaUsed property', () => {
      const pool = new ManaPool({ [ManaColor.White]: 2 });
      const cost = parseManaString('{1}{W}');
      const result = autoPayment(pool, cost);
      expect(result.manaUsed).toBeDefined();
    });

    it('should not have error on success', () => {
      const pool = new ManaPool({ [ManaColor.White]: 2 });
      const cost = parseManaString('{1}{W}');
      const result = autoPayment(pool, cost);
      expect(result.error).toBeUndefined();
    });

    it('should not have manaUsed on failure', () => {
      const pool = new ManaPool({ [ManaColor.White]: 1 });
      const cost = parseManaString('{3}{W}');
      const result = autoPayment(pool, cost);
      expect(result.manaUsed).toBeUndefined();
    });
  });

  describe('X cost scenarios', () => {
    it('should handle X=0 as free generic', () => {
      const pool = new ManaPool({ [ManaColor.Red]: 1 });
      const cost = parseManaString('{X}{R}');
      expect(validatePayment(pool, cost, 0)).toBe(true);
    });

    it('should handle X=1', () => {
      const pool = new ManaPool({ [ManaColor.Red]: 2 });
      const cost = parseManaString('{X}{R}');
      expect(validatePayment(pool, cost, 1)).toBe(true);
    });

    it('should handle X=5', () => {
      const pool = new ManaPool({ [ManaColor.Red]: 6 });
      const cost = parseManaString('{X}{R}');
      expect(validatePayment(pool, cost, 5)).toBe(true);
    });

    it('should fail when X exceeds available mana', () => {
      const pool = new ManaPool({ [ManaColor.Red]: 3 });
      const cost = parseManaString('{X}{R}');
      expect(validatePayment(pool, cost, 5)).toBe(false);
    });

    it('should suggest correct payment for X=2', () => {
      const pool = new ManaPool({ [ManaColor.Blue]: 4 });
      const cost = parseManaString('{X}{U}');
      const suggestion = suggestPayment(pool, cost, 2);
      expect(suggestion).toHaveLength(3); // 2 for X + 1 for U
    });

    it('should auto-pay X costs correctly', () => {
      const pool = new ManaPool({ [ManaColor.Green]: 5 });
      const cost = parseManaString('{X}{G}');
      const result = autoPayment(pool, cost, 3);
      expect(result.success).toBe(true);
      expect(result.manaUsed).toHaveLength(4);
      expect(pool.getTotal()).toBe(1);
    });

    it('should handle multiple X costs', () => {
      const pool = new ManaPool({ [ManaColor.Black]: 10 });
      const cost = parseManaString('{X}{X}{B}');
      expect(validatePayment(pool, cost, 3)).toBe(true);
    });

    it('should calculate optimal payment with X', () => {
      const pool = new ManaPool({
        [ManaColor.Red]: 5,
        [ManaColor.Blue]: 1,
      });
      const currentCost = parseManaString('{X}{R}');
      const futureCosts = [parseManaString('{U}')];
      const suggestion = calculateOptimalPayment(pool, currentCost, futureCosts, 2);
      expect(suggestion).not.toBeNull();
      // Should preserve Blue for future
      const blueUsed = suggestion!.filter(
        (s) => s.type === 'colored' && s.color === ManaColor.Blue
      ).length;
      expect(blueUsed).toBe(0);
    });
  });

  describe('edge cases', () => {
    it('should handle very large mana pools', () => {
      const pool = new ManaPool({
        [ManaColor.White]: 1000,
        [ManaColor.Blue]: 1000,
      });
      const cost = parseManaString('{500}{W}{U}');
      expect(validatePayment(pool, cost)).toBe(true);
    });

    it('should handle very large X values', () => {
      const pool = new ManaPool({ [ManaColor.Red]: 1000 });
      const cost = parseManaString('{X}{R}');
      expect(validatePayment(pool, cost, 500)).toBe(true);
    });

    it('should handle all five colors', () => {
      const pool = new ManaPool({
        [ManaColor.White]: 1,
        [ManaColor.Blue]: 1,
        [ManaColor.Black]: 1,
        [ManaColor.Red]: 1,
        [ManaColor.Green]: 1,
      });
      const cost = parseManaString('{W}{U}{B}{R}{G}');
      expect(validatePayment(pool, cost)).toBe(true);
    });

    it('should handle mixed colorless and colored', () => {
      const pool = new ManaPool({
        [ManaColor.Colorless]: 3,
        [ManaColor.White]: 2,
      });
      const cost = parseManaString('{3}{W}{W}');
      expect(validatePayment(pool, cost)).toBe(true);
    });

    it('should handle payment with only colorless', () => {
      const pool = new ManaPool({ [ManaColor.Colorless]: 5 });
      const cost = parseManaString('{3}');
      expect(validatePayment(pool, cost)).toBe(true);
    });

    it('should handle payment with only colored', () => {
      const pool = new ManaPool({ [ManaColor.White]: 5 });
      const cost = parseManaString('{3}');
      expect(validatePayment(pool, cost)).toBe(true);
    });

    it('should handle zero generic requirement', () => {
      const pool = new ManaPool({ [ManaColor.White]: 2 });
      const cost = parseManaString('{W}{W}');
      expect(validatePayment(pool, cost)).toBe(true);
    });

    it('should handle zero colored requirement', () => {
      const pool = new ManaPool({ [ManaColor.Colorless]: 3 });
      const cost = parseManaString('{3}');
      expect(validatePayment(pool, cost)).toBe(true);
    });
  });
});
