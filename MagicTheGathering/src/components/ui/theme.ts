/**
 * MTG Fantasy Theme
 * 
 * Aesthetic: Dark medieval fantasy with arcane accents
 * Inspired by ancient grimoires, gilded manuscripts, and mystical artifacts
 */

// =============================================================================
// COLORS
// =============================================================================

export const colors = {
  // Core palette - aged parchment meets dark magic
  background: {
    primary: '#0D0B0E',      // Deep void black
    secondary: '#1A1520',    // Shadowed purple-black
    tertiary: '#241E2B',     // Twilight purple
    elevated: '#2D2636',     // Raised surface
    card: '#1F1925',         // Card background
  },

  // Accent colors - arcane energy
  accent: {
    gold: '#C9A227',         // Gilded trim
    goldLight: '#E8C547',    // Highlighted gold
    goldDark: '#8B6914',     // Shadowed gold
    arcane: '#7B5EA7',       // Mystical purple
    arcaneBright: '#9B7BC7', // Bright arcane
    ember: '#D4442E',        // Burning ember
    frost: '#4A9EBF',        // Frost blue
  },

  // Mana colors (from existing system, enhanced)
  mana: {
    white: '#F8F6D8',
    blue: '#0E68AB',
    black: '#150B00',
    red: '#D3202A',
    green: '#00733E',
    colorless: '#CBC2BF',
  },

  // Semantic colors
  semantic: {
    success: '#2D8B4E',
    successLight: '#3DAF62',
    warning: '#C9A227',
    warningLight: '#E8C547',
    danger: '#B83232',
    dangerLight: '#D44444',
    dangerDark: '#8B1E1E',
    info: '#4A7FB8',
    infoLight: '#6A9FD8',
  },

  // Text hierarchy
  text: {
    primary: '#F5F0E8',      // Warm parchment white
    secondary: '#B8A99A',    // Faded ink
    tertiary: '#7A6E62',     // Ghosted text
    inverse: '#0D0B0E',      // For light backgrounds
    gold: '#C9A227',         // Accent text
    danger: '#E85454',       // Warning text
  },

  // Borders and dividers
  border: {
    subtle: '#3D3347',       // Subtle separation
    default: '#4D4357',      // Standard border
    strong: '#5D5367',       // Emphasized border
    gold: '#C9A227',         // Gilded border
    goldMuted: 'rgba(201, 162, 39, 0.3)', // Subtle gold
  },

  // Overlays
  overlay: {
    light: 'rgba(255, 255, 255, 0.05)',
    medium: 'rgba(0, 0, 0, 0.5)',
    heavy: 'rgba(0, 0, 0, 0.8)',
    gold: 'rgba(201, 162, 39, 0.1)',
  },
} as const;

// =============================================================================
// TYPOGRAPHY
// =============================================================================

export const typography = {
  // Font families - using system fonts that evoke fantasy feel
  // Note: In production, consider custom fonts like Cinzel, Uncial Antiqua
  fontFamily: {
    display: 'Georgia',      // Serif for headers
    body: 'System',          // System default for readability
    mono: 'Menlo',           // Monospace for numbers
  },

  // Font sizes - modular scale (1.25 ratio)
  fontSize: {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 38,
    '5xl': 48,
    '6xl': 60,
  },

  // Font weights
  fontWeight: {
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },

  // Line heights
  lineHeight: {
    tight: 1.1,
    normal: 1.4,
    relaxed: 1.6,
  },

  // Letter spacing
  letterSpacing: {
    tight: -0.5,
    normal: 0,
    wide: 0.5,
    wider: 1,
    widest: 2,
  },
} as const;

// =============================================================================
// SPACING
// =============================================================================

export const spacing = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
  20: 80,
  24: 96,
} as const;

// =============================================================================
// BORDER RADIUS
// =============================================================================

export const borderRadius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 24,
  full: 9999,
} as const;

// =============================================================================
// SHADOWS
// =============================================================================

export const shadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
    elevation: 16,
  },
  glow: {
    shadowColor: colors.accent.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 8,
  },
  glowArcane: {
    shadowColor: colors.accent.arcane,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 8,
  },
  glowDanger: {
    shadowColor: colors.semantic.danger,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 8,
  },
} as const;

// =============================================================================
// ANIMATION
// =============================================================================

export const animation = {
  duration: {
    instant: 100,
    fast: 150,
    normal: 250,
    slow: 400,
    slower: 600,
  },
  easing: {
    // Worklet-compatible easing values for reanimated
    easeOut: { x1: 0, y1: 0, x2: 0.2, y2: 1 },
    easeIn: { x1: 0.4, y1: 0, x2: 1, y2: 1 },
    easeInOut: { x1: 0.4, y1: 0, x2: 0.2, y2: 1 },
    bounce: { x1: 0.68, y1: -0.55, x2: 0.265, y2: 1.55 },
  },
} as const;

// =============================================================================
// COMPONENT SIZES
// =============================================================================

export const componentSizes = {
  button: {
    sm: { height: 32, paddingHorizontal: 12, fontSize: typography.fontSize.sm },
    md: { height: 44, paddingHorizontal: 16, fontSize: typography.fontSize.md },
    lg: { height: 56, paddingHorizontal: 24, fontSize: typography.fontSize.lg },
  },
  iconButton: {
    sm: { size: 32, iconSize: 16 },
    md: { size: 44, iconSize: 22 },
    lg: { size: 56, iconSize: 28 },
  },
  avatar: {
    sm: { size: 32 },
    md: { size: 48 },
    lg: { size: 64 },
    xl: { size: 96 },
  },
} as const;

// =============================================================================
// GRADIENTS (for use with expo-linear-gradient)
// =============================================================================

export const gradients = {
  // Button gradients
  primaryButton: {
    colors: ['#C9A227', '#8B6914'],
    start: { x: 0, y: 0 },
    end: { x: 0, y: 1 },
  },
  primaryButtonPressed: {
    colors: ['#8B6914', '#5D4A0E'],
    start: { x: 0, y: 0 },
    end: { x: 0, y: 1 },
  },
  secondaryButton: {
    colors: ['#3D3347', '#2D2636'],
    start: { x: 0, y: 0 },
    end: { x: 0, y: 1 },
  },
  dangerButton: {
    colors: ['#B83232', '#8B1E1E'],
    start: { x: 0, y: 0 },
    end: { x: 0, y: 1 },
  },

  // Surface gradients
  cardSurface: {
    colors: ['#241E2B', '#1A1520'],
    start: { x: 0, y: 0 },
    end: { x: 0, y: 1 },
  },
  modalSurface: {
    colors: ['#2D2636', '#1A1520'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },

  // Decorative gradients
  goldShimmer: {
    colors: ['#C9A227', '#E8C547', '#C9A227'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 0 },
  },
  arcaneGlow: {
    colors: ['rgba(123, 94, 167, 0)', 'rgba(123, 94, 167, 0.3)', 'rgba(123, 94, 167, 0)'],
    start: { x: 0, y: 0.5 },
    end: { x: 1, y: 0.5 },
  },
} as const;

// =============================================================================
// THEME OBJECT
// =============================================================================

export const theme = {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
  animation,
  componentSizes,
  gradients,
} as const;

export type Theme = typeof theme;
export type Colors = typeof colors;
export type Typography = typeof typography;
export type Spacing = typeof spacing;
export type BorderRadius = typeof borderRadius;
export type Shadows = typeof shadows;
export type Animation = typeof animation;
export type ComponentSizes = typeof componentSizes;
export type Gradients = typeof gradients;

export default theme;
