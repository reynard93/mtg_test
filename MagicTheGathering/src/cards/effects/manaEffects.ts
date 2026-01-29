import {
  ManaAbility,
  Ability,
  CostComponent,
  TapCost,
  ManaCostComponent,
  AbilityType,
} from '../../types/abilities';
import {
  ManaColor,
  ManaCost,
  ManaSymbol,
  ColoredManaSymbol,
  GenericManaSymbol,
  HybridManaSymbol,
  PhyrexianManaSymbol,
  calculateCMC,
} from '../../types/mana';
import { CardInstance, LandCard, CardType } from '../../types/card';
import { usePlayerStore } from '../../store/playerStore';
import { useBattlefieldStore } from '../../store/battlefieldStore';

/**
 * Valid colored mana types (excludes Generic)
 */
type ColoredMana = Exclude<ManaColor, ManaColor.Generic>;

/**
 * Interface for the result of activating a mana ability
 */
export interface ManaActivationResult {
  success: boolean;
  manaProduced?: ManaCost;
  error?: string;
}

/**
 * Type guard to check if an ability is a ManaAbility
 */
export function isManaAbility(ability: Ability): ability is ManaAbility {
  return ability.type === AbilityType.Mana;
}

/**
 * Get all mana abilities from a card instance
 */
export function getManaAbilities(card: CardInstance): ManaAbility[] {
  const abilities: ManaAbility[] = [];
  const cardData = card.card;

  // Check for explicit mana abilities on the card
  if ('activatedAbilities' in cardData && cardData.activatedAbilities) {
    for (const ability of cardData.activatedAbilities) {
      if (isManaAbility(ability)) {
        abilities.push(ability);
      }
    }
  }

  // Check for land abilities (basic lands have implicit mana abilities)
  if (cardData.types.includes(CardType.Land)) {
    const landCard = cardData as LandCard;

    // Check if land has producedMana property (for basic lands and lands that produce specific colors)
    if (landCard.producedMana && landCard.producedMana.length > 0) {
      // Filter out Generic since it can't be used for colored mana production
      const validColors = landCard.producedMana.filter(
        (c): c is ColoredMana => c !== ManaColor.Generic
      );
      if (validColors.length > 0) {
        const basicLandAbility = createBasicLandManaAbilityFromColors(validColors);
        abilities.push(basicLandAbility);
      }
    }

    // For lands with subtypes like Forest, Mountain, etc., create implicit abilities
    if (landCard.subtypes && landCard.subtypes.length > 0) {
      const implicitMana = getBasicLandMana(card);
      if (implicitMana) {
        const implicitAbility: ManaAbility = {
          id: `implicit-mana-${card.instanceId}`,
          sourceCardId: card.instanceId,
          text: `Add ${implicitMana} mana`,
          type: AbilityType.Mana,
          cost: {
            components: [{ type: 'tap' }],
          },
          manaProduced: {
            symbols: [{ type: 'colored' as const, color: implicitMana }],
            convertedManaCost: 1,
          },
        };
        abilities.push(implicitAbility);
      }
    }
  }

  return abilities;
}

/**
 * Create a mana ability for a basic land type
 */
export function createBasicLandManaAbility(
  landType: 'Plains' | 'Island' | 'Swamp' | 'Mountain' | 'Forest'
): ManaAbility {
  const colorMap: Record<string, ColoredMana> = {
    Plains: ManaColor.White,
    Island: ManaColor.Blue,
    Swamp: ManaColor.Black,
    Mountain: ManaColor.Red,
    Forest: ManaColor.Green,
  };

  const color = colorMap[landType];

  return {
    id: `basic-land-mana-${landType.toLowerCase()}`,
    sourceCardId: 'basic-land',
    text: `Add ${color} mana`,
    type: AbilityType.Mana,
    cost: {
      components: [{ type: 'tap' }],
    },
    manaProduced: {
      symbols: [{ type: 'colored', color }],
      convertedManaCost: 1,
    },
  };
}

/**
 * Create a mana ability for lands that produce multiple colors (e.g., Birds of Paradise)
 */
function createBasicLandManaAbilityFromColors(colors: ColoredMana[]): ManaAbility {
  const symbols: ManaSymbol[] = colors.map((color) => ({
    type: 'colored' as const,
    color,
  }));

  return {
    id: `multi-color-mana-${colors.join('-')}`,
    sourceCardId: 'multi-color-land',
    text: `Add ${colors.map((c) => c).join(' or ')} mana`,
    type: AbilityType.Mana,
    cost: {
      components: [{ type: 'tap' }],
    },
    manaProduced: {
      symbols,
      convertedManaCost: symbols.length,
    },
  };
}

/**
 * Get the basic land mana color from a card instance
 */
export function getBasicLandMana(card: CardInstance): ColoredMana | null {
  const cardData = card.card;

  if (!cardData.types.includes(CardType.Land)) {
    return null;
  }

  const landCard = cardData as LandCard;

  // If the card has explicit producedMana, use that
  if (landCard.producedMana && landCard.producedMana.length > 0) {
    // For basic lands with single color production, return the first color
    // Filter out Generic since it can't be used for colored mana production
    const validMana = landCard.producedMana.filter(
      (c): c is ColoredMana => c !== ManaColor.Generic
    );
    return validMana[0] || null;
  }

  // Otherwise, infer from subtypes
  if (landCard.subtypes && landCard.subtypes.length > 0) {
    const subtypeMap: Record<string, ColoredMana> = {
      Plains: ManaColor.White,
      Island: ManaColor.Blue,
      Swamp: ManaColor.Black,
      Mountain: ManaColor.Red,
      Forest: ManaColor.Green,
    };

    for (const subtype of landCard.subtypes) {
      if (subtype in subtypeMap) {
        return subtypeMap[subtype];
      }
    }
  }

  return null;
}

/**
 * Check if a cost component is a tap cost
 */
function isTapCost(component: CostComponent): component is TapCost {
  return component.type === 'tap';
}

/**
 * Check if a cost component is a mana cost
 */
function isManaCostComponent(component: CostComponent): component is ManaCostComponent {
  return component.type === 'mana';
}

/**
 * Activate a mana ability on a card
 */
export function activateManaAbility(
  card: CardInstance,
  ability: ManaAbility,
  playerId: string
): ManaActivationResult {
  // Validate the card is on the battlefield (has a controller)
  if (!card.controllerId) {
    return {
      success: false,
      error: 'Card is not on the battlefield',
    };
  }

  // Check if the card belongs to the player
  if (card.controllerId !== playerId) {
    return {
      success: false,
      error: 'You do not control this card',
    };
  }

  // Check for tap cost and validate card is untapped
  const hasTapCost = ability.cost.components.some(isTapCost);
  if (hasTapCost && card.isTapped) {
    return {
      success: false,
      error: 'Card is already tapped',
    };
  }

  // Process all cost components
  for (const component of ability.cost.components) {
    if (isTapCost(component)) {
      // Tap the card
      useBattlefieldStore.getState().tapPermanent(card.instanceId);
    }
    // Note: Mana costs for activation would be handled by the cost payment system
    // This is separate from the mana produced by the ability
  }

  // Add the produced mana to the player's pool
  const playerStore = usePlayerStore.getState();
  const player = playerStore.getPlayer(playerId);

  if (!player) {
    return {
      success: false,
      error: 'Player not found',
    };
  }

  // Add each mana symbol to the pool
  for (const symbol of ability.manaProduced.symbols) {
    switch (symbol.type) {
      case 'colored':
        playerStore.addMana(playerId, symbol.color, 1);
        break;
      case 'generic':
        playerStore.addMana(playerId, ManaColor.Colorless, symbol.amount);
        break;
      case 'hybrid':
        // For hybrid mana, the player can choose which color to produce
        // For simplicity, we'll default to the first color
        // In a full implementation, this would involve UI for player choice
        playerStore.addMana(playerId, symbol.colors[0], 1);
        break;
      case 'phyrexian':
        // Phyrexian mana produces colored mana but costs life
        // The life cost would be handled by the cost payment system
        playerStore.addMana(playerId, symbol.color, 1);
        break;
      case 'snow':
        // Snow mana is colorless but tracked separately for costs
        playerStore.addMana(playerId, ManaColor.Colorless, 1);
        break;
      case 'x':
        // X mana requires the player to choose a value
        // For simplicity, we'll default to 0
        // In a full implementation, this would involve UI for player choice
        break;
    }
  }

  return {
    success: true,
    manaProduced: ability.manaProduced,
  };
}

/**
 * Create a mana cost from a single color
 */
export function createManaCostFromColor(color: ColoredMana): ManaCost {
  return {
    symbols: [{ type: 'colored', color }],
    convertedManaCost: 1,
  };
}

/**
 * Create a mana cost from a generic amount
 */
export function createManaCostFromGeneric(amount: number): ManaCost {
  return {
    symbols: [{ type: 'generic', amount }],
    convertedManaCost: amount,
  };
}

/**
 * Create a mana cost from multiple colors (choice)
 */
export function createManaCostFromColors(colors: ColoredMana[]): ManaCost {
  return {
    symbols: colors.map((color) => ({ type: 'colored', color })),
    convertedManaCost: colors.length,
  };
}

/**
 * Check if a mana ability has a tap cost
 */
export function manaAbilityHasTapCost(ability: ManaAbility): boolean {
  return ability.cost.components.some(isTapCost);
}

/**
 * Get the total mana value produced by a mana ability
 */
export function getManaAbilityValue(ability: ManaAbility): number {
  return ability.manaProduced.convertedManaCost;
}

/**
 * Check if a card can produce mana (has mana abilities)
 */
export function cardCanProduceMana(card: CardInstance): boolean {
  // Check for explicit mana abilities
  if ('activatedAbilities' in card.card && card.card.activatedAbilities) {
    for (const ability of card.card.activatedAbilities) {
      if (isManaAbility(ability)) {
        return true;
      }
    }
  }

  // Check if it's a land with mana production
  if (card.card.types.includes(CardType.Land)) {
    return getBasicLandMana(card) !== null || (card.card as LandCard).producedMana !== undefined;
  }

  return false;
}
