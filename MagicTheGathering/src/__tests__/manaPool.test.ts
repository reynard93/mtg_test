import { ManaPool, createManaPoolFromString } from '../mana/manaPool';
import { ManaColor } from '../types/mana';
import { parseManaString } from '../mana/manaCost';

describe('ManaPool', () => {
  describe('constructor', () => {
    it('should create an empty pool by default', () => {
      const pool = new ManaPool();
      expect(pool.getTotal()).toBe(0);
      expect(pool.isEmpty()).toBe(true);
    });

    it('should initialize with provided mana values', () => {
      const pool = new ManaPool({
        [ManaColor.White]: 2,
        [ManaColor.Blue]: 1,
        [ManaColor.Red]: 3,
      });
      expect(pool.getByColor(ManaColor.White)).toBe(2);
      expect(pool.getByColor(ManaColor.Blue)).toBe(1);
      expect(pool.getByColor(ManaColor.Red)).toBe(3);
      expect(pool.getByColor(ManaColor.Black)).toBe(0);
      expect(pool.getTotal()).toBe(6);
    });

    it('should ignore undefined values in initial pool', () => {
      const pool = new ManaPool({
        [ManaColor.White]: 1,
        [ManaColor.Blue]: undefined,
      });
      expect(pool.getByColor(ManaColor.White)).toBe(1);
      expect(pool.getByColor(ManaColor.Blue)).toBe(0);
    });

    it('should handle partial initialization', () => {
      const pool = new ManaPool({ [ManaColor.Green]: 5 });
      expect(pool.getByColor(ManaColor.Green)).toBe(5);
      expect(pool.getTotal()).toBe(5);
    });
  });

  describe('add()', () => {
    it('should add mana of a specific color', () => {
      const pool = new ManaPool();
      pool.add(ManaColor.White, 3);
      expect(pool.getByColor(ManaColor.White)).toBe(3);
    });

    it('should add to existing mana', () => {
      const pool = new ManaPool({ [ManaColor.Blue]: 2 });
      pool.add(ManaColor.Blue, 3);
      expect(pool.getByColor(ManaColor.Blue)).toBe(5);
    });

    it('should add all five colors', () => {
      const pool = new ManaPool();
      pool.add(ManaColor.White, 1);
      pool.add(ManaColor.Blue, 2);
      pool.add(ManaColor.Black, 3);
      pool.add(ManaColor.Red, 4);
      pool.add(ManaColor.Green, 5);
      pool.add(ManaColor.Colorless, 6);

      expect(pool.getByColor(ManaColor.White)).toBe(1);
      expect(pool.getByColor(ManaColor.Blue)).toBe(2);
      expect(pool.getByColor(ManaColor.Black)).toBe(3);
      expect(pool.getByColor(ManaColor.Red)).toBe(4);
      expect(pool.getByColor(ManaColor.Green)).toBe(5);
      expect(pool.getByColor(ManaColor.Colorless)).toBe(6);
      expect(pool.getTotal()).toBe(21);
    });

    it('should add zero mana without error', () => {
      const pool = new ManaPool();
      pool.add(ManaColor.White, 0);
      expect(pool.getByColor(ManaColor.White)).toBe(0);
    });

    it('should throw error when adding negative mana', () => {
      const pool = new ManaPool();
      expect(() => pool.add(ManaColor.White, -1)).toThrow('Cannot add negative mana');
    });

    it('should throw error when adding generic mana', () => {
      const pool = new ManaPool();
      expect(() => pool.add(ManaColor.Generic, 5)).toThrow(
        'Cannot add generic mana to pool - use a specific color'
      );
    });

    it('should handle large amounts of mana', () => {
      const pool = new ManaPool();
      pool.add(ManaColor.White, 1000);
      expect(pool.getByColor(ManaColor.White)).toBe(1000);
    });
  });

  describe('remove()', () => {
    it('should remove mana of a specific color', () => {
      const pool = new ManaPool({ [ManaColor.White]: 5 });
      const result = pool.remove(ManaColor.White, 2);
      expect(result).toBe(true);
      expect(pool.getByColor(ManaColor.White)).toBe(3);
    });

    it('should return false when insufficient mana', () => {
      const pool = new ManaPool({ [ManaColor.Blue]: 2 });
      const result = pool.remove(ManaColor.Blue, 5);
      expect(result).toBe(false);
      expect(pool.getByColor(ManaColor.Blue)).toBe(2); // unchanged
    });

    it('should remove all mana', () => {
      const pool = new ManaPool({ [ManaColor.Red]: 3 });
      const result = pool.remove(ManaColor.Red, 3);
      expect(result).toBe(true);
      expect(pool.getByColor(ManaColor.Red)).toBe(0);
    });

    it('should remove zero mana without error', () => {
      const pool = new ManaPool({ [ManaColor.Green]: 5 });
      const result = pool.remove(ManaColor.Green, 0);
      expect(result).toBe(true);
      expect(pool.getByColor(ManaColor.Green)).toBe(5);
    });

    it('should return false when removing from empty pool', () => {
      const pool = new ManaPool();
      const result = pool.remove(ManaColor.White, 1);
      expect(result).toBe(false);
    });

    it('should throw error when removing negative mana', () => {
      const pool = new ManaPool();
      expect(() => pool.remove(ManaColor.White, -1)).toThrow('Cannot remove negative mana');
    });

    it('should throw error when removing generic mana', () => {
      const pool = new ManaPool();
      expect(() => pool.remove(ManaColor.Generic, 5)).toThrow(
        'Cannot remove generic mana - specify a color'
      );
    });

    it('should not modify pool on failed removal', () => {
      const pool = new ManaPool({ [ManaColor.Black]: 2 });
      pool.remove(ManaColor.Black, 5);
      expect(pool.getByColor(ManaColor.Black)).toBe(2);
    });
  });

  describe('canPay()', () => {
    it('should return true for free cost', () => {
      const pool = new ManaPool();
      const cost = parseManaString('');
      expect(pool.canPay(cost)).toBe(true);
    });

    it('should return true when pool has exact mana', () => {
      const pool = new ManaPool({ [ManaColor.White]: 2 });
      const cost = parseManaString('{W}{W}');
      expect(pool.canPay(cost)).toBe(true);
    });

    it('should return true when pool has more mana than needed', () => {
      const pool = new ManaPool({ [ManaColor.Blue]: 5 });
      const cost = parseManaString('{U}{U}');
      expect(pool.canPay(cost)).toBe(true);
    });

    it('should return false when insufficient colored mana', () => {
      const pool = new ManaPool({ [ManaColor.Red]: 1 });
      const cost = parseManaString('{R}{R}');
      expect(pool.canPay(cost)).toBe(false);
    });

    it('should return true when generic mana can be paid with colored', () => {
      const pool = new ManaPool({ [ManaColor.Green]: 3 });
      const cost = parseManaString('{2}');
      expect(pool.canPay(cost)).toBe(true);
    });

    it('should return false when insufficient generic mana', () => {
      const pool = new ManaPool({ [ManaColor.White]: 1 });
      const cost = parseManaString('{3}');
      expect(pool.canPay(cost)).toBe(false);
    });

    it('should handle mixed colored and generic costs', () => {
      const pool = new ManaPool({
        [ManaColor.White]: 2,
        [ManaColor.Blue]: 1,
        [ManaColor.Red]: 2,
      });
      const cost = parseManaString('{W}{U}{2}');
      expect(pool.canPay(cost)).toBe(true);
    });

    it('should return false for mixed cost with insufficient mana', () => {
      const pool = new ManaPool({
        [ManaColor.White]: 1,
        [ManaColor.Blue]: 1,
      });
      const cost = parseManaString('{W}{U}{2}');
      expect(pool.canPay(cost)).toBe(false);
    });

    it('should not modify pool when checking', () => {
      const pool = new ManaPool({ [ManaColor.Red]: 5 });
      const cost = parseManaString('{R}{R}');
      pool.canPay(cost);
      expect(pool.getByColor(ManaColor.Red)).toBe(5);
    });

    it('should handle X mana with xValue parameter', () => {
      const pool = new ManaPool({ [ManaColor.Green]: 5 });
      const cost = parseManaString('{X}{G}');
      expect(pool.canPay(cost, 3)).toBe(true);
      expect(pool.canPay(cost, 5)).toBe(false);
    });

    it('should handle X mana with xValue=0', () => {
      const pool = new ManaPool({ [ManaColor.Blue]: 2 });
      const cost = parseManaString('{X}{U}');
      expect(pool.canPay(cost, 0)).toBe(true);
    });

    it('should use colorless mana for generic costs', () => {
      const pool = new ManaPool({ [ManaColor.Colorless]: 3 });
      const cost = parseManaString('{2}');
      expect(pool.canPay(cost)).toBe(true);
    });

    it('should prioritize colored mana for specific requirements', () => {
      const pool = new ManaPool({
        [ManaColor.White]: 2,
        [ManaColor.Blue]: 1,
      });
      const cost = parseManaString('{W}{2}');
      expect(pool.canPay(cost)).toBe(true);
    });
  });

  describe('pay()', () => {
    it('should pay exact cost', () => {
      const pool = new ManaPool({ [ManaColor.White]: 2 });
      const cost = parseManaString('{W}{W}');
      const result = pool.pay(cost);
      expect(result).toBe(true);
      expect(pool.getByColor(ManaColor.White)).toBe(0);
    });

    it('should return false and not modify pool when insufficient mana', () => {
      const pool = new ManaPool({ [ManaColor.Blue]: 1 });
      const cost = parseManaString('{U}{U}');
      const result = pool.pay(cost);
      expect(result).toBe(false);
      expect(pool.getByColor(ManaColor.Blue)).toBe(1);
    });

    it('should pay generic mana from colored mana', () => {
      const pool = new ManaPool({ [ManaColor.Red]: 3 });
      const cost = parseManaString('{2}');
      const result = pool.pay(cost);
      expect(result).toBe(true);
      expect(pool.getByColor(ManaColor.Red)).toBe(1);
    });

    it('should pay generic mana from colorless first', () => {
      const pool = new ManaPool({
        [ManaColor.Colorless]: 2,
        [ManaColor.White]: 2,
      });
      const cost = parseManaString('{2}');
      pool.pay(cost);
      expect(pool.getByColor(ManaColor.Colorless)).toBe(0);
      expect(pool.getByColor(ManaColor.White)).toBe(2);
    });

    it('should pay generic mana from colored when colorless insufficient', () => {
      const pool = new ManaPool({
        [ManaColor.Colorless]: 1,
        [ManaColor.Green]: 2,
      });
      const cost = parseManaString('{2}');
      pool.pay(cost);
      expect(pool.getByColor(ManaColor.Colorless)).toBe(0);
      expect(pool.getByColor(ManaColor.Green)).toBe(1);
    });

    it('should handle mixed colored and generic costs', () => {
      const pool = new ManaPool({
        [ManaColor.White]: 2,
        [ManaColor.Blue]: 2,
      });
      const cost = parseManaString('{W}{2}');
      const result = pool.pay(cost);
      expect(result).toBe(true);
      expect(pool.getByColor(ManaColor.White)).toBe(1);
      expect(pool.getByColor(ManaColor.Blue)).toBe(0);
    });

    it('should pay X mana with xValue', () => {
      const pool = new ManaPool({ [ManaColor.Red]: 5 });
      const cost = parseManaString('{X}{R}');
      const result = pool.pay(cost, 3);
      expect(result).toBe(true);
      expect(pool.getByColor(ManaColor.Red)).toBe(1);
    });

    it('should return false for X mana when insufficient', () => {
      const pool = new ManaPool({ [ManaColor.Green]: 2 });
      const cost = parseManaString('{X}{G}');
      const result = pool.pay(cost, 5);
      expect(result).toBe(false);
      expect(pool.getByColor(ManaColor.Green)).toBe(2);
    });

    it('should pay free cost', () => {
      const pool = new ManaPool({ [ManaColor.White]: 5 });
      const cost = parseManaString('');
      const result = pool.pay(cost);
      expect(result).toBe(true);
      expect(pool.getByColor(ManaColor.White)).toBe(5);
    });

    it('should handle multiple colors in cost', () => {
      const pool = new ManaPool({
        [ManaColor.White]: 1,
        [ManaColor.Blue]: 1,
        [ManaColor.Black]: 1,
      });
      const cost = parseManaString('{W}{U}{B}');
      const result = pool.pay(cost);
      expect(result).toBe(true);
      expect(pool.isEmpty()).toBe(true);
    });

    it('should prioritize colorless for generic costs', () => {
      const pool = new ManaPool({
        [ManaColor.Colorless]: 1,
        [ManaColor.White]: 2,
      });
      const cost = parseManaString('{1}');
      pool.pay(cost);
      expect(pool.getByColor(ManaColor.Colorless)).toBe(0);
      expect(pool.getByColor(ManaColor.White)).toBe(2);
    });

    it('should distribute generic mana across colors', () => {
      const pool = new ManaPool({
        [ManaColor.Red]: 1,
        [ManaColor.Green]: 1,
        [ManaColor.Blue]: 1,
      });
      const cost = parseManaString('{3}');
      const result = pool.pay(cost);
      expect(result).toBe(true);
      expect(pool.isEmpty()).toBe(true);
    });
  });

  describe('empty()', () => {
    it('should empty the pool', () => {
      const pool = new ManaPool({
        [ManaColor.White]: 2,
        [ManaColor.Blue]: 3,
        [ManaColor.Red]: 1,
      });
      pool.empty();
      expect(pool.isEmpty()).toBe(true);
      expect(pool.getTotal()).toBe(0);
    });

    it('should empty all colors', () => {
      const pool = new ManaPool({
        [ManaColor.White]: 1,
        [ManaColor.Blue]: 1,
        [ManaColor.Black]: 1,
        [ManaColor.Red]: 1,
        [ManaColor.Green]: 1,
        [ManaColor.Colorless]: 1,
      });
      pool.empty();
      expect(pool.getByColor(ManaColor.White)).toBe(0);
      expect(pool.getByColor(ManaColor.Blue)).toBe(0);
      expect(pool.getByColor(ManaColor.Black)).toBe(0);
      expect(pool.getByColor(ManaColor.Red)).toBe(0);
      expect(pool.getByColor(ManaColor.Green)).toBe(0);
      expect(pool.getByColor(ManaColor.Colorless)).toBe(0);
    });

    it('should handle emptying already empty pool', () => {
      const pool = new ManaPool();
      pool.empty();
      expect(pool.isEmpty()).toBe(true);
    });
  });

  describe('getTotal()', () => {
    it('should return 0 for empty pool', () => {
      const pool = new ManaPool();
      expect(pool.getTotal()).toBe(0);
    });

    it('should return sum of all colors', () => {
      const pool = new ManaPool({
        [ManaColor.White]: 2,
        [ManaColor.Blue]: 3,
        [ManaColor.Black]: 1,
      });
      expect(pool.getTotal()).toBe(6);
    });

    it('should include colorless in total', () => {
      const pool = new ManaPool({
        [ManaColor.White]: 1,
        [ManaColor.Colorless]: 5,
      });
      expect(pool.getTotal()).toBe(6);
    });

    it('should update after add', () => {
      const pool = new ManaPool();
      pool.add(ManaColor.White, 3);
      expect(pool.getTotal()).toBe(3);
      pool.add(ManaColor.Blue, 2);
      expect(pool.getTotal()).toBe(5);
    });

    it('should update after remove', () => {
      const pool = new ManaPool({ [ManaColor.Red]: 5 });
      pool.remove(ManaColor.Red, 2);
      expect(pool.getTotal()).toBe(3);
    });

    it('should update after pay', () => {
      const pool = new ManaPool({ [ManaColor.Green]: 5 });
      const cost = parseManaString('{2}');
      pool.pay(cost);
      expect(pool.getTotal()).toBe(3);
    });
  });

  describe('getByColor()', () => {
    it('should return mana for specific color', () => {
      const pool = new ManaPool({ [ManaColor.White]: 3 });
      expect(pool.getByColor(ManaColor.White)).toBe(3);
    });

    it('should return 0 for color with no mana', () => {
      const pool = new ManaPool();
      expect(pool.getByColor(ManaColor.Blue)).toBe(0);
    });

    it('should return total for generic color', () => {
      const pool = new ManaPool({
        [ManaColor.White]: 1,
        [ManaColor.Blue]: 2,
        [ManaColor.Red]: 3,
      });
      expect(pool.getByColor(ManaColor.Generic)).toBe(6);
    });

    it('should work for all colors', () => {
      const pool = new ManaPool({
        [ManaColor.White]: 1,
        [ManaColor.Blue]: 2,
        [ManaColor.Black]: 3,
        [ManaColor.Red]: 4,
        [ManaColor.Green]: 5,
        [ManaColor.Colorless]: 6,
      });
      expect(pool.getByColor(ManaColor.White)).toBe(1);
      expect(pool.getByColor(ManaColor.Blue)).toBe(2);
      expect(pool.getByColor(ManaColor.Black)).toBe(3);
      expect(pool.getByColor(ManaColor.Red)).toBe(4);
      expect(pool.getByColor(ManaColor.Green)).toBe(5);
      expect(pool.getByColor(ManaColor.Colorless)).toBe(6);
    });
  });

  describe('clone()', () => {
    it('should create independent copy', () => {
      const pool1 = new ManaPool({ [ManaColor.White]: 3 });
      const pool2 = pool1.clone();

      pool2.add(ManaColor.White, 2);
      expect(pool1.getByColor(ManaColor.White)).toBe(3);
      expect(pool2.getByColor(ManaColor.White)).toBe(5);
    });

    it('should clone all mana values', () => {
      const pool1 = new ManaPool({
        [ManaColor.White]: 1,
        [ManaColor.Blue]: 2,
        [ManaColor.Black]: 3,
        [ManaColor.Red]: 4,
        [ManaColor.Green]: 5,
        [ManaColor.Colorless]: 6,
      });
      const pool2 = pool1.clone();

      expect(pool2.getByColor(ManaColor.White)).toBe(1);
      expect(pool2.getByColor(ManaColor.Blue)).toBe(2);
      expect(pool2.getByColor(ManaColor.Black)).toBe(3);
      expect(pool2.getByColor(ManaColor.Red)).toBe(4);
      expect(pool2.getByColor(ManaColor.Green)).toBe(5);
      expect(pool2.getByColor(ManaColor.Colorless)).toBe(6);
    });

    it('should not affect original when modifying clone', () => {
      const pool1 = new ManaPool({ [ManaColor.Blue]: 5 });
      const pool2 = pool1.clone();

      pool2.remove(ManaColor.Blue, 3);
      expect(pool1.getByColor(ManaColor.Blue)).toBe(5);
      expect(pool2.getByColor(ManaColor.Blue)).toBe(2);
    });

    it('should handle empty pool clone', () => {
      const pool1 = new ManaPool();
      const pool2 = pool1.clone();

      expect(pool2.isEmpty()).toBe(true);
      pool2.add(ManaColor.White, 1);
      expect(pool1.isEmpty()).toBe(true);
    });

    it('should clone after modifications', () => {
      const pool1 = new ManaPool();
      pool1.add(ManaColor.Red, 5);
      pool1.remove(ManaColor.Red, 2);

      const pool2 = pool1.clone();
      expect(pool2.getByColor(ManaColor.Red)).toBe(3);
    });
  });

  describe('isEmpty()', () => {
    it('should return true for empty pool', () => {
      const pool = new ManaPool();
      expect(pool.isEmpty()).toBe(true);
    });

    it('should return false when pool has mana', () => {
      const pool = new ManaPool({ [ManaColor.White]: 1 });
      expect(pool.isEmpty()).toBe(false);
    });

    it('should return true after emptying', () => {
      const pool = new ManaPool({ [ManaColor.Blue]: 5 });
      pool.empty();
      expect(pool.isEmpty()).toBe(true);
    });

    it('should return false with any color', () => {
      const colors = [
        ManaColor.White,
        ManaColor.Blue,
        ManaColor.Black,
        ManaColor.Red,
        ManaColor.Green,
        ManaColor.Colorless,
      ];

      for (const color of colors) {
        const pool = new ManaPool({ [color]: 1 });
        expect(pool.isEmpty()).toBe(false);
      }
    });
  });

  describe('toArray()', () => {
    it('should return empty array for empty pool', () => {
      const pool = new ManaPool();
      expect(pool.toArray()).toEqual([]);
    });

    it('should return array of mana symbols', () => {
      const pool = new ManaPool({ [ManaColor.White]: 2 });
      const symbols = pool.toArray();
      expect(symbols.length).toBe(2);
      expect(symbols[0]).toEqual({ type: 'colored', color: ManaColor.White });
      expect(symbols[1]).toEqual({ type: 'colored', color: ManaColor.White });
    });

    it('should include all colors in array', () => {
      const pool = new ManaPool({
        [ManaColor.White]: 1,
        [ManaColor.Blue]: 1,
        [ManaColor.Black]: 1,
      });
      const symbols = pool.toArray();
      expect(symbols.length).toBe(3);
    });

    it('should maintain color order (WUBRG)', () => {
      const pool = new ManaPool({
        [ManaColor.Green]: 1,
        [ManaColor.White]: 1,
        [ManaColor.Red]: 1,
      });
      const symbols = pool.toArray();
      expect((symbols[0] as any).color).toBe(ManaColor.White);
      expect((symbols[1] as any).color).toBe(ManaColor.Red);
      expect((symbols[2] as any).color).toBe(ManaColor.Green);
    });

    it('should handle large amounts', () => {
      const pool = new ManaPool({ [ManaColor.Blue]: 10 });
      const symbols = pool.toArray();
      expect(symbols.length).toBe(10);
    });
  });

  describe('getData()', () => {
    it('should return copy of pool data', () => {
      const pool = new ManaPool({
        [ManaColor.White]: 2,
        [ManaColor.Blue]: 3,
      });
      const data = pool.getData();
      expect(data[ManaColor.White]).toBe(2);
      expect(data[ManaColor.Blue]).toBe(3);
    });

    it('should return independent copy', () => {
      const pool = new ManaPool({ [ManaColor.Red]: 5 });
      const data = pool.getData();
      data[ManaColor.Red] = 10;
      expect(pool.getByColor(ManaColor.Red)).toBe(5);
    });

    it('should include all colors', () => {
      const pool = new ManaPool({
        [ManaColor.White]: 1,
        [ManaColor.Blue]: 2,
        [ManaColor.Black]: 3,
        [ManaColor.Red]: 4,
        [ManaColor.Green]: 5,
        [ManaColor.Colorless]: 6,
      });
      const data = pool.getData();
      expect(data[ManaColor.White]).toBe(1);
      expect(data[ManaColor.Blue]).toBe(2);
      expect(data[ManaColor.Black]).toBe(3);
      expect(data[ManaColor.Red]).toBe(4);
      expect(data[ManaColor.Green]).toBe(5);
      expect(data[ManaColor.Colorless]).toBe(6);
    });
  });

  describe('toString()', () => {
    it('should return "(empty)" for empty pool', () => {
      const pool = new ManaPool();
      expect(pool.toString()).toBe('(empty)');
    });

    it('should format single color', () => {
      const pool = new ManaPool({ [ManaColor.White]: 2 });
      expect(pool.toString()).toBe('W:2');
    });

    it('should format multiple colors', () => {
      const pool = new ManaPool({
        [ManaColor.White]: 1,
        [ManaColor.Blue]: 2,
      });
      const str = pool.toString();
      expect(str).toContain('W:1');
      expect(str).toContain('U:2');
    });

    it('should use WUBRG order', () => {
      const pool = new ManaPool({
        [ManaColor.Green]: 1,
        [ManaColor.White]: 2,
        [ManaColor.Red]: 3,
      });
      const str = pool.toString();
      const wIndex = str.indexOf('W:2');
      const rIndex = str.indexOf('R:3');
      const gIndex = str.indexOf('G:1');
      expect(wIndex < rIndex && rIndex < gIndex).toBe(true);
    });

    it('should skip colors with zero mana', () => {
      const pool = new ManaPool({
        [ManaColor.White]: 1,
        [ManaColor.Blue]: 0,
      });
      expect(pool.toString()).toBe('W:1');
    });
  });

  describe('createManaPoolFromString()', () => {
    it('should create pool from color string', () => {
      const pool = createManaPoolFromString('WWU');
      expect(pool.getByColor(ManaColor.White)).toBe(2);
      expect(pool.getByColor(ManaColor.Blue)).toBe(1);
    });

    it('should handle numeric prefix', () => {
      const pool = createManaPoolFromString('2W1U');
      expect(pool.getByColor(ManaColor.White)).toBe(2);
      expect(pool.getByColor(ManaColor.Blue)).toBe(1);
    });

    it('should handle all colors', () => {
      const pool = createManaPoolFromString('WUBRG');
      expect(pool.getByColor(ManaColor.White)).toBe(1);
      expect(pool.getByColor(ManaColor.Blue)).toBe(1);
      expect(pool.getByColor(ManaColor.Black)).toBe(1);
      expect(pool.getByColor(ManaColor.Red)).toBe(1);
      expect(pool.getByColor(ManaColor.Green)).toBe(1);
    });

    it('should handle colorless', () => {
      const pool = createManaPoolFromString('3C');
      expect(pool.getByColor(ManaColor.Colorless)).toBe(3);
    });

    it('should handle plain numbers as colorless', () => {
      const pool = createManaPoolFromString('5');
      expect(pool.getByColor(ManaColor.Colorless)).toBe(5);
    });

    it('should handle mixed format', () => {
      const pool = createManaPoolFromString('2W1U3B');
      expect(pool.getByColor(ManaColor.White)).toBe(2);
      expect(pool.getByColor(ManaColor.Blue)).toBe(1);
      expect(pool.getByColor(ManaColor.Black)).toBe(3);
    });

    it('should handle lowercase', () => {
      const pool = createManaPoolFromString('wwu');
      expect(pool.getByColor(ManaColor.White)).toBe(2);
      expect(pool.getByColor(ManaColor.Blue)).toBe(1);
    });

    it('should handle empty string', () => {
      const pool = createManaPoolFromString('');
      expect(pool.isEmpty()).toBe(true);
    });

    it('should handle large numbers', () => {
      const pool = createManaPoolFromString('100W');
      expect(pool.getByColor(ManaColor.White)).toBe(100);
    });
  });

  describe('edge cases and integration', () => {
    it('should handle sequence of operations', () => {
      const pool = new ManaPool();
      pool.add(ManaColor.White, 5);
      pool.add(ManaColor.Blue, 3);
      expect(pool.getTotal()).toBe(8);

      const cost = parseManaString('{W}{W}{U}');
      expect(pool.canPay(cost)).toBe(true);
      pool.pay(cost);
      expect(pool.getByColor(ManaColor.White)).toBe(3);
      expect(pool.getByColor(ManaColor.Blue)).toBe(2);
    });

    it('should handle clone independence through operations', () => {
      const pool1 = new ManaPool({ [ManaColor.Red]: 10 });
      const pool2 = pool1.clone();

      const cost = parseManaString('{3}');
      pool1.pay(cost);
      expect(pool1.getTotal()).toBe(7);
      expect(pool2.getTotal()).toBe(10);
    });

    it('should handle complex payment scenario', () => {
      const pool = new ManaPool({
        [ManaColor.White]: 1,
        [ManaColor.Blue]: 1,
        [ManaColor.Colorless]: 2,
      });
      const cost = parseManaString('{W}{2}');
      expect(pool.canPay(cost)).toBe(true);
      pool.pay(cost);
      expect(pool.getByColor(ManaColor.White)).toBe(0);
      expect(pool.getByColor(ManaColor.Blue)).toBe(1);
      expect(pool.getByColor(ManaColor.Colorless)).toBe(0);
    });

    it('should handle X mana in complex scenario', () => {
      const pool = new ManaPool({
        [ManaColor.Green]: 2,
        [ManaColor.Red]: 3,
      });
      const cost = parseManaString('{X}{G}');
      expect(pool.canPay(cost, 2)).toBe(true);
      pool.pay(cost, 2);
      expect(pool.getTotal()).toBe(2);
    });

    it('should maintain consistency across operations', () => {
      const pool = new ManaPool({ [ManaColor.Blue]: 5 });
      const initial = pool.getTotal();

      pool.add(ManaColor.Blue, 3);
      expect(pool.getTotal()).toBe(initial + 3);

      pool.remove(ManaColor.Blue, 2);
      expect(pool.getTotal()).toBe(initial + 1);

      pool.empty();
      expect(pool.getTotal()).toBe(0);
    });
  });
});
