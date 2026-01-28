import React, { ReactNode } from 'react';
import { View, StyleSheet, ViewStyle, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Rect, Defs, LinearGradient as SvgGradient, Stop, Pattern, Circle } from 'react-native-svg';
import { ManaColor } from '../../../types/mana';
import { CardBorder, BorderStyle } from '../CardBorder';
import {
  getFrameColors,
  ARTIFACT_FRAME,
  getSplitFrameGradient,
  FrameColorPalette,
} from '../FrameColors';

type ArtifactSubtype = 'equipment' | 'vehicle' | 'standard';

interface ArtifactFrameProps {
  /** Artifact subtype for special styling */
  subtype?: ArtifactSubtype;
  /** Card colors - empty for colorless, or colors for colored artifacts */
  colors?: ManaColor[];
  /** Whether the card is legendary */
  isLegendary?: boolean;
  /** Whether this is an artifact creature (shows P/T) */
  isCreature?: boolean;
  /** Power (for artifact creatures) */
  power?: string | number;
  /** Toughness (for artifact creatures) */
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

/** MTG card aspect ratio */
const CARD_ASPECT_RATIO = 63 / 88;

/**
 * Metallic texture overlay for artifact frames
 */
const MetallicTexture: React.FC<{ width: number; height: number }> = ({ width, height }) => (
  <Svg
    width={width}
    height={height}
    viewBox={`0 0 ${width} ${height}`}
    style={StyleSheet.absoluteFill}
  >
    <Defs>
      <Pattern id="metalPattern" width="8" height="8" patternUnits="userSpaceOnUse">
        <Circle cx="1" cy="1" r="0.5" fill="rgba(255,255,255,0.05)" />
        <Circle cx="5" cy="5" r="0.5" fill="rgba(0,0,0,0.05)" />
      </Pattern>
      <SvgGradient id="metalSheen" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor="rgba(255,255,255,0.1)" />
        <Stop offset="0.3" stopColor="rgba(255,255,255,0)" />
        <Stop offset="0.7" stopColor="rgba(255,255,255,0.05)" />
        <Stop offset="1" stopColor="rgba(255,255,255,0)" />
      </SvgGradient>
    </Defs>
    <Rect width={width} height={height} fill="url(#metalPattern)" />
    <Rect width={width} height={height} fill="url(#metalSheen)" />
  </Svg>
);

/**
 * Power/Toughness box for artifact creatures
 */
const PowerToughnessBox: React.FC<{
  power?: string | number;
  toughness?: string | number;
  width: number;
}> = ({ power = '0', toughness = '0', width }) => {
  const boxWidth = width * 0.18;
  const boxHeight = width * 0.09;
  const fontSize = width * 0.045;

  return (
    <View style={[styles.ptContainer, { width: boxWidth, height: boxHeight }]}>
      <Svg
        width={boxWidth}
        height={boxHeight}
        viewBox={`0 0 ${boxWidth} ${boxHeight}`}
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <SvgGradient id="artifactPtBg" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#D8D8D8" />
            <Stop offset="0.3" stopColor="#C0C0C0" />
            <Stop offset="1" stopColor="#A0A0A0" />
          </SvgGradient>
          <SvgGradient id="artifactPtBorder" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#E8E8E8" />
            <Stop offset="0.5" stopColor="#B0B0B0" />
            <Stop offset="1" stopColor="#808080" />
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
          fill="url(#artifactPtBorder)"
        />
        
        {/* Inner background */}
        <Rect
          x="2"
          y="2"
          width={boxWidth - 4}
          height={boxHeight - 4}
          rx={3}
          ry={3}
          fill="url(#artifactPtBg)"
        />
      </Svg>
      
      <View style={styles.ptTextContainer}>
        <Text style={[styles.ptText, { fontSize }]}>
          {power}/{toughness}
        </Text>
      </View>
    </View>
  );
};

/**
 * Legendary crown for artifact cards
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
 * Frame background - artifact gray or colored artifact
 */
const FrameBackground: React.FC<{
  colors: ManaColor[];
  isColoredArtifact: boolean;
}> = ({ colors, isColoredArtifact }) => {
  if (isColoredArtifact && colors.length === 2) {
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

  if (isColoredArtifact && colors.length === 1) {
    const palette = getFrameColors(colors);
    return (
      <LinearGradient
        colors={[palette.gradientStart, palette.gradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
    );
  }

  // Standard artifact - silver/gray
  return (
    <LinearGradient
      colors={[ARTIFACT_FRAME.gradientStart, ARTIFACT_FRAME.gradientEnd]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={StyleSheet.absoluteFill}
    />
  );
};

/**
 * ArtifactFrame - Card frame for Artifact cards
 * 
 * Features:
 * - Grayish/silver border for colorless artifacts
 * - Colored border overlay for colored artifacts
 * - Metallic texture effect
 * - Optional P/T box for artifact creatures
 */
export const ArtifactFrame: React.FC<ArtifactFrameProps> = ({
  subtype: _subtype = 'standard', // Reserved for future subtype-specific styling
  colors = [],
  isLegendary = false,
  isCreature = false,
  power,
  toughness,
  children,
  width = 252,
  borderStyle = 'black',
  style,
}) => {
  const height = width / CARD_ASPECT_RATIO;
  const isColoredArtifact = colors.length > 0;
  const palette = isColoredArtifact ? getFrameColors(colors) : ARTIFACT_FRAME;
  
  // Frame dimensions
  const frameMargin = width * 0.032;
  const innerWidth = width - frameMargin * 2;
  const innerHeight = height - frameMargin * 2;
  
  // Section heights
  const titleBarHeight = innerHeight * 0.08;
  const artHeight = innerHeight * 0.42;
  const typeLineHeight = innerHeight * 0.065;
  const textBoxHeight = isCreature ? innerHeight * 0.32 : innerHeight * 0.35;
  
  const frameRadius = width * 0.024;

  return (
    <CardBorder borderStyle={borderStyle} width={width} style={style}>
      <View style={[styles.frameContainer, { margin: frameMargin }]}>
        {/* Frame background */}
        <FrameBackground colors={colors} isColoredArtifact={isColoredArtifact} />
        
        {/* Metallic texture overlay */}
        <MetallicTexture width={innerWidth} height={innerHeight} />
        
        {/* Legendary crown */}
        {isLegendary && <LegendaryCrown palette={palette} />}
        
        {/* Title bar */}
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
          <View style={styles.textBoxTexture} />
        </View>
        
        {/* Power/Toughness for artifact creatures */}
        {isCreature && (power !== undefined || toughness !== undefined) && (
          <View style={styles.ptPositioner}>
            <PowerToughnessBox power={power} toughness={toughness} width={width} />
          </View>
        )}
        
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
  ptPositioner: {
    position: 'absolute',
    bottom: '4%',
    right: '5%',
  },
  ptContainer: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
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

export default ArtifactFrame;
