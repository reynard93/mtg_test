import React, { ReactNode } from 'react';
import { View, StyleSheet, ViewStyle, Text } from 'react-native';
import Svg, { Rect, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';
import { ManaColor } from '../../../types/mana';
import { CardFrame, CardType } from '../CardFrame';
import { getFrameColors, FrameColorPalette } from '../FrameColors';
import { BorderStyle } from '../CardBorder';

interface CreatureFrameProps {
  /** Card colors for frame styling */
  colors: ManaColor[];
  /** Whether the card is legendary */
  isLegendary?: boolean;
  /** Power value */
  power?: string | number;
  /** Toughness value */
  toughness?: string | number;
  /** Card content */
  children?: ReactNode;
  /** Card width */
  width?: number;
  /** Border style */
  borderStyle?: BorderStyle;
  /** Additional styles */
  style?: ViewStyle;
}

interface PowerToughnessBoxProps {
  power?: string | number;
  toughness?: string | number;
  palette: FrameColorPalette;
  width: number;
}

/**
 * Power/Toughness box component with authentic MTG styling
 */
const PowerToughnessBox: React.FC<PowerToughnessBoxProps> = ({
  power = '0',
  toughness = '0',
  palette,
  width,
}) => {
  const boxWidth = width * 0.18;
  const boxHeight = width * 0.09;
  const fontSize = width * 0.045;

  return (
    <View style={[styles.ptContainer, { width: boxWidth, height: boxHeight }]}>
      {/* SVG background with gradient and inner shadow */}
      <Svg
        width={boxWidth}
        height={boxHeight}
        viewBox={`0 0 ${boxWidth} ${boxHeight}`}
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <SvgGradient id="ptBgGradient" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={palette.textBoxBg} />
            <Stop offset="0.3" stopColor={palette.textBoxBg} />
            <Stop offset="1" stopColor={palette.textBoxBorder} />
          </SvgGradient>
          <SvgGradient id="ptBorderGradient" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={palette.highlight} />
            <Stop offset="0.5" stopColor={palette.primary} />
            <Stop offset="1" stopColor={palette.shadow} />
          </SvgGradient>
        </Defs>
        
        {/* Outer border */}
        <Rect
          x="0"
          y="0"
          width={boxWidth}
          height={boxHeight}
          rx={4}
          ry={4}
          fill="url(#ptBorderGradient)"
        />
        
        {/* Inner background */}
        <Rect
          x="2"
          y="2"
          width={boxWidth - 4}
          height={boxHeight - 4}
          rx={3}
          ry={3}
          fill="url(#ptBgGradient)"
        />
        
        {/* Inner shadow line */}
        <Rect
          x="3"
          y="3"
          width={boxWidth - 6}
          height={2}
          fill="rgba(0,0,0,0.1)"
          rx={1}
        />
      </Svg>
      
      {/* P/T text */}
      <View style={styles.ptTextContainer}>
        <Text style={[styles.ptText, { fontSize }]}>
          {power}/{toughness}
        </Text>
      </View>
    </View>
  );
};

/**
 * CreatureFrame - Card frame for creature cards
 * 
 * Standard MTG frame with power/toughness box in bottom right.
 * The P/T box has characteristic inner shadow and gradient styling.
 */
export const CreatureFrame: React.FC<CreatureFrameProps> = ({
  colors,
  isLegendary = false,
  power,
  toughness,
  children,
  width = 252,
  borderStyle = 'black',
  style,
}) => {
  const palette = getFrameColors(colors);
  const cardType: CardType = 'creature';

  return (
    <CardFrame
      cardType={cardType}
      colors={colors}
      isLegendary={isLegendary}
      width={width}
      borderStyle={borderStyle}
      style={style}
    >
      {children}
      
      {/* Power/Toughness box */}
      {(power !== undefined || toughness !== undefined) && (
        <View style={styles.ptPositioner}>
          <PowerToughnessBox
            power={power}
            toughness={toughness}
            palette={palette}
            width={width}
          />
        </View>
      )}
    </CardFrame>
  );
};

const styles = StyleSheet.create({
  ptPositioner: {
    position: 'absolute',
    bottom: '4%',
    right: '5%',
  },
  ptContainer: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    // Drop shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 4,
  },
  ptTextContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ptText: {
    fontWeight: '700',
    color: '#1A1A1A',
    textShadowColor: 'rgba(255,255,255,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 0,
  },
});

export default CreatureFrame;
