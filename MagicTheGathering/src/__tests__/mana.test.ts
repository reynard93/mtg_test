import {
  ManaColor,
  ManaPool,
  ManaCost,
  ManaSymbol,
  createEmptyManaPool,
  calculateCMC,
} from '../types/mana';

describe('ManaColor', () => {
  it('should have correct single-letter values', () => {
    expect(ManaColor.White).toBe('W');
    expect(ManaColor.Blue).toBe('U');
    expect(ManaColor.Black).toBe('B');
    expect(ManaColor.Red).toBe('R');
    expect(ManaColor.Green).toBe('G');
    expect(ManaColor.Colorless).toBe('C');
    expect(ManaColor.Generic).toBe('X');
  });

  it('should have 7 colors total (including colorless and generic)', () => {
    const colors = Object.values(ManaColor);
    expect(colors).toHaveLength(7);
  });
});

describe('createEmptyManaPool', () => {
  it('should create a pool with all colors at 0', () => {
    const pool = createEmptyManaPool();
    
    expect(pool[ManaColor.White]).toBe(0);
    expect(pool[ManaColor.Blue]).toBe(0);
    expect(pool[ManaColor.Black]).toBe(0);
    expect(pool[ManaColor.Red]).toBe(0);
    expect(pool[ManaColor.Green]).toBe(0);
    expect(pool[ManaColor.Colorless]).toBe(0);
  });

  it('should create a new pool each time', () => {
    const pool1 = createEmptyManaPool();
    const pool2 = createEmptyManaPool();
    
    expect(pool1).not.toBe(pool2);
    pool1[ManaColor.White] = 5;
    expect(pool2[ManaColor.White]).toBe(0);
  });
});

describe('calculateCMC', () => {
  it('should calculate CMC for generic mana only', () => {
    const cost: ManaCost = {
      symbols: [{ type: 'generic', amount: 3 }],
      convertedManaCost: 3,
    };
    expect(calculateCMC(cost)).toBe(3);
  });

  it('should calculate CMC for colored mana only', () => {
    const cost: ManaCost = {
      symbols: [
        { type: 'colored', color: ManaColor.White },
        { type: 'colored', color: ManaColor.Blue },
      ],
      convertedManaCost: 2,
    };
    expect(calculateCMC(cost)).toBe(2);
  });

  it('should calculate CMC for mixed costs', () => {
    // 2WU = CMC 4
    const cost: ManaCost = {
      symbols: [
        { type: 'generic', amount: 2 },
        { type: 'colored', color: ManaColor.White },
        { type: 'colored', color: ManaColor.Blue },
      ],
      convertedManaCost: 4,
    };
    expect(calculateCMC(cost)).toBe(4);
  });

  it('should count hybrid mana as 1', () => {
    const cost: ManaCost = {
      symbols: [
        { type: 'hybrid', colors: [ManaColor.White, ManaColor.Blue] },
      ],
      convertedManaCost: 1,
    };
    expect(calculateCMC(cost)).toBe(1);
  });

  it('should count phyrexian mana as 1', () => {
    const cost: ManaCost = {
      symbols: [
        { type: 'phyrexian', color: ManaColor.Black },
      ],
      convertedManaCost: 1,
    };
    expect(calculateCMC(cost)).toBe(1);
  });

  it('should count snow mana as 1', () => {
    const cost: ManaCost = {
      symbols: [{ type: 'snow' }],
      convertedManaCost: 1,
    };
    expect(calculateCMC(cost)).toBe(1);
  });

  it('should count X mana as 0', () => {
    const cost: ManaCost = {
      symbols: [
        { type: 'x' },
        { type: 'colored', color: ManaColor.Red },
      ],
      convertedManaCost: 1,
    };
    expect(calculateCMC(cost)).toBe(1);
  });

  it('should handle empty cost', () => {
    const cost: ManaCost = {
      symbols: [],
      convertedManaCost: 0,
    };
    expect(calculateCMC(cost)).toBe(0);
  });

  it('should handle complex costs like 3WUB', () => {
    const cost: ManaCost = {
      symbols: [
        { type: 'generic', amount: 3 },
        { type: 'colored', color: ManaColor.White },
        { type: 'colored', color: ManaColor.Blue },
        { type: 'colored', color: ManaColor.Black },
      ],
      convertedManaCost: 6,
    };
    expect(calculateCMC(cost)).toBe(6);
  });
});

describe('ManaPool operations', () => {
  it('should be mutable', () => {
    const pool = createEmptyManaPool();
    pool[ManaColor.White] = 3;
    pool[ManaColor.Blue] = 2;
    
    expect(pool[ManaColor.White]).toBe(3);
    expect(pool[ManaColor.Blue]).toBe(2);
  });

  it('should calculate total mana', () => {
    const pool = createEmptyManaPool();
    pool[ManaColor.White] = 2;
    pool[ManaColor.Blue] = 1;
    pool[ManaColor.Red] = 3;
    
    const total = Object.values(pool).reduce((sum, val) => sum + val, 0);
    expect(total).toBe(6);
  });
});
