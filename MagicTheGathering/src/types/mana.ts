export enum ManaColor {
  White = 'W',
  Blue = 'U',
  Black = 'B',
  Red = 'R',
  Green = 'G',
  Colorless = 'C',
  Generic = 'X',
}

export type ColoredManaSymbol = {
  type: 'colored';
  color: Exclude<ManaColor, ManaColor.Generic>;
};

export type GenericManaSymbol = {
  type: 'generic';
  amount: number;
};

export type HybridManaSymbol = {
  type: 'hybrid';
  colors: [ManaColor, ManaColor];
};

export type PhyrexianManaSymbol = {
  type: 'phyrexian';
  color: ManaColor;
};

export type SnowManaSymbol = {
  type: 'snow';
};

export type XManaSymbol = {
  type: 'x';
};

export type ManaSymbol =
  | ColoredManaSymbol
  | GenericManaSymbol
  | HybridManaSymbol
  | PhyrexianManaSymbol
  | SnowManaSymbol
  | XManaSymbol;

export interface ManaCost {
  symbols: ManaSymbol[];
  convertedManaCost: number;
}

export interface ManaPool {
  [ManaColor.White]: number;
  [ManaColor.Blue]: number;
  [ManaColor.Black]: number;
  [ManaColor.Red]: number;
  [ManaColor.Green]: number;
  [ManaColor.Colorless]: number;
}

export const createEmptyManaPool = (): ManaPool => ({
  [ManaColor.White]: 0,
  [ManaColor.Blue]: 0,
  [ManaColor.Black]: 0,
  [ManaColor.Red]: 0,
  [ManaColor.Green]: 0,
  [ManaColor.Colorless]: 0,
});

export const calculateCMC = (cost: ManaCost): number => {
  return cost.symbols.reduce((total, symbol) => {
    switch (symbol.type) {
      case 'generic':
        return total + symbol.amount;
      case 'colored':
      case 'phyrexian':
      case 'snow':
        return total + 1;
      case 'hybrid':
        return total + 1;
      case 'x':
        return total;
      default:
        return total;
    }
  }, 0);
};

export type ColorIdentity = Set<ManaColor>;
