import React, { ReactNode } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ManaColor } from '../../../types/mana';
import { CardBorder, BorderStyle } from '../CardBorder';
import { getFrameColors, getSplitFrameGradient, FrameColorPalette } from '../FrameColors';

type SpellType = 'instant' | 'sorcery';

interface SpellFrameProps {
  /** Spell type - instant or sorcery */
  spellType?: SpellType;
  /** Card colors for frame styling */
  colors: ManaColor[];
  /** Whether the card is legendary */
  isLegendary?: boolean;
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
 * Legendary crown for spell cards
 */
const LegendaryCrown: React.FC<{ palette: FrameColorPalette }> = ({ palette }) => (
  <LinearGradient
    colors={[palette.highlight, palette.primary, palette.shadow]}
    start={{ x: 0, y: 0 }}
    end={{ x: 0, y: 1 }}
    style={styles.legendaryCrown}
  >
    <View style={styles.crownPeaks}>
      {[0, 1, 2, 3, 4].map((i) => (
        <View
          key={i}
          style={[
            styles.crownPeak,
            {
              height: i === 2 ? 8 : i % 2 === 0 ? 6 : 4,
              backgroundColor: palette.highlight,
            },
          ]}
        />
      ))}
    </View>
  </LinearGradient>
);

/**
 * SpellFrame - Card frame for Instant and Sorcery cards
 * 
 * No power/toughness box - full text box area for spell effects.
 * Instants and Sorceries share the same frame structure.
 */
export const SpellFrame: React.FC<SpellFrameProps> = ({
  spellType: _spellType = 'instant', // Reserved for future spell-type-specific styling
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
  
  // Frame dimensions
  const frameMargin = width * 0.032;
  const innerHeight = height - frameMargin * 2;
  
  // Section heights - spell cards have larger text box
  const titleBarHeight = innerHeight * 0.08;
  const artHeight = innerHeight * 0.38;
  const typeLineHeight = innerHeight * 0.065;
  const textBoxHeight = innerHeight * 0.40; // Larger than creature
  
  const frameRadius = width * 0.024;

  return (
    <CardBorder borderStyle={borderStyle} width={width} style={style}>
      <View style={[styles.frameContainer, { margin: frameMargin }]}>
        {/* Frame background */}
        <FrameBackground colors={colors} palette={palette} isTwoColor={isTwoColor} />
        
        {/* Legendary crown */}
        {isLegendary && <LegendaryCrown palette={palette} />}
        
        {/* Title bar area */}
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
        />
        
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
        
        {/* Text box - full width, no P/T box */}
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
          {/* Subtle texture overlay */}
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
    height: 12,
    width: '100%',
    justifyContent: 'flex-end',
  },
  crownPeaks: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
  },
  crownPeak: {
    width: 3,
    borderRadius: 1,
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
  textBox: {
    flex: 1,
    borderWidth: 1.5,
    padding: 8,
    overflow: 'hidden',
  },
  textBoxTexture: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.03,
  },
});

export default SpellFrame;
