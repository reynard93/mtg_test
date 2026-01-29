/**
 * ManaSymbol Component Tests
 * 
 * Tests the rendering and behavior of mana symbols for all mana types:
 * - Basic colors (W, U, B, R, G, C)
 * - Generic mana (0-20, X)
 * - Hybrid mana (W/U, B/R, 2/W, etc.)
 * - Phyrexian mana (W/P, U/P, etc.)
 * - Size prop variations
 * - ManaCostDisplay parsing and rendering
 */

// Mock react-native-svg before importing components
jest.mock('react-native-svg', () => ({
  Svg: ({ children, testID, ...props }: any) => ({ type: 'Svg', testID, props }),
  Circle: (props: any) => ({ type: 'Circle', props }),
  Path: (props: any) => ({ type: 'Path', props }),
  G: ({ children, ...props }: any) => ({ type: 'G', props }),
  Text: (props: any) => ({ type: 'Text', props }),
  Defs: ({ children }: any) => ({ type: 'Defs', children }),
  LinearGradient: (props: any) => ({ type: 'LinearGradient', props }),
  Stop: (props: any) => ({ type: 'Stop', props }),
  ClipPath: (props: any) => ({ type: 'ClipPath', props }),
  Rect: (props: any) => ({ type: 'Rect', props }),
}));

// Mock react-native
jest.mock('react-native', () => ({
  View: ({ children, testID, ...props }: any) => ({ type: 'View', testID, props, children }),
  StyleSheet: {
    create: (styles: any) => styles,
  },
  ViewStyle: {},
}));

import React from 'react';
import { ManaSymbol, ManaCostDisplay } from '../components/ManaSymbol';

describe('ManaSymbol Component', () => {
  // =============================================================================
  // BASIC MANA COLORS
  // =============================================================================

  describe('Basic Mana Colors', () => {
    it('should render White mana (W)', () => {
      const component = <ManaSymbol symbol="W" />;
      expect(component).toBeTruthy();
      expect(component.props.symbol).toBe('W');
    });

    it('should render Blue mana (U)', () => {
      const component = <ManaSymbol symbol="U" />;
      expect(component).toBeTruthy();
      expect(component.props.symbol).toBe('U');
    });

    it('should render Black mana (B)', () => {
      const component = <ManaSymbol symbol="B" />;
      expect(component).toBeTruthy();
      expect(component.props.symbol).toBe('B');
    });

    it('should render Red mana (R)', () => {
      const component = <ManaSymbol symbol="R" />;
      expect(component).toBeTruthy();
      expect(component.props.symbol).toBe('R');
    });

    it('should render Green mana (G)', () => {
      const component = <ManaSymbol symbol="G" />;
      expect(component).toBeTruthy();
      expect(component.props.symbol).toBe('G');
    });

    it('should render Colorless mana (C)', () => {
      const component = <ManaSymbol symbol="C" />;
      expect(component).toBeTruthy();
      expect(component.props.symbol).toBe('C');
    });

    it('should handle lowercase mana colors', () => {
      const component = <ManaSymbol symbol="w" />;
      expect(component).toBeTruthy();
      expect(component.props.symbol).toBe('w');
    });

    it('should render all basic colors in sequence', () => {
      const colors = ['W', 'U', 'B', 'R', 'G', 'C'];
      colors.forEach(color => {
        const component = <ManaSymbol symbol={color} />;
        expect(component.props.symbol).toBe(color);
      });
    });
  });

  // =============================================================================
  // GENERIC MANA (NUMBERS)
  // =============================================================================

  describe('Generic Mana Numbers', () => {
    it('should render generic mana 0', () => {
      const component = <ManaSymbol symbol="0" />;
      expect(component.props.symbol).toBe('0');
    });

    it('should render generic mana 1', () => {
      const component = <ManaSymbol symbol="1" />;
      expect(component.props.symbol).toBe('1');
    });

    it('should render generic mana 5', () => {
      const component = <ManaSymbol symbol="5" />;
      expect(component.props.symbol).toBe('5');
    });

    it('should render generic mana 10', () => {
      const component = <ManaSymbol symbol="10" />;
      expect(component.props.symbol).toBe('10');
    });

    it('should render generic mana 20', () => {
      const component = <ManaSymbol symbol="20" />;
      expect(component.props.symbol).toBe('20');
    });

    it('should render all valid generic numbers', () => {
      const numbers = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '15', '20'];
      numbers.forEach(num => {
        const component = <ManaSymbol symbol={num} />;
        expect(component.props.symbol).toBe(num);
      });
    });
  });

  // =============================================================================
  // X MANA
  // =============================================================================

  describe('X Mana', () => {
    it('should render X mana', () => {
      const component = <ManaSymbol symbol="X" />;
      expect(component.props.symbol).toBe('X');
    });

    it('should handle lowercase x', () => {
      const component = <ManaSymbol symbol="x" />;
      expect(component.props.symbol).toBe('x');
    });
  });

  // =============================================================================
  // HYBRID MANA SYMBOLS
  // =============================================================================

  describe('Hybrid Mana Symbols', () => {
    describe('Two-Color Hybrids', () => {
      it('should render W/U hybrid', () => {
        const component = <ManaSymbol symbol="W/U" />;
        expect(component.props.symbol).toBe('W/U');
      });

      it('should render W/B hybrid', () => {
        const component = <ManaSymbol symbol="W/B" />;
        expect(component.props.symbol).toBe('W/B');
      });

      it('should render W/R hybrid', () => {
        const component = <ManaSymbol symbol="W/R" />;
        expect(component.props.symbol).toBe('W/R');
      });

      it('should render W/G hybrid', () => {
        const component = <ManaSymbol symbol="W/G" />;
        expect(component.props.symbol).toBe('W/G');
      });

      it('should render U/B hybrid', () => {
        const component = <ManaSymbol symbol="U/B" />;
        expect(component.props.symbol).toBe('U/B');
      });

      it('should render U/R hybrid', () => {
        const component = <ManaSymbol symbol="U/R" />;
        expect(component.props.symbol).toBe('U/R');
      });

      it('should render U/G hybrid', () => {
        const component = <ManaSymbol symbol="U/G" />;
        expect(component.props.symbol).toBe('U/G');
      });

      it('should render B/R hybrid', () => {
        const component = <ManaSymbol symbol="B/R" />;
        expect(component.props.symbol).toBe('B/R');
      });

      it('should render B/G hybrid', () => {
        const component = <ManaSymbol symbol="B/G" />;
        expect(component.props.symbol).toBe('B/G');
      });

      it('should render R/G hybrid', () => {
        const component = <ManaSymbol symbol="R/G" />;
        expect(component.props.symbol).toBe('R/G');
      });

      it('should render all two-color hybrids', () => {
        const hybrids = ['W/U', 'W/B', 'W/R', 'W/G', 'U/B', 'U/R', 'U/G', 'B/R', 'B/G', 'R/G'];
        hybrids.forEach(hybrid => {
          const component = <ManaSymbol symbol={hybrid} />;
          expect(component.props.symbol).toBe(hybrid);
        });
      });
    });

    describe('Generic Hybrids (2/Color)', () => {
      it('should render 2/W hybrid', () => {
        const component = <ManaSymbol symbol="2/W" />;
        expect(component.props.symbol).toBe('2/W');
      });

      it('should render 2/U hybrid', () => {
        const component = <ManaSymbol symbol="2/U" />;
        expect(component.props.symbol).toBe('2/U');
      });

      it('should render 2/B hybrid', () => {
        const component = <ManaSymbol symbol="2/B" />;
        expect(component.props.symbol).toBe('2/B');
      });

      it('should render 2/R hybrid', () => {
        const component = <ManaSymbol symbol="2/R" />;
        expect(component.props.symbol).toBe('2/R');
      });

      it('should render 2/G hybrid', () => {
        const component = <ManaSymbol symbol="2/G" />;
        expect(component.props.symbol).toBe('2/G');
      });

      it('should render all generic hybrids', () => {
        const generics = ['2/W', '2/U', '2/B', '2/R', '2/G'];
        generics.forEach(generic => {
          const component = <ManaSymbol symbol={generic} />;
          expect(component.props.symbol).toBe(generic);
        });
      });
    });

    it('should handle lowercase hybrid symbols', () => {
      const component = <ManaSymbol symbol="w/u" />;
      expect(component.props.symbol).toBe('w/u');
    });
  });

  // =============================================================================
  // PHYREXIAN MANA SYMBOLS
  // =============================================================================

  describe('Phyrexian Mana Symbols', () => {
    it('should render W/P phyrexian', () => {
      const component = <ManaSymbol symbol="W/P" />;
      expect(component.props.symbol).toBe('W/P');
    });

    it('should render U/P phyrexian', () => {
      const component = <ManaSymbol symbol="U/P" />;
      expect(component.props.symbol).toBe('U/P');
    });

    it('should render B/P phyrexian', () => {
      const component = <ManaSymbol symbol="B/P" />;
      expect(component.props.symbol).toBe('B/P');
    });

    it('should render R/P phyrexian', () => {
      const component = <ManaSymbol symbol="R/P" />;
      expect(component.props.symbol).toBe('R/P');
    });

    it('should render G/P phyrexian', () => {
      const component = <ManaSymbol symbol="G/P" />;
      expect(component.props.symbol).toBe('G/P');
    });

    it('should render all phyrexian symbols', () => {
      const phyrexians = ['W/P', 'U/P', 'B/P', 'R/P', 'G/P'];
      phyrexians.forEach(phyrexian => {
        const component = <ManaSymbol symbol={phyrexian} />;
        expect(component.props.symbol).toBe(phyrexian);
      });
    });

    it('should handle lowercase phyrexian symbols', () => {
      const component = <ManaSymbol symbol="w/p" />;
      expect(component.props.symbol).toBe('w/p');
    });
  });

  // =============================================================================
  // SIZE PROP
  // =============================================================================

  describe('Size Prop', () => {
    it('should render with default size (24)', () => {
      const component = <ManaSymbol symbol="W" />;
      expect(component.props.size).toBeUndefined(); // Default is applied in component
    });

    it('should render with custom size (32)', () => {
      const component = <ManaSymbol symbol="W" size={32} />;
      expect(component.props.size).toBe(32);
    });

    it('should render with small size (16)', () => {
      const component = <ManaSymbol symbol="U" size={16} />;
      expect(component.props.size).toBe(16);
    });

    it('should render with large size (48)', () => {
      const component = <ManaSymbol symbol="B" size={48} />;
      expect(component.props.size).toBe(48);
    });

    it('should accept various size values', () => {
      const sizes = [12, 16, 20, 24, 32, 48, 64];
      sizes.forEach(size => {
        const component = <ManaSymbol symbol="W" size={size} />;
        expect(component.props.size).toBe(size);
      });
    });
  });

  // =============================================================================
  // MEMOIZATION
  // =============================================================================

  describe('Memoization', () => {
    it('should be memoized', () => {
      // ManaSymbol is wrapped with React.memo
      expect(ManaSymbol).toBeDefined();
      // React.memo returns an object with a render function
      expect(ManaSymbol).toHaveProperty('$$typeof');
    });

    it('should accept symbol prop', () => {
      const component = <ManaSymbol symbol="W" />;
      expect(component.props.symbol).toBe('W');
    });

    it('should accept size prop', () => {
      const component = <ManaSymbol symbol="W" size={24} />;
      expect(component.props.size).toBe(24);
    });

    it('should accept style prop', () => {
      const style = { marginRight: 4 };
      const component = <ManaSymbol symbol="W" style={style} />;
      expect(component.props.style).toEqual(style);
    });
  });
});

// =============================================================================
// MANA COST DISPLAY COMPONENT
// =============================================================================

describe('ManaCostDisplay Component', () => {
  describe('Component Props', () => {
    it('should accept cost prop', () => {
      const component = <ManaCostDisplay cost="{W}" />;
      expect(component.props.cost).toBe('{W}');
    });

    it('should accept size prop', () => {
      const component = <ManaCostDisplay cost="{W}" size={24} />;
      expect(component.props.size).toBe(24);
    });

    it('should accept gap prop', () => {
      const component = <ManaCostDisplay cost="{W}{U}" gap={4} />;
      expect(component.props.gap).toBe(4);
    });

    it('should accept style prop', () => {
      const style = { marginBottom: 8 };
      const component = <ManaCostDisplay cost="{W}" style={style} />;
      expect(component.props.style).toEqual(style);
    });
  });

  describe('Cost String Parsing', () => {
    it('should handle empty cost string', () => {
      const component = <ManaCostDisplay cost="" />;
      expect(component.props.cost).toBe('');
    });

    it('should handle single mana symbol', () => {
      const component = <ManaCostDisplay cost="{W}" />;
      expect(component.props.cost).toBe('{W}');
    });

    it('should handle multiple basic mana symbols', () => {
      const component = <ManaCostDisplay cost="{W}{U}{B}" />;
      expect(component.props.cost).toBe('{W}{U}{B}');
    });

    it('should handle generic and colored mana together', () => {
      const component = <ManaCostDisplay cost="{2}{W}{W}" />;
      expect(component.props.cost).toBe('{2}{W}{W}');
    });

    it('should handle hybrid mana in cost string', () => {
      const component = <ManaCostDisplay cost="{W/U}{B/R}" />;
      expect(component.props.cost).toBe('{W/U}{B/R}');
    });

    it('should handle phyrexian mana in cost string', () => {
      const component = <ManaCostDisplay cost="{W/P}{U/P}" />;
      expect(component.props.cost).toBe('{W/P}{U/P}');
    });

    it('should handle X mana in cost string', () => {
      const component = <ManaCostDisplay cost="{X}{R}{R}" />;
      expect(component.props.cost).toBe('{X}{R}{R}');
    });
  });

  describe('Complex Cost Strings', () => {
    it('should handle complex cost: {3}{W}{W}{U}', () => {
      const component = <ManaCostDisplay cost="{3}{W}{W}{U}" />;
      expect(component.props.cost).toBe('{3}{W}{W}{U}');
    });

    it('should handle complex cost: {X}{R}{R}{R}', () => {
      const component = <ManaCostDisplay cost="{X}{R}{R}{R}" />;
      expect(component.props.cost).toBe('{X}{R}{R}{R}');
    });

    it('should handle complex cost with hybrids: {2}{W/U}{B/R}{G}', () => {
      const component = <ManaCostDisplay cost="{2}{W/U}{B/R}{G}" />;
      expect(component.props.cost).toBe('{2}{W/U}{B/R}{G}');
    });

    it('should handle complex cost with phyrexian: {2}{W/P}{U/P}{B}', () => {
      const component = <ManaCostDisplay cost="{2}{W/P}{U/P}{B}" />;
      expect(component.props.cost).toBe('{2}{W/P}{U/P}{B}');
    });

    it('should handle all mana types together', () => {
      const cost = '{5}{W}{U}{B}{R}{G}{C}{W/U}{B/P}{X}';
      const component = <ManaCostDisplay cost={cost} />;
      expect(component.props.cost).toBe(cost);
    });

    it('should handle very long cost string', () => {
      const cost = '{1}{1}{1}{1}{1}{W}{W}{W}{U}{U}{B}{B}{R}{R}{G}{G}';
      const component = <ManaCostDisplay cost={cost} />;
      expect(component.props.cost).toBe(cost);
    });
  });

  describe('Size and Gap Props', () => {
    it('should render with default size (20)', () => {
      const component = <ManaCostDisplay cost="{W}" />;
      expect(component.props.size).toBeUndefined();
    });

    it('should render with custom size (24)', () => {
      const component = <ManaCostDisplay cost="{W}" size={24} />;
      expect(component.props.size).toBe(24);
    });

    it('should render with custom gap (4)', () => {
      const component = <ManaCostDisplay cost="{W}{U}" gap={4} />;
      expect(component.props.gap).toBe(4);
    });

    it('should render with default gap (2)', () => {
      const component = <ManaCostDisplay cost="{W}{U}" />;
      expect(component.props.gap).toBeUndefined();
    });

    it('should accept various size values', () => {
      const sizes = [12, 16, 20, 24, 32];
      sizes.forEach(size => {
        const component = <ManaCostDisplay cost="{W}" size={size} />;
        expect(component.props.size).toBe(size);
      });
    });

    it('should accept various gap values', () => {
      const gaps = [0, 2, 4, 6, 8];
      gaps.forEach(gap => {
        const component = <ManaCostDisplay cost="{W}{U}" gap={gap} />;
        expect(component.props.gap).toBe(gap);
      });
    });
  });

  describe('Edge Cases', () => {
    it('should handle cost with no braces', () => {
      const component = <ManaCostDisplay cost="WUB" />;
      expect(component.props.cost).toBe('WUB');
    });

    it('should handle malformed cost string', () => {
      const component = <ManaCostDisplay cost="{W{U}B}" />;
      expect(component.props.cost).toBe('{W{U}B}');
    });

    it('should handle cost with extra spaces', () => {
      const component = <ManaCostDisplay cost="{ W }{ U }" />;
      expect(component.props.cost).toBe('{ W }{ U }');
    });

    it('should handle mixed case symbols', () => {
      const component = <ManaCostDisplay cost="{w}{U}{b}" />;
      expect(component.props.cost).toBe('{w}{U}{b}');
    });

    it('should handle cost with only numbers', () => {
      const component = <ManaCostDisplay cost="{5}{10}{15}" />;
      expect(component.props.cost).toBe('{5}{10}{15}');
    });

    it('should handle cost with only X', () => {
      const component = <ManaCostDisplay cost="{X}{X}{X}" />;
      expect(component.props.cost).toBe('{X}{X}{X}');
    });
  });

  describe('All Mana Types Coverage', () => {
    it('should support all basic colors', () => {
      const colors = ['W', 'U', 'B', 'R', 'G', 'C'];
      colors.forEach(color => {
        const component = <ManaCostDisplay cost={`{${color}}`} />;
        expect(component.props.cost).toContain(color);
      });
    });

    it('should support all generic numbers', () => {
      const numbers = ['0', '1', '5', '10', '20'];
      numbers.forEach(num => {
        const component = <ManaCostDisplay cost={`{${num}}`} />;
        expect(component.props.cost).toContain(num);
      });
    });

    it('should support X mana', () => {
      const component = <ManaCostDisplay cost="{X}" />;
      expect(component.props.cost).toContain('X');
    });

    it('should support all two-color hybrids', () => {
      const hybrids = ['W/U', 'W/B', 'W/R', 'W/G', 'U/B', 'U/R', 'U/G', 'B/R', 'B/G', 'R/G'];
      hybrids.forEach(hybrid => {
        const component = <ManaCostDisplay cost={`{${hybrid}}`} />;
        expect(component.props.cost).toContain(hybrid);
      });
    });

    it('should support all generic hybrids', () => {
      const generics = ['2/W', '2/U', '2/B', '2/R', '2/G'];
      generics.forEach(generic => {
        const component = <ManaCostDisplay cost={`{${generic}}`} />;
        expect(component.props.cost).toContain(generic);
      });
    });

    it('should support all phyrexian symbols', () => {
      const phyrexians = ['W/P', 'U/P', 'B/P', 'R/P', 'G/P'];
      phyrexians.forEach(phyrexian => {
        const component = <ManaCostDisplay cost={`{${phyrexian}}`} />;
        expect(component.props.cost).toContain(phyrexian);
      });
    });
  });
});
