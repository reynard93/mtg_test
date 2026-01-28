import React, { ReactNode } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';
import { ManaColor } from '../../../types/mana';
import { CardBorder, BorderStyle } from '../CardBorder';
import {
  getFrameColors,
  LAND_FRAME,
  WHITE_FRAME,
  BLUE_FRAME,
  BLACK_FRAME,
  RED_FRAME,
  GREEN_FRAME,
  FrameColorPalette,
} from '../FrameColors';

type LandType = 'basic' | 'nonbasic';

interface LandFrameProps {
  /** Whether this is a basic land */
  landType?: LandType;
  /** For basic lands, which mana it produces */
  basicLandColor?: ManaColor;
  /** Card colors for non-basic lands */
  colors?: ManaColor[];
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
 * Get palette for basic land based on mana color
 */
const getBasicLandPalette = (color?: ManaColor): FrameColorPalette => {
  switch (color) {
    case ManaColor.White:
      return WHITE_FRAME;
    case ManaColor.Blue:
      return BLUE_FRAME;
    case ManaColor.Black:
      return BLACK_FRAME;
    case ManaColor.Red:
      return RED_FRAME;
    case ManaColor.Green:
      return GREEN_FRAME;
    default:
      return LAND_FRAME;
  }
};

/**
 * Basic land mana symbol background (large centered symbol)
 */
const BasicLandSymbol: React.FC<{
  color: ManaColor;
  width: number;
  height: number;
}> = ({ color, width, height }) => {
  const symbolSize = Math.min(width, height) * 0.6;
  
  // Symbol paths for each basic land type
  const getSymbolPath = (): string => {
    switch (color) {
      case ManaColor.White:
        // Sun symbol
        return 'M50 15 L54 40 L50 44 L46 40 Z M50 85 L54 60 L50 56 L46 60 Z M15 50 L40 46 L44 50 L40 54 Z M85 50 L60 46 L56 50 L60 54 Z M25 25 L42 42 L40 46 L36 44 Z M75 75 L58 58 L60 54 L64 56 Z M75 25 L58 42 L54 40 L56 36 Z M25 75 L42 58 L46 60 L44 64 Z';
      case ManaColor.Blue:
        // Water drop
        return 'M50 15 C50 15 25 45 25 60 C25 75 35 85 50 85 C65 85 75 75 75 60 C75 45 50 15 50 15 Z';
      case ManaColor.Black:
        // Skull
        return 'M50 20 C30 20 20 35 20 50 C20 65 30 75 40 75 L40 85 L45 80 L50 85 L55 80 L60 85 L60 75 C70 75 80 65 80 50 C80 35 70 20 50 20 Z M35 45 C40 45 43 50 43 55 C43 60 40 63 35 63 C30 63 27 60 27 55 C27 50 30 45 35 45 Z M65 45 C70 45 73 50 73 55 C73 60 70 63 65 63 C60 63 57 60 57 55 C57 50 60 45 65 45 Z';
      case ManaColor.Red:
        // Flame
        return 'M50 15 C45 30 30 35 30 55 C30 70 40 85 50 85 C60 85 70 70 70 55 C70 35 55 30 50 15 Z M50 45 C55 50 60 55 60 65 C60 75 55 80 50 80 C45 80 40 75 40 65 C40 55 45 50 50 45 Z';
      case ManaColor.Green:
        // Tree
        return 'M50 15 L30 45 L40 45 L25 70 L40 70 L40 85 L60 85 L60 70 L75 70 L60 45 L70 45 Z';
      default:
        return '';
    }
  };

  const palette = getBasicLandPalette(color);

  return (
    <View style={[styles.symbolContainer, { width: symbolSize, height: symbolSize }]}>
      <Svg width={symbolSize} height={symbolSize} viewBox="0 0 100 100">
        <Defs>
          <SvgGradient id="symbolGradient" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={palette.highlight} stopOpacity="0.3" />
            <Stop offset="1" stopColor={palette.shadow} stopOpacity="0.5" />
          </SvgGradient>
        </Defs>
        <Path d={getSymbolPath()} fill="url(#symbolGradient)" />
      </Svg>
    </View>
  );
};

/**
 * Legendary crown for land cards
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
 * LandFrame - Card frame for Land cards
 * 
 * No mana cost area (lands don't have mana costs).
 * Larger art area than other card types.
 * Basic lands have a large mana symbol watermark.
 * Non-basic lands use standard land frame colors.
 */
export const LandFrame: React.FC<LandFrameProps> = ({
  landType = 'nonbasic',
  basicLandColor,
  colors = [],
  isLegendary = false,
  children,
  width = 252,
  borderStyle = 'black',
  style,
}) => {
  const height = width / CARD_ASPECT_RATIO;
  const isBasic = landType === 'basic';
  
  // Get appropriate palette
  const palette = isBasic
    ? getBasicLandPalette(basicLandColor)
    : colors.length > 0
    ? getFrameColors(colors)
    : LAND_FRAME;
  
  // Frame dimensions
  const frameMargin = width * 0.032;
  const innerHeight = height - frameMargin * 2;
  
  // Section heights - lands have larger art, no mana cost
  const titleBarHeight = innerHeight * 0.07; // Slightly smaller (no mana cost)
  const artHeight = innerHeight * 0.50; // Larger art area
  const typeLineHeight = innerHeight * 0.06;
  const textBoxHeight = innerHeight * 0.28;
  
  const frameRadius = width * 0.024;

  return (
    <CardBorder borderStyle={borderStyle} width={width} style={style}>
      <View style={[styles.frameContainer, { margin: frameMargin }]}>
        {/* Frame background */}
        <LinearGradient
          colors={[palette.gradientStart, palette.gradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        
        {/* Legendary crown */}
        {isLegendary && <LegendaryCrown palette={palette} />}
        
        {/* Title bar - no mana cost area for lands */}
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
        
        {/* Art frame - larger for lands */}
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
          <View style={styles.artInner}>
            {/* Basic land symbol watermark */}
            {isBasic && basicLandColor && (
              <BasicLandSymbol
                color={basicLandColor}
                width={width - frameMargin * 2}
                height={artHeight}
              />
            )}
          </View>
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
        
        {/* Text box - smaller for lands (often just tap ability) */}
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  symbolContainer: {
    position: 'absolute',
    opacity: 0.4,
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

export default LandFrame;
