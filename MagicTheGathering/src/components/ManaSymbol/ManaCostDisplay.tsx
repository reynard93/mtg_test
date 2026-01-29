import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { ManaSymbol, ManaSymbolType } from './ManaSymbol';

interface ManaCostDisplayProps {
  cost: string;
  size?: number;
  style?: ViewStyle;
  gap?: number;
}

/**
 * Parses a mana cost string like "{2}{W}{W}" or "{X}{R}{R}"
 * and returns an array of mana symbols.
 * 
 * Supports:
 * - Basic mana: {W}, {U}, {B}, {R}, {G}, {C}
 * - Generic mana: {0}, {1}, {2}, ... {20}, {X}
 * - Hybrid mana: {W/U}, {B/R}, {2/W}, etc.
 * - Phyrexian mana: {W/P}, {U/P}, {B/P}, {R/P}, {G/P}
 */
const parseManaCost = (cost: string): ManaSymbolType[] => {
  const symbols: ManaSymbolType[] = [];
  const regex = /\{([^}]+)\}/g;
  let match;
  
  while ((match = regex.exec(cost)) !== null) {
    symbols.push(match[1] as ManaSymbolType);
  }
  
  return symbols;
};

export const ManaCostDisplay: React.FC<ManaCostDisplayProps> = ({ 
  cost, 
  size = 20, 
  style,
  gap = 2 
}) => {
  const symbols = parseManaCost(cost);
  
  if (symbols.length === 0) {
    return null;
  }
  
  return (
    <View style={[styles.container, { gap }, style]} testID="mana-cost-container">
      {symbols.map((symbol, index) => (
        <ManaSymbol 
          key={`${symbol}-${index}`} 
          symbol={symbol} 
          size={size} 
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
});

export default ManaCostDisplay;
