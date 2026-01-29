/**
 * MTG UI Component Library
 * 
 * A fantasy-themed component library for Magic: The Gathering game interface.
 * Built with React Native, Reanimated, and Expo.
 */

// Theme
export { theme, colors, typography, spacing, borderRadius, shadows, animation, componentSizes, gradients } from './theme';
export type { Theme, Colors, Typography, Spacing, BorderRadius, Shadows, Animation, ComponentSizes, Gradients } from './theme';

// Components
export { Button } from './Button';
export { IconButton } from './IconButton';
export { LifeCounter } from './LifeCounter';
export { PhaseIndicator } from './PhaseIndicator';
export { PlayerAvatar } from './PlayerAvatar';
export { ZoneCounter } from './ZoneCounter';
export { TurnIndicator } from './TurnIndicator';
export { Modal } from './Modal';
export { Toast } from './Toast';
export { AnimatedBackground, GRADIENT_PRESETS } from './AnimatedBackground';
