import React, { ReactNode } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export type BorderStyle = 'black' | 'white' | 'gold' | 'silver';

interface CardBorderProps {
  /** Border style variant */
  borderStyle?: BorderStyle;
  /** Card content */
  children: ReactNode;
  /** Card width - height calculated from 63:88 aspect ratio */
  width?: number;
  /** Additional container styles */
  style?: ViewStyle;
}

/**
 * Border color configurations for different card editions
 */
const BORDER_COLORS: Record<BorderStyle, { outer: readonly [string, string, string]; inner: string }> = {
  black: {
    outer: ['#1A1A1A', '#0D0D0D', '#1A1A1A'] as const,
    inner: '#2A2A2A',
  },
  white: {
    outer: ['#F5F5F5', '#E8E8E8', '#F5F5F5'] as const,
    inner: '#FAFAFA',
  },
  gold: {
    outer: ['#D4AF37', '#B8960C', '#D4AF37'] as const,
    inner: '#E8C84A',
  },
  silver: {
    outer: ['#C0C0C0', '#A8A8A8', '#C0C0C0'] as const,
    inner: '#D8D8D8',
  },
};

/** MTG card aspect ratio: 63mm x 88mm */
const CARD_ASPECT_RATIO = 63 / 88;

/**
 * CardBorder - The outer border of an MTG card
 * 
 * Provides the characteristic black (or white/gold for special editions)
 * border that frames the entire card. Maintains proper MTG card proportions.
 */
export const CardBorder: React.FC<CardBorderProps> = ({
  borderStyle = 'black',
  children,
  width = 252,
  style,
}) => {
  const height = width / CARD_ASPECT_RATIO;
  const borderWidth = width * 0.032; // ~3.2% of card width for border
  const borderRadius = width * 0.048; // ~4.8% for rounded corners
  const innerRadius = borderRadius - borderWidth * 0.5;

  const colors = BORDER_COLORS[borderStyle];

  return (
    <View style={[styles.container, { width, height }, style]}>
      {/* Outer border with gradient for depth */}
      <LinearGradient
        colors={colors.outer}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.outerBorder,
          {
            borderRadius,
            padding: borderWidth,
          },
        ]}
      >
        {/* Inner border highlight */}
        <View
          style={[
            styles.innerBorder,
            {
              borderRadius: innerRadius,
              borderColor: colors.inner,
              borderWidth: 1,
            },
          ]}
        >
          {/* Card content area */}
          <View
            style={[
              styles.contentArea,
              {
                borderRadius: innerRadius - 1,
              },
            ]}
          >
            {children}
          </View>
        </View>
      </LinearGradient>

      {/* Subtle outer shadow for depth */}
      <View
        style={[
          styles.shadowOverlay,
          {
            borderRadius,
            width,
            height,
          },
        ]}
        pointerEvents="none"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    // Subtle drop shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  outerBorder: {
    flex: 1,
    overflow: 'hidden',
  },
  innerBorder: {
    flex: 1,
    overflow: 'hidden',
  },
  contentArea: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: '#1A1A1A', // Fallback
  },
  shadowOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    // Inner shadow effect
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
});

export default CardBorder;
