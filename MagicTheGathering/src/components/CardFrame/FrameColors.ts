import { ManaColor } from '../../types/mana';

/**
 * MTG Card Frame Color Definitions
 * Authentic color palettes for each mana type's card frame
 */

export interface FrameColorPalette {
  /** Primary frame color */
  primary: string;
  /** Secondary/accent frame color */
  secondary: string;
  /** Inner frame highlight */
  highlight: string;
  /** Frame shadow/depth color */
  shadow: string;
  /** Text box background */
  textBoxBg: string;
  /** Text box border */
  textBoxBorder: string;
  /** Gradient start for frame */
  gradientStart: string;
  /** Gradient end for frame */
  gradientEnd: string;
}

// White - Cream/Gold tones with warm parchment feel
export const WHITE_FRAME: FrameColorPalette = {
  primary: '#F8F4E3',
  secondary: '#E8DFC4',
  highlight: '#FFFEF5',
  shadow: '#C4B896',
  textBoxBg: '#FAF8F0',
  textBoxBorder: '#D4C9A8',
  gradientStart: '#FBF8EC',
  gradientEnd: '#E5DCBE',
};

// Blue - Deep ocean blues with silver accents
export const BLUE_FRAME: FrameColorPalette = {
  primary: '#0E68AB',
  secondary: '#1A4B73',
  highlight: '#5BA3D0',
  shadow: '#0A3A5C',
  textBoxBg: '#D6E8F5',
  textBoxBorder: '#7BAED4',
  gradientStart: '#2B7CB8',
  gradientEnd: '#0D4A78',
};

// Black - Dark purple/charcoal with sinister depth
export const BLACK_FRAME: FrameColorPalette = {
  primary: '#2D2A35',
  secondary: '#1A171F',
  highlight: '#4A4458',
  shadow: '#0D0B10',
  textBoxBg: '#C8C4D0',
  textBoxBorder: '#6B6578',
  gradientStart: '#3D3848',
  gradientEnd: '#1A161F',
};

// Red - Fiery orange-red with volcanic intensity
export const RED_FRAME: FrameColorPalette = {
  primary: '#D32F2F',
  secondary: '#A82424',
  highlight: '#EF6C6C',
  shadow: '#7A1A1A',
  textBoxBg: '#F5D6D6',
  textBoxBorder: '#D48A8A',
  gradientStart: '#E04545',
  gradientEnd: '#9A2020',
};

// Green - Forest greens with natural earthiness
export const GREEN_FRAME: FrameColorPalette = {
  primary: '#2E7D32',
  secondary: '#1B5E20',
  highlight: '#66BB6A',
  shadow: '#0D3D10',
  textBoxBg: '#D6ECD8',
  textBoxBorder: '#7BC47F',
  gradientStart: '#43A047',
  gradientEnd: '#1B5E20',
};

// Gold - Multicolor cards with rich metallic gold
export const GOLD_FRAME: FrameColorPalette = {
  primary: '#C9A227',
  secondary: '#9A7B1A',
  highlight: '#F0D55E',
  shadow: '#6B5210',
  textBoxBg: '#F5EDD0',
  textBoxBorder: '#D4B84A',
  gradientStart: '#DDB832',
  gradientEnd: '#8A6A15',
};

// Artifact - Silver/gray metallic tones
export const ARTIFACT_FRAME: FrameColorPalette = {
  primary: '#8B9298',
  secondary: '#6B7278',
  highlight: '#B8BFC5',
  shadow: '#4A5055',
  textBoxBg: '#E8EAEC',
  textBoxBorder: '#A0A8B0',
  gradientStart: '#9DA4AA',
  gradientEnd: '#5A6268',
};

// Land - Earthy brown tones
export const LAND_FRAME: FrameColorPalette = {
  primary: '#8B6914',
  secondary: '#6B5010',
  highlight: '#C4A040',
  shadow: '#4A380A',
  textBoxBg: '#F0E8D0',
  textBoxBorder: '#C4A860',
  gradientStart: '#A07818',
  gradientEnd: '#5A4008',
};

// Colorless - Transparent/diamond-like
export const COLORLESS_FRAME: FrameColorPalette = {
  primary: '#C0C0C8',
  secondary: '#A0A0A8',
  highlight: '#E8E8F0',
  shadow: '#707078',
  textBoxBg: '#F0F0F5',
  textBoxBorder: '#B0B0B8',
  gradientStart: '#D0D0D8',
  gradientEnd: '#909098',
};

/**
 * Frame color lookup by mana color
 */
const FRAME_COLOR_MAP: Record<ManaColor, FrameColorPalette> = {
  [ManaColor.White]: WHITE_FRAME,
  [ManaColor.Blue]: BLUE_FRAME,
  [ManaColor.Black]: BLACK_FRAME,
  [ManaColor.Red]: RED_FRAME,
  [ManaColor.Green]: GREEN_FRAME,
  [ManaColor.Colorless]: COLORLESS_FRAME,
  [ManaColor.Generic]: COLORLESS_FRAME,
};

/**
 * Blends two color palettes for hybrid/multicolor frames
 */
const blendPalettes = (
  palette1: FrameColorPalette,
  palette2: FrameColorPalette
): FrameColorPalette => {
  // For two-color, we use the first color's primary tones
  // but create a split-frame effect via gradients
  return {
    primary: palette1.primary,
    secondary: palette2.primary,
    highlight: palette1.highlight,
    shadow: palette2.shadow,
    textBoxBg: GOLD_FRAME.textBoxBg,
    textBoxBorder: GOLD_FRAME.textBoxBorder,
    gradientStart: palette1.gradientStart,
    gradientEnd: palette2.gradientEnd,
  };
};

/**
 * Get frame colors based on card's color identity
 * @param colors - Array of mana colors the card has
 * @returns Appropriate frame color palette
 */
export const getFrameColors = (colors: ManaColor[]): FrameColorPalette => {
  // No colors = colorless/artifact
  if (colors.length === 0) {
    return COLORLESS_FRAME;
  }

  // Single color
  if (colors.length === 1) {
    return FRAME_COLOR_MAP[colors[0]] ?? COLORLESS_FRAME;
  }

  // Two colors - hybrid frame
  if (colors.length === 2) {
    const palette1 = FRAME_COLOR_MAP[colors[0]] ?? COLORLESS_FRAME;
    const palette2 = FRAME_COLOR_MAP[colors[1]] ?? COLORLESS_FRAME;
    return blendPalettes(palette1, palette2);
  }

  // Three or more colors - gold frame
  return GOLD_FRAME;
};

/** Tuple type for LinearGradient colors (minimum 2 colors) */
export type GradientColors = readonly [string, string, ...string[]];

/**
 * Get gradient colors for a split-frame (two-color) card
 * Returns tuple of colors for LinearGradient
 */
export const getSplitFrameGradient = (colors: ManaColor[]): GradientColors => {
  if (colors.length !== 2) {
    const palette = getFrameColors(colors);
    return [palette.gradientStart, palette.gradientEnd] as const;
  }

  const palette1 = FRAME_COLOR_MAP[colors[0]] ?? COLORLESS_FRAME;
  const palette2 = FRAME_COLOR_MAP[colors[1]] ?? COLORLESS_FRAME;

  return [
    palette1.gradientStart,
    palette1.gradientEnd,
    palette2.gradientStart,
    palette2.gradientEnd,
  ] as const;
};

export type { ManaColor };
