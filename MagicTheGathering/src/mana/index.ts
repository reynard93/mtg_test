// Re-export types from types/mana
export {
  ManaColor,
  ManaSymbol,
  ManaCost,
  ColoredManaSymbol,
  GenericManaSymbol,
  HybridManaSymbol,
  PhyrexianManaSymbol,
  SnowManaSymbol,
  XManaSymbol,
  ManaPool as ManaPoolData,
  ColorIdentity,
  createEmptyManaPool,
  calculateCMC,
} from '../types/mana';

// Colors module
export {
  ManaColorInfo,
  PrimaryManaColor,
  PayableManaColor,
  MANA_COLORS,
  PRIMARY_COLORS,
  PAYABLE_COLORS,
  isMonoColor,
  isMultiColor,
  isColorless,
  isPrimaryColor,
  getColorIdentity,
  getColorIdentityFromCostString,
  formatColorIdentity,
  getColorCount,
  colorIdentitiesEqual,
  isColorIdentitySubset,
} from './colors';

// Mana cost utilities
export {
  parseManaString,
  getConvertedManaCost,
  formatManaCost,
  compareManaCosts,
  getManaSymbols,
  getColoredManaRequirements,
  getGenericManaRequirement,
  hasXInCost,
  isFreeCost,
  createEmptyManaCost,
  addManaCosts,
} from './manaCost';

// Mana pool class
export { ManaPool, createManaPoolFromString } from './manaPool';

// Payment utilities
export {
  PaymentResult,
  PaymentSuggestion,
  validatePayment,
  suggestPayment,
  autoPayment,
  canPaymentSatisfyCost,
  calculateOptimalPayment,
  formatPaymentSuggestion,
} from './manaPayment';
