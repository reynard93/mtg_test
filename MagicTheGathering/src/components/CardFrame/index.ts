/**
 * MTG Card Frame Components
 * 
 * Authentic-looking Magic: The Gathering card frame components
 * for displaying any card type with proper colors and styling.
 */

// Main frame components
export { CardFrame, CardType, NameSlot, ManaCostSlot, ArtSlot, TypeLineSlot, TextBoxSlot, PowerToughnessSlot } from './CardFrame';
export { CardBorder, BorderStyle } from './CardBorder';

// Frame color utilities
export {
  FrameColorPalette,
  WHITE_FRAME,
  BLUE_FRAME,
  BLACK_FRAME,
  RED_FRAME,
  GREEN_FRAME,
  GOLD_FRAME,
  ARTIFACT_FRAME,
  LAND_FRAME,
  COLORLESS_FRAME,
  getFrameColors,
  getSplitFrameGradient,
} from './FrameColors';

// Specialized frame components
export { CreatureFrame } from './frames/CreatureFrame';
export { SpellFrame } from './frames/SpellFrame';
export { LandFrame } from './frames/LandFrame';
export { PlaneswalkerFrame } from './frames/PlaneswalkerFrame';
export { ArtifactFrame } from './frames/ArtifactFrame';

// Re-export ManaColor for convenience
export { ManaColor } from '../../types/mana';
