import React, { ReactNode } from 'react';
import { View, StyleSheet, ViewStyle, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, {
  Path,
  Defs,
  LinearGradient as SvgGradient,
  Stop,
  G,
} from 'react-native-svg';
import { ManaColor } from '../../../types/mana';
import { CardBorder, BorderStyle } from '../CardBorder';
import { getFrameColors, getSplitFrameGradient, FrameColorPalette } from '../FrameColors';

interface LoyaltyAbility {
  /** Loyalty cost: positive for +, negative for -, 0 for static */
  cost: number;
  /** Ability text (not rendered, just for structure) */
  text?: string;
}

interface PlaneswalkerFrameProps {
  /** Card colors for frame styling */
  colors: ManaColor[];
  /** Starting loyalty */
  loyalty?: number;
  /** Loyalty abilities (up to 4) */
  abilities?: LoyaltyAbility[];
  /** Card content */
  children?: ReactNode;
  /** Card width */
  width?: number;
  /** Border style */
  borderStyle?: BorderStyle;
  /** Additional styles */
  style?: ViewStyle;
}

/** MTG card aspect ratio */
const CARD_ASPECT_RATIO = 63 / 88;

/**
 * Loyalty ability row with +/- indicator
 */
const LoyaltyAbilityRow: React.FC<{
  ability: LoyaltyAbility;
  palette: FrameColorPalette;
  width: number;
  isLast: boolean;
}> = ({ ability, palette, width, isLast }) => {
  const rowHeight = width * 0.08;
  const indicatorWidth = width * 0.12;
  const fontSize = width * 0.035;
  
  const getCostDisplay = (): string => {
    if (ability.cost > 0) return `+${ability.cost}`;
    if (ability.cost < 0) return `${ability.cost}`;
    return '0';
  };
  
  const getIndicatorColor = (): string => {
    if (ability.cost > 0) return '#2E7D32'; // Green for +
    if (ability.cost < 0) return '#D32F2F'; // Red for -
    return '#6B6B6B'; // Gray for 0
  };

  return (
    <View
      style={[
        styles.abilityRow,
        {
          height: rowHeight,
          borderBottomWidth: isLast ? 0 : 1,
          borderBottomColor: palette.textBoxBorder,
        },
      ]}
    >
      {/* Loyalty cost indicator */}
      <View style={[styles.loyaltyIndicator, { width: indicatorWidth }]}>
        <Svg width={indicatorWidth} height={rowHeight} viewBox="0 0 40 30">
          <Defs>
            <SvgGradient id="indicatorGradient" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={getIndicatorColor()} />
              <Stop offset="1" stopColor={getIndicatorColor()} stopOpacity="0.7" />
            </SvgGradient>
          </Defs>
          {/* Arrow/shield shape */}
          <Path
            d="M5 5 L35 5 L35 20 L20 28 L5 20 Z"
            fill="url(#indicatorGradient)"
            stroke="#1A1A1A"
            strokeWidth="1"
          />
        </Svg>
        <Text style={[styles.loyaltyCostText, { fontSize }]}>{getCostDisplay()}</Text>
      </View>
      
      {/* Ability text area */}
      <View style={styles.abilityTextArea} />
    </View>
  );
};

/**
 * Loyalty box (bottom right, hexagonal shape)
 */
const LoyaltyBox: React.FC<{
  loyalty: number;
  palette: FrameColorPalette;
  width: number;
}> = ({ loyalty, palette, width }) => {
  const boxSize = width * 0.14;
  const fontSize = width * 0.055;

  return (
    <View style={[styles.loyaltyBox, { width: boxSize, height: boxSize }]}>
      <Svg width={boxSize} height={boxSize} viewBox="0 0 50 50">
        <Defs>
          <SvgGradient id="loyaltyBgGradient" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#4A4A4A" />
            <Stop offset="0.5" stopColor="#2A2A2A" />
            <Stop offset="1" stopColor="#1A1A1A" />
          </SvgGradient>
          <SvgGradient id="loyaltyBorderGradient" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={palette.highlight} />
            <Stop offset="0.5" stopColor={palette.primary} />
            <Stop offset="1" stopColor={palette.shadow} />
          </SvgGradient>
        </Defs>
        
        {/* Hexagonal loyalty box */}
        <G>
          {/* Outer border */}
          <Path
            d="M25 2 L45 15 L45 35 L25 48 L5 35 L5 15 Z"
            fill="url(#loyaltyBorderGradient)"
          />
          {/* Inner background */}
          <Path
            d="M25 5 L42 16 L42 34 L25 45 L8 34 L8 16 Z"
            fill="url(#loyaltyBgGradient)"
          />
          {/* Highlight */}
          <Path
            d="M25 7 L40 17 L40 20 L25 10 L10 20 L10 17 Z"
            fill="rgba(255,255,255,0.15)"
          />
        </G>
      </Svg>
      
      {/* Loyalty number */}
      <View style={styles.loyaltyTextContainer}>
        <Text style={[styles.loyaltyText, { fontSize }]}>{loyalty}</Text>
      </View>
    </View>
  );
};

/**
 * Frame background with support for split colors
 */
const FrameBackground: React.FC<{
  colors: ManaColor[];
  palette: FrameColorPalette;
  isTwoColor: boolean;
}> = ({ colors, palette, isTwoColor }) => {
  if (isTwoColor) {
    const gradientColors = getSplitFrameGradient(colors);
    return (
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        locations={[0, 0.45, 0.55, 1]}
        style={StyleSheet.absoluteFill}
      />
    );
  }

  return (
    <LinearGradient
      colors={[palette.gradientStart, palette.gradientEnd]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={StyleSheet.absoluteFill}
    />
  );
};

/**
 * PlaneswalkerFrame - Card frame for Planeswalker cards
 * 
 * Unique frame with:
 * - Loyalty box (hexagonal, bottom right)
 * - Loyalty ability sections with +/- indicators
 * - Distinctive frame shape with curved bottom
 */
export const PlaneswalkerFrame: React.FC<PlaneswalkerFrameProps> = ({
  colors,
  loyalty = 3,
  abilities = [],
  children,
  width = 252,
  borderStyle = 'black',
  style,
}) => {
  const height = width / CARD_ASPECT_RATIO;
  const palette = getFrameColors(colors);
  const isTwoColor = colors.length === 2;
  
  // Frame dimensions
  const frameMargin = width * 0.032;
  const innerHeight = height - frameMargin * 2;
  
  // Section heights - planeswalkers have unique proportions
  const titleBarHeight = innerHeight * 0.07;
  const artHeight = innerHeight * 0.35; // Smaller art
  const typeLineHeight = innerHeight * 0.055;
  const abilitiesHeight = innerHeight * 0.42; // Large abilities section
  
  const frameRadius = width * 0.024;

  // Default abilities if none provided
  const displayAbilities = abilities.length > 0
    ? abilities.slice(0, 4)
    : [{ cost: 1 }, { cost: -2 }, { cost: -6 }];

  return (
    <CardBorder borderStyle={borderStyle} width={width} style={style}>
      <View style={[styles.frameContainer, { margin: frameMargin }]}>
        {/* Frame background */}
        <FrameBackground colors={colors} palette={palette} isTwoColor={isTwoColor} />
        
        {/* Title bar */}
        <View
          style={[
            styles.titleBar,
            {
              height: titleBarHeight,
              marginTop: frameMargin * 0.5,
              marginHorizontal: frameMargin * 0.5,
              borderRadius: frameRadius,
              backgroundColor: palette.textBoxBg,
              borderColor: palette.textBoxBorder,
            },
          ]}
        />
        
        {/* Art frame - smaller for planeswalkers */}
        <View
          style={[
            styles.artFrame,
            {
              height: artHeight,
              marginHorizontal: frameMargin * 0.5,
              marginTop: frameMargin * 0.3,
              borderColor: palette.shadow,
            },
          ]}
        >
          <View style={styles.artInner} />
        </View>
        
        {/* Type line */}
        <View
          style={[
            styles.typeLine,
            {
              height: typeLineHeight,
              marginHorizontal: frameMargin * 0.5,
              marginTop: frameMargin * 0.3,
              borderRadius: frameRadius,
              backgroundColor: palette.textBoxBg,
              borderColor: palette.textBoxBorder,
            },
          ]}
        />
        
        {/* Abilities section */}
        <View
          style={[
            styles.abilitiesBox,
            {
              height: abilitiesHeight,
              marginHorizontal: frameMargin * 0.5,
              marginTop: frameMargin * 0.3,
              marginBottom: frameMargin * 0.5,
              borderRadius: frameRadius,
              backgroundColor: palette.textBoxBg,
              borderColor: palette.textBoxBorder,
            },
          ]}
        >
          {displayAbilities.map((ability, index) => (
            <LoyaltyAbilityRow
              key={index}
              ability={ability}
              palette={palette}
              width={width}
              isLast={index === displayAbilities.length - 1}
            />
          ))}
        </View>
        
        {/* Loyalty box */}
        <View style={styles.loyaltyPositioner}>
          <LoyaltyBox loyalty={loyalty} palette={palette} width={width} />
        </View>
        
        {/* Children for custom content */}
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
          {children}
        </View>
      </View>
    </CardBorder>
  );
};

const styles = StyleSheet.create({
  frameContainer: {
    flex: 1,
    overflow: 'hidden',
    borderRadius: 8,
  },
  titleBar: {
    borderWidth: 1.5,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 2,
  },
  artFrame: {
    borderWidth: 2,
    borderColor: '#1A1A1A',
    overflow: 'hidden',
  },
  artInner: {
    flex: 1,
    backgroundColor: '#2A2A2A',
  },
  typeLine: {
    borderWidth: 1.5,
    justifyContent: 'center',
    paddingHorizontal: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    elevation: 1,
  },
  abilitiesBox: {
    flex: 1,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  abilityRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  loyaltyIndicator: {
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  loyaltyCostText: {
    position: 'absolute',
    color: '#FFFFFF',
    fontWeight: '700',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  abilityTextArea: {
    flex: 1,
    paddingHorizontal: 8,
  },
  loyaltyPositioner: {
    position: 'absolute',
    bottom: '4%',
    right: '5%',
  },
  loyaltyBox: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 5,
  },
  loyaltyTextContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loyaltyText: {
    color: '#FFFFFF',
    fontWeight: '700',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});

export default PlaneswalkerFrame;
