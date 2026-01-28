import React, { ReactNode } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, LinearGradient as SvgGradient, Stop, Rect } from 'react-native-svg';
import { ManaColor } from '../../types/mana';
import { getFrameColors, getSplitFrameGradient, FrameColorPalette } from './FrameColors';
import { CardBorder, BorderStyle } from './CardBorder';

export type CardType = 
  | 'creature'
  | 'instant'
  | 'sorcery'
  | 'enchantment'
  | 'artifact'
  | 'planeswalker'
  | 'land'
  | 'battle';

interface CardFrameProps {
  /** Type of card - affects frame layout */
  cardType: CardType;
  /** Card colors for frame styling */
  colors: ManaColor[];
  /** Whether the card is legendary (adds crown/special styling) */
  isLegendary?: boolean;
  /** Card content slots */
  children?: ReactNode;
  /** Card width - height calculated from aspect ratio */
  width?: number;
  /** Border style */
  borderStyle?: BorderStyle;
  /** Additional styles */
  style?: ViewStyle;
}

interface FrameSlotProps {
  children?: ReactNode;
  style?: ViewStyle;
}

/** MTG card aspect ratio */
const CARD_ASPECT_RATIO = 63 / 88;

/**
 * Named slots for card content areas
 */
export const NameSlot: React.FC<FrameSlotProps> = ({ children, style }) => (
  <View style={[styles.nameSlot, style]}>{children}</View>
);

export const ManaCostSlot: React.FC<FrameSlotProps> = ({ children, style }) => (
  <View style={[styles.manaCostSlot, style]}>{children}</View>
);

export const ArtSlot: React.FC<FrameSlotProps> = ({ children, style }) => (
  <View style={[styles.artSlot, style]}>{children}</View>
);

export const TypeLineSlot: React.FC<FrameSlotProps> = ({ children, style }) => (
  <View style={[styles.typeLineSlot, style]}>{children}</View>
);

export const TextBoxSlot: React.FC<FrameSlotProps> = ({ children, style }) => (
  <View style={[styles.textBoxSlot, style]}>{children}</View>
);

export const PowerToughnessSlot: React.FC<FrameSlotProps> = ({ children, style }) => (
  <View style={[styles.ptSlot, style]}>{children}</View>
);

/**
 * Renders the legendary crown decoration
 */
const LegendaryCrown: React.FC<{ palette: FrameColorPalette; width: number }> = ({
  palette,
  width,
}) => {
  const crownHeight = width * 0.06;
  
  return (
    <View style={[styles.legendaryCrown, { height: crownHeight }]}>
      <Svg width="100%" height={crownHeight} viewBox="0 0 100 10">
        <Defs>
          <SvgGradient id="crownGradient" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={palette.highlight} />
            <Stop offset="0.5" stopColor={palette.primary} />
            <Stop offset="1" stopColor={palette.shadow} />
          </SvgGradient>
        </Defs>
        {/* Crown shape with pointed peaks */}
        <Rect x="0" y="4" width="100" height="6" fill="url(#crownGradient)" />
        <Rect x="5" y="2" width="3" height="8" fill="url(#crownGradient)" rx="1" />
        <Rect x="25" y="0" width="3" height="10" fill="url(#crownGradient)" rx="1" />
        <Rect x="48.5" y="0" width="3" height="10" fill="url(#crownGradient)" rx="1" />
        <Rect x="72" y="0" width="3" height="10" fill="url(#crownGradient)" rx="1" />
        <Rect x="92" y="2" width="3" height="8" fill="url(#crownGradient)" rx="1" />
      </Svg>
    </View>
  );
};

/**
 * Inner frame gradient background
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
 * CardFrame - Main MTG card frame component
 * 
 * Provides the colored frame that surrounds card content.
 * Handles single color, two-color (split), and multicolor (gold) frames.
 * Includes areas for name, mana cost, art, type line, text box, and P/T.
 */
export const CardFrame: React.FC<CardFrameProps> = ({
  cardType: _cardType, // Reserved for future card-type-specific styling
  colors,
  isLegendary = false,
  children,
  width = 252,
  borderStyle = 'black',
  style,
}) => {
  const height = width / CARD_ASPECT_RATIO;
  const palette = getFrameColors(colors);
  const isTwoColor = colors.length === 2;
  
  // Frame dimensions (percentages of card size)
  const frameMargin = width * 0.032;
  const innerWidth = width - frameMargin * 2;
  const innerHeight = height - frameMargin * 2;
  
  // Section heights
  const titleBarHeight = innerHeight * 0.08;
  const artHeight = innerHeight * 0.42;
  const typeLineHeight = innerHeight * 0.065;
  const textBoxHeight = innerHeight * 0.35;
  
  const frameRadius = width * 0.024;

  return (
    <CardBorder borderStyle={borderStyle} width={width} style={style}>
      <View style={[styles.frameContainer, { margin: frameMargin }]}>
        {/* Frame background */}
        <FrameBackground colors={colors} palette={palette} isTwoColor={isTwoColor} />
        
        {/* Legendary crown */}
        {isLegendary && <LegendaryCrown palette={palette} width={innerWidth} />}
        
        {/* Title bar area (name + mana cost) */}
        <View
          style={[
            styles.titleBar,
            {
              height: titleBarHeight,
              marginTop: isLegendary ? 0 : frameMargin * 0.5,
              marginHorizontal: frameMargin * 0.5,
              borderRadius: frameRadius,
              backgroundColor: palette.textBoxBg,
              borderColor: palette.textBoxBorder,
            },
          ]}
        >
          <View style={styles.titleBarInner}>
            <View style={styles.nameArea} />
            <View style={styles.manaCostArea} />
          </View>
        </View>
        
        {/* Art frame */}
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
        
        {/* Text box */}
        <View
          style={[
            styles.textBox,
            {
              height: textBoxHeight,
              marginHorizontal: frameMargin * 0.5,
              marginTop: frameMargin * 0.3,
              marginBottom: frameMargin * 0.5,
              borderRadius: frameRadius,
              backgroundColor: palette.textBoxBg,
              borderColor: palette.textBoxBorder,
            },
          ]}
        >
          {/* Inner texture/pattern overlay */}
          <View style={styles.textBoxTexture} />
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
  legendaryCrown: {
    width: '100%',
    overflow: 'hidden',
  },
  titleBar: {
    borderWidth: 1.5,
    overflow: 'hidden',
    // Inner shadow effect
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 2,
  },
  titleBarInner: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  nameArea: {
    flex: 1,
  },
  manaCostArea: {
    flexDirection: 'row',
    alignItems: 'center',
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
    // Inner shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    elevation: 1,
  },
  textBox: {
    flex: 1,
    borderWidth: 1.5,
    padding: 8,
    overflow: 'hidden',
  },
  textBoxTexture: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.03,
    // Would add noise texture pattern here
  },
  // Slot styles
  nameSlot: {
    position: 'absolute',
    top: '2%',
    left: '4%',
    right: '25%',
    height: '6%',
    justifyContent: 'center',
  },
  manaCostSlot: {
    position: 'absolute',
    top: '2%',
    right: '4%',
    height: '6%',
    flexDirection: 'row',
    alignItems: 'center',
  },
  artSlot: {
    position: 'absolute',
    top: '10%',
    left: '4%',
    right: '4%',
    height: '40%',
  },
  typeLineSlot: {
    position: 'absolute',
    top: '52%',
    left: '4%',
    right: '4%',
    height: '5%',
    justifyContent: 'center',
  },
  textBoxSlot: {
    position: 'absolute',
    top: '58%',
    left: '4%',
    right: '4%',
    bottom: '4%',
    padding: 8,
  },
  ptSlot: {
    position: 'absolute',
    bottom: '3%',
    right: '4%',
    minWidth: '18%',
    height: '7%',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default CardFrame;
