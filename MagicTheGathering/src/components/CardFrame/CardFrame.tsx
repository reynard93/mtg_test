import React, { ReactNode, useMemo } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
} from 'react-native-reanimated';
import {
  Gesture,
  GestureDetector,
} from 'react-native-gesture-handler';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, LinearGradient as SvgGradient, Stop, Rect } from 'react-native-svg';
import { ManaColor } from '../../types/mana';
import { getFrameColors, getSplitFrameGradient, FrameColorPalette, GradientColors } from './FrameColors';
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
  /** Enable 3D tilt interaction on touch */
  interactive?: boolean;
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
 * MEMOIZED: Prevents re-render when palette/width unchanged
 */
const LegendaryCrown: React.FC<{ palette: FrameColorPalette; width: number }> = React.memo(({
  palette,
  width,
}) => {
  // MEMOIZED: Crown height calculation
  const crownHeight = useMemo(() => width * 0.06, [width]);
  
  // MEMOIZED: Style object to prevent recreation
  const crownStyle = useMemo(() => [styles.legendaryCrown, { height: crownHeight }], [crownHeight]);
  
  return (
    <View style={crownStyle}>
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
});

/**
 * Inner frame gradient background
 * MEMOIZED: Prevents re-render when colors/palette unchanged
 */
const FrameBackground: React.FC<{
  colors: ManaColor[];
  palette: FrameColorPalette;
  isTwoColor: boolean;
}> = React.memo(({ colors, palette, isTwoColor }) => {
  // MEMOIZED: Gradient colors calculation (expensive for split frames)
  const gradientColors: GradientColors = useMemo(() => {
    if (isTwoColor) {
      return getSplitFrameGradient(colors);
    }
    return [palette.gradientStart, palette.gradientEnd] as const;
  }, [colors, palette.gradientStart, palette.gradientEnd, isTwoColor]);

  // MEMOIZED: Gradient configuration objects
  const horizontalGradient = useMemo(() => ({
    start: { x: 0, y: 0 } as const,
    end: { x: 1, y: 0 } as const,
    locations: [0, 0.45, 0.55, 1] as const,
  }), []);

  const verticalGradient = useMemo(() => ({
    start: { x: 0, y: 0 } as const,
    end: { x: 0, y: 1 } as const,
  }), []);

  if (isTwoColor) {
    return (
      <LinearGradient
        colors={gradientColors as any}
        start={horizontalGradient.start}
        end={horizontalGradient.end}
        locations={horizontalGradient.locations as any}
        style={StyleSheet.absoluteFill}
      />
    );
  }

  return (
    <LinearGradient
      colors={gradientColors as any}
      start={verticalGradient.start}
      end={verticalGradient.end}
      style={StyleSheet.absoluteFill}
    />
  );
});

/**
 * CardFrame - Main MTG card frame component
 * 
 * Provides the colored frame that surrounds card content.
 * Handles single color, two-color (split), and multicolor (gold) frames.
 * Includes areas for name, mana cost, art, type line, text box, and P/T.
 * 
 * MEMOIZED: Prevents re-render unless colors, width, borderStyle, isLegendary, or interactive change
 */
export const CardFrame: React.FC<CardFrameProps> = React.memo(({
  cardType: _cardType, // Reserved for future card-type-specific styling
  colors,
  isLegendary = false,
  children,
  width = 252,
  borderStyle = 'black',
  style,
  interactive = false,
}) => {
  // MEMOIZED: Color palette calculation (expensive)
  const palette = useMemo(() => getFrameColors(colors), [colors]);
  
  // MEMOIZED: Dimension calculations
  const dimensions = useMemo(() => {
    const height = width / CARD_ASPECT_RATIO;
    const frameMargin = width * 0.032;
    const innerWidth = width - frameMargin * 2;
    const innerHeight = height - frameMargin * 2;
    
    return {
      height,
      frameMargin,
      innerWidth,
      innerHeight,
      titleBarHeight: innerHeight * 0.08,
      artHeight: innerHeight * 0.42,
      typeLineHeight: innerHeight * 0.065,
      textBoxHeight: innerHeight * 0.35,
      frameRadius: width * 0.024,
    };
  }, [width]);

  // 3D tilt state (only used when interactive)
  const rotateX = useSharedValue(0);
  const rotateY = useSharedValue(0);
  const tiltScale = useSharedValue(1);
  const shinePosition = useSharedValue(0.5);
  
  const isTwoColor = colors.length === 2;

  // 3D Tilt gesture (only active when interactive)
  const panGesture = useMemo(() => {
    if (!interactive) return Gesture.Pan();
    
    const cardHeight = dimensions.height;
    
    return Gesture.Pan()
      .onBegin(() => {
        tiltScale.value = withSpring(1.02, { damping: 15, stiffness: 300 });
      })
      .onUpdate((event) => {
        // Map touch position to rotation (-10 to 10 degrees)
        const normalizedX = (event.x / width - 0.5) * 2; // -1 to 1
        const normalizedY = (event.y / cardHeight - 0.5) * 2; // -1 to 1
        
        rotateY.value = normalizedX * 10; // Tilt left/right
        rotateX.value = -normalizedY * 10; // Tilt up/down (inverted for natural feel)
        shinePosition.value = (normalizedX + 1) / 2; // 0 to 1 for shine effect
      })
      .onEnd(() => {
        rotateX.value = withSpring(0, { damping: 15, stiffness: 200 });
        rotateY.value = withSpring(0, { damping: 15, stiffness: 200 });
        tiltScale.value = withSpring(1, { damping: 15, stiffness: 200 });
        shinePosition.value = withSpring(0.5, { damping: 15, stiffness: 200 });
      });
  }, [interactive, width, dimensions.height, rotateX, rotateY, tiltScale, shinePosition]);

  // 3D transform style
  const animatedTiltStyle = useAnimatedStyle(() => {
    if (!interactive) return {};
    
    return {
      transform: [
        { perspective: 1000 },
        { rotateX: `${rotateX.value}deg` },
        { rotateY: `${rotateY.value}deg` },
        { scale: tiltScale.value },
      ],
    };
  });

  // Shine overlay style (moves with tilt)
  const animatedShineStyle = useAnimatedStyle(() => {
    if (!interactive) return { opacity: 0 };
    
    return {
      opacity: interpolate(
        Math.abs(rotateX.value) + Math.abs(rotateY.value),
        [0, 10],
        [0, 0.15]
      ),
      transform: [
        { translateX: interpolate(shinePosition.value, [0, 1], [-width * 0.5, width * 0.5]) },
      ],
    };
  });

  // MEMOIZED: Style objects to prevent recreation on every render
  const frameContainerStyle = useMemo(() => 
    [styles.frameContainer, { margin: dimensions.frameMargin }], 
    [dimensions.frameMargin]
  );

  const titleBarStyle = useMemo(() => [
    styles.titleBar,
    {
      height: dimensions.titleBarHeight,
      marginTop: isLegendary ? 0 : dimensions.frameMargin * 0.5,
      marginHorizontal: dimensions.frameMargin * 0.5,
      borderRadius: dimensions.frameRadius,
      backgroundColor: palette.textBoxBg,
      borderColor: palette.textBoxBorder,
    },
  ], [dimensions, isLegendary, palette.textBoxBg, palette.textBoxBorder]);

  const artFrameStyle = useMemo(() => [
    styles.artFrame,
    {
      height: dimensions.artHeight,
      marginHorizontal: dimensions.frameMargin * 0.5,
      marginTop: dimensions.frameMargin * 0.3,
      borderColor: palette.shadow,
    },
  ], [dimensions, palette.shadow]);

  const typeLineStyle = useMemo(() => [
    styles.typeLine,
    {
      height: dimensions.typeLineHeight,
      marginHorizontal: dimensions.frameMargin * 0.5,
      marginTop: dimensions.frameMargin * 0.3,
      borderRadius: dimensions.frameRadius,
      backgroundColor: palette.textBoxBg,
      borderColor: palette.textBoxBorder,
    },
  ], [dimensions, palette.textBoxBg, palette.textBoxBorder]);

  const textBoxStyle = useMemo(() => [
    styles.textBox,
    {
      height: dimensions.textBoxHeight,
      marginHorizontal: dimensions.frameMargin * 0.5,
      marginTop: dimensions.frameMargin * 0.3,
      marginBottom: dimensions.frameMargin * 0.5,
      borderRadius: dimensions.frameRadius,
      backgroundColor: palette.textBoxBg,
      borderColor: palette.textBoxBorder,
    },
  ], [dimensions, palette.textBoxBg, palette.textBoxBorder]);

  // Non-interactive version
  const cardContent = (
    <View style={frameContainerStyle}>
      {/* Frame background */}
      <FrameBackground colors={colors} palette={palette} isTwoColor={isTwoColor} />
      
      {/* Legendary crown */}
      {isLegendary && <LegendaryCrown palette={palette} width={dimensions.innerWidth} />}
      
      {/* Title bar area (name + mana cost) */}
      <View style={titleBarStyle}>
        <View style={styles.titleBarInner}>
          <View style={styles.nameArea} />
          <View style={styles.manaCostArea} />
        </View>
      </View>
      
      {/* Art frame */}
      <View style={artFrameStyle}>
        <View style={styles.artInner} />
      </View>
      
      {/* Type line */}
      <View style={typeLineStyle} />
      
      {/* Text box */}
      <View style={textBoxStyle}>
        {/* Inner texture/pattern overlay */}
        <View style={styles.textBoxTexture} />
      </View>
      
      {/* Shine overlay for 3D effect */}
      {interactive && (
        <Animated.View style={[styles.shineOverlay, animatedShineStyle]}>
          <LinearGradient
            colors={['transparent', 'rgba(255,255,255,0.3)', 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      )}
      
      {/* Children for custom content */}
      <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
        {children}
      </View>
    </View>
  );

  // Wrap with gesture detector and animated view when interactive
  if (interactive) {
    return (
      <GestureDetector gesture={panGesture}>
        <Animated.View style={animatedTiltStyle}>
          <CardBorder borderStyle={borderStyle} width={width} style={style}>
            {cardContent}
          </CardBorder>
        </Animated.View>
      </GestureDetector>
    );
  }

  return (
    <CardBorder borderStyle={borderStyle} width={width} style={style}>
      {cardContent}
    </CardBorder>
  );
}, (prevProps, nextProps) => {
  // Custom comparison: Only re-render if these props change
  return (
    prevProps.width === nextProps.width &&
    prevProps.borderStyle === nextProps.borderStyle &&
    prevProps.isLegendary === nextProps.isLegendary &&
    prevProps.cardType === nextProps.cardType &&
    prevProps.interactive === nextProps.interactive &&
    prevProps.colors.length === nextProps.colors.length &&
    prevProps.colors.every((color, i) => color === nextProps.colors[i])
  );
});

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
  shineOverlay: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    borderRadius: 8,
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
