import React from 'react';
import { ViewStyle } from 'react-native';
import { WhiteMana } from './symbols/WhiteMana';
import { BlueMana } from './symbols/BlueMana';
import { BlackMana } from './symbols/BlackMana';
import { RedMana } from './symbols/RedMana';
import { GreenMana } from './symbols/GreenMana';
import { ColorlessMana } from './symbols/ColorlessMana';
import { GenericMana } from './symbols/GenericMana';
import { HybridMana } from './symbols/HybridMana';
import { PhyrexianMana } from './symbols/PhyrexianMana';

export type ManaColor = 'W' | 'U' | 'B' | 'R' | 'G' | 'C';
export type HybridManaSymbol = 
  | 'W/U' | 'W/B' | 'W/R' | 'W/G'
  | 'U/B' | 'U/R' | 'U/G'
  | 'B/R' | 'B/G'
  | 'R/G'
  | '2/W' | '2/U' | '2/B' | '2/R' | '2/G';
export type PhyrexianManaSymbol = 'W/P' | 'U/P' | 'B/P' | 'R/P' | 'G/P';
export type GenericManaSymbol = 'X' | '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | '11' | '12' | '13' | '14' | '15' | '16' | '17' | '18' | '19' | '20';

export type ManaSymbolType = ManaColor | HybridManaSymbol | PhyrexianManaSymbol | GenericManaSymbol | string;

interface ManaSymbolProps {
  symbol: ManaSymbolType;
  size?: number;
  style?: ViewStyle;
}

const HYBRID_SYMBOLS: HybridManaSymbol[] = [
  'W/U', 'W/B', 'W/R', 'W/G',
  'U/B', 'U/R', 'U/G',
  'B/R', 'B/G',
  'R/G',
  '2/W', '2/U', '2/B', '2/R', '2/G'
];

const PHYREXIAN_SYMBOLS: PhyrexianManaSymbol[] = ['W/P', 'U/P', 'B/P', 'R/P', 'G/P'];

/**
 * ManaSymbol - Renders MTG mana symbols
 * 
 * MEMOIZED: Prevents re-render when symbol, size, or style unchanged.
 * Critical optimization since mana symbols are rendered many times per card.
 */
export const ManaSymbol: React.FC<ManaSymbolProps> = React.memo(({ symbol, size = 24, style }) => {
  const upperSymbol = symbol.toUpperCase();
  
  // Check for colored mana
  switch (upperSymbol) {
    case 'W':
      return <WhiteMana size={size} style={style} />;
    case 'U':
      return <BlueMana size={size} style={style} />;
    case 'B':
      return <BlackMana size={size} style={style} />;
    case 'R':
      return <RedMana size={size} style={style} />;
    case 'G':
      return <GreenMana size={size} style={style} />;
    case 'C':
      return <ColorlessMana size={size} style={style} />;
  }
  
  // Check for hybrid mana
  if (HYBRID_SYMBOLS.includes(upperSymbol as HybridManaSymbol)) {
    const [color1, color2] = upperSymbol.split('/') as [string, string];
    return <HybridMana color1={color1} color2={color2} size={size} style={style} />;
  }
  
  // Check for phyrexian mana
  if (PHYREXIAN_SYMBOLS.includes(upperSymbol as PhyrexianManaSymbol)) {
    const color = upperSymbol.split('/')[0] as ManaColor;
    return <PhyrexianMana color={color} size={size} style={style} />;
  }
  
  // Check for X mana
  if (upperSymbol === 'X') {
    return <GenericMana amount="X" size={size} style={style} />;
  }
  
  // Check for generic mana (numbers)
  const numericValue = parseInt(upperSymbol, 10);
  if (!isNaN(numericValue) && numericValue >= 0 && numericValue <= 20) {
    return <GenericMana amount={numericValue} size={size} style={style} />;
  }
  
  // Fallback for unknown symbols - render as generic
  return <GenericMana amount={symbol} size={size} style={style} />;
});

export default ManaSymbol;
