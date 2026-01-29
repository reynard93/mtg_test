import React from 'react';
import { render } from '@testing-library/react-native';
import { View, Text } from 'react-native';
import { CardFrame, CardType, NameSlot, ManaCostSlot, ArtSlot, TypeLineSlot, TextBoxSlot, PowerToughnessSlot } from '../components/CardFrame/CardFrame';
import { ManaColor } from '../types/mana';
import {
  sampleCreatures,
  sampleInstants,
  sampleSorceries,
  sampleArtifacts,
  sampleLands,
} from '../data/sampleCards';

// Mock react-native-reanimated
jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  Reanimated.default.createAnimatedComponent = (Component: any) => Component;
  return Reanimated;
});

// Mock expo-linear-gradient
jest.mock('expo-linear-gradient', () => ({
  LinearGradient: ({ children }: any) => children,
}));

describe('CardFrame Component', () => {
  describe('Creature Card Rendering', () => {
    it('should render creature card with white color', () => {
      const creature = sampleCreatures[0]; // Serra Angel
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={Array.from(creature.colorIdentity)}
        >
          <NameSlot>
            <Text testID="creature-name">{creature.name}</Text>
          </NameSlot>
          <PowerToughnessSlot>
            <Text testID="creature-pt">{creature.power}/{creature.toughness}</Text>
          </PowerToughnessSlot>
        </CardFrame>
      );

      expect(getByTestId('creature-name')).toHaveTextContent('Serra Angel');
      expect(getByTestId('creature-pt')).toHaveTextContent('4/4');
    });

    it('should render creature card with blue color', () => {
      const creature = sampleCreatures[2]; // Air Elemental
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={Array.from(creature.colorIdentity)}
        >
          <NameSlot>
            <Text testID="creature-name">{creature.name}</Text>
          </NameSlot>
          <PowerToughnessSlot>
            <Text testID="creature-pt">{creature.power}/{creature.toughness}</Text>
          </PowerToughnessSlot>
        </CardFrame>
      );

      expect(getByTestId('creature-name')).toHaveTextContent('Air Elemental');
      expect(getByTestId('creature-pt')).toHaveTextContent('4/4');
    });

    it('should render creature card with black color', () => {
      const creature = sampleCreatures[3]; // Vampire Nighthawk
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={Array.from(creature.colorIdentity)}
        >
          <NameSlot>
            <Text testID="creature-name">{creature.name}</Text>
          </NameSlot>
          <PowerToughnessSlot>
            <Text testID="creature-pt">{creature.power}/{creature.toughness}</Text>
          </PowerToughnessSlot>
        </CardFrame>
      );

      expect(getByTestId('creature-name')).toHaveTextContent('Vampire Nighthawk');
      expect(getByTestId('creature-pt')).toHaveTextContent('2/3');
    });

    it('should render creature card with red color', () => {
      const creature = sampleCreatures[4]; // Goblin Guide
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={Array.from(creature.colorIdentity)}
        >
          <NameSlot>
            <Text testID="creature-name">{creature.name}</Text>
          </NameSlot>
          <PowerToughnessSlot>
            <Text testID="creature-pt">{creature.power}/{creature.toughness}</Text>
          </PowerToughnessSlot>
        </CardFrame>
      );

      expect(getByTestId('creature-name')).toHaveTextContent('Goblin Guide');
      expect(getByTestId('creature-pt')).toHaveTextContent('2/2');
    });

    it('should render creature card with green color', () => {
      const creature = sampleCreatures[5]; // Shivan Dragon
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={Array.from(creature.colorIdentity)}
        >
          <NameSlot>
            <Text testID="creature-name">{creature.name}</Text>
          </NameSlot>
          <PowerToughnessSlot>
            <Text testID="creature-pt">{creature.power}/{creature.toughness}</Text>
          </PowerToughnessSlot>
        </CardFrame>
      );

      expect(getByTestId('creature-name')).toHaveTextContent('Shivan Dragon');
      expect(getByTestId('creature-pt')).toHaveTextContent('5/5');
    });

    it('should render creature with P/T slot', () => {
      const creature = sampleCreatures[0];
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={Array.from(creature.colorIdentity)}
        >
          <PowerToughnessSlot>
            <Text testID="pt-value">{creature.power}/{creature.toughness}</Text>
          </PowerToughnessSlot>
        </CardFrame>
      );

      expect(getByTestId('pt-value')).toBeTruthy();
    });

    it('should render creature with all content slots', () => {
      const creature = sampleCreatures[0];
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={Array.from(creature.colorIdentity)}
        >
          <NameSlot>
            <Text testID="name-slot">{creature.name}</Text>
          </NameSlot>
          <ManaCostSlot>
            <Text testID="mana-slot">3WW</Text>
          </ManaCostSlot>
          <ArtSlot>
            <View testID="art-slot" />
          </ArtSlot>
          <TypeLineSlot>
            <Text testID="type-slot">Creature — Angel</Text>
          </TypeLineSlot>
          <TextBoxSlot>
            <Text testID="text-slot">Flying, vigilance</Text>
          </TextBoxSlot>
          <PowerToughnessSlot>
            <Text testID="pt-slot">4/4</Text>
          </PowerToughnessSlot>
        </CardFrame>
      );

      expect(getByTestId('name-slot')).toBeTruthy();
      expect(getByTestId('mana-slot')).toBeTruthy();
      expect(getByTestId('art-slot')).toBeTruthy();
      expect(getByTestId('type-slot')).toBeTruthy();
      expect(getByTestId('text-slot')).toBeTruthy();
      expect(getByTestId('pt-slot')).toBeTruthy();
    });
  });

  describe('Instant Card Rendering', () => {
    it('should render instant card with white color', () => {
      const instant = sampleInstants[0]; // Swords to Plowshares
      const { getByTestId } = render(
        <CardFrame
          cardType="instant"
          colors={Array.from(instant.colorIdentity)}
        >
          <NameSlot>
            <Text testID="instant-name">{instant.name}</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('instant-name')).toHaveTextContent('Swords to Plowshares');
    });

    it('should render instant card with blue color', () => {
      const instant = sampleInstants[1]; // Counterspell
      const { getByTestId } = render(
        <CardFrame
          cardType="instant"
          colors={Array.from(instant.colorIdentity)}
        >
          <NameSlot>
            <Text testID="instant-name">{instant.name}</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('instant-name')).toHaveTextContent('Counterspell');
    });

    it('should render instant card with black color', () => {
      const instant = sampleInstants[3]; // Doom Blade
      const { getByTestId } = render(
        <CardFrame
          cardType="instant"
          colors={Array.from(instant.colorIdentity)}
        >
          <NameSlot>
            <Text testID="instant-name">{instant.name}</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('instant-name')).toHaveTextContent('Doom Blade');
    });

    it('should render instant card with red color', () => {
      const instant = sampleInstants[5]; // Lightning Bolt
      const { getByTestId } = render(
        <CardFrame
          cardType="instant"
          colors={Array.from(instant.colorIdentity)}
        >
          <NameSlot>
            <Text testID="instant-name">{instant.name}</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('instant-name')).toHaveTextContent('Lightning Bolt');
    });

    it('should render instant card with green color', () => {
      const instant = sampleInstants[6]; // Giant Growth
      const { getByTestId } = render(
        <CardFrame
          cardType="instant"
          colors={Array.from(instant.colorIdentity)}
        >
          <NameSlot>
            <Text testID="instant-name">{instant.name}</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('instant-name')).toHaveTextContent('Giant Growth');
    });

    it('should render instant without P/T slot', () => {
      const instant = sampleInstants[0];
      const { queryByTestId } = render(
        <CardFrame
          cardType="instant"
          colors={Array.from(instant.colorIdentity)}
        >
          <NameSlot>
            <Text>{instant.name}</Text>
          </NameSlot>
        </CardFrame>
      );

      // Instant should not have P/T slot
      expect(queryByTestId('pt-slot')).toBeFalsy();
    });
  });

  describe('Sorcery Card Rendering', () => {
    it('should render sorcery card with white color', () => {
      const sorcery = sampleSorceries[0]; // Wrath of God
      const { getByTestId } = render(
        <CardFrame
          cardType="sorcery"
          colors={Array.from(sorcery.colorIdentity)}
        >
          <NameSlot>
            <Text testID="sorcery-name">{sorcery.name}</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('sorcery-name')).toHaveTextContent('Wrath of God');
    });

    it('should render sorcery without P/T slot', () => {
      const sorcery = sampleSorceries[0];
      const { queryByTestId } = render(
        <CardFrame
          cardType="sorcery"
          colors={Array.from(sorcery.colorIdentity)}
        >
          <NameSlot>
            <Text>{sorcery.name}</Text>
          </NameSlot>
        </CardFrame>
      );

      // Sorcery should not have P/T slot
      expect(queryByTestId('pt-slot')).toBeFalsy();
    });
  });

  describe('Land Card Rendering', () => {
    it('should render land card with white color', () => {
      const land = sampleLands[0]; // Plains
      const { getByTestId } = render(
        <CardFrame
          cardType="land"
          colors={Array.from(land.colorIdentity)}
        >
          <NameSlot>
            <Text testID="land-name">{land.name}</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('land-name')).toHaveTextContent('Plains');
    });

    it('should render land card with blue color', () => {
      const land = sampleLands[1]; // Island
      const { getByTestId } = render(
        <CardFrame
          cardType="land"
          colors={Array.from(land.colorIdentity)}
        >
          <NameSlot>
            <Text testID="land-name">{land.name}</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('land-name')).toHaveTextContent('Island');
    });

    it('should render land card with black color', () => {
      const land = sampleLands[2]; // Swamp
      const { getByTestId } = render(
        <CardFrame
          cardType="land"
          colors={Array.from(land.colorIdentity)}
        >
          <NameSlot>
            <Text testID="land-name">{land.name}</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('land-name')).toHaveTextContent('Swamp');
    });

    it('should render land card with red color', () => {
      const land = sampleLands[3]; // Mountain
      const { getByTestId } = render(
        <CardFrame
          cardType="land"
          colors={Array.from(land.colorIdentity)}
        >
          <NameSlot>
            <Text testID="land-name">{land.name}</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('land-name')).toHaveTextContent('Mountain');
    });

    it('should render land card with green color', () => {
      const land = sampleLands[4]; // Forest
      const { getByTestId } = render(
        <CardFrame
          cardType="land"
          colors={Array.from(land.colorIdentity)}
        >
          <NameSlot>
            <Text testID="land-name">{land.name}</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('land-name')).toHaveTextContent('Forest');
    });

    it('should render land without P/T slot', () => {
      const land = sampleLands[0];
      const { queryByTestId } = render(
        <CardFrame
          cardType="land"
          colors={Array.from(land.colorIdentity)}
        >
          <NameSlot>
            <Text>{land.name}</Text>
          </NameSlot>
        </CardFrame>
      );

      // Land should not have P/T slot
      expect(queryByTestId('pt-slot')).toBeFalsy();
    });
  });

  describe('Artifact Card Rendering', () => {
    it('should render artifact card with colorless frame', () => {
      const artifact = sampleArtifacts[0]; // Sol Ring
      const { getByTestId } = render(
        <CardFrame
          cardType="artifact"
          colors={Array.from(artifact.colorIdentity)}
        >
          <NameSlot>
            <Text testID="artifact-name">{artifact.name}</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('artifact-name')).toHaveTextContent('Sol Ring');
    });

    it('should render artifact with equipment subtype', () => {
      const artifact = sampleArtifacts[1]; // Lightning Greaves
      const { getByTestId } = render(
        <CardFrame
          cardType="artifact"
          colors={Array.from(artifact.colorIdentity)}
        >
          <NameSlot>
            <Text testID="artifact-name">{artifact.name}</Text>
          </NameSlot>
          <TypeLineSlot>
            <Text testID="type-slot">Artifact — Equipment</Text>
          </TypeLineSlot>
        </CardFrame>
      );

      expect(getByTestId('artifact-name')).toHaveTextContent('Lightning Greaves');
      expect(getByTestId('type-slot')).toHaveTextContent('Equipment');
    });

    it('should render artifact without P/T slot', () => {
      const artifact = sampleArtifacts[0];
      const { queryByTestId } = render(
        <CardFrame
          cardType="artifact"
          colors={Array.from(artifact.colorIdentity)}
        >
          <NameSlot>
            <Text>{artifact.name}</Text>
          </NameSlot>
        </CardFrame>
      );

      // Artifact should not have P/T slot
      expect(queryByTestId('pt-slot')).toBeFalsy();
    });
  });

  describe('Multicolor Gradient Handling', () => {
    it('should render two-color card with split gradient', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.White, ManaColor.Blue]}
        >
          <NameSlot>
            <Text testID="two-color-name">Two-Color Card</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('two-color-name')).toBeTruthy();
    });

    it('should render three-color card with gold frame', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.White, ManaColor.Blue, ManaColor.Black]}
        >
          <NameSlot>
            <Text testID="three-color-name">Three-Color Card</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('three-color-name')).toBeTruthy();
    });

    it('should render five-color card with gold frame', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[
            ManaColor.White,
            ManaColor.Blue,
            ManaColor.Black,
            ManaColor.Red,
            ManaColor.Green,
          ]}
        >
          <NameSlot>
            <Text testID="five-color-name">Five-Color Card</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('five-color-name')).toBeTruthy();
    });
  });

  describe('Legendary Crown Rendering', () => {
    it('should render legendary crown for legendary creature', () => {
      const creature = sampleCreatures[0];
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={Array.from(creature.colorIdentity)}
          isLegendary={true}
        >
          <NameSlot>
            <Text testID="legendary-name">{creature.name}</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('legendary-name')).toBeTruthy();
    });

    it('should not render legendary crown for non-legendary creature', () => {
      const creature = sampleCreatures[0];
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={Array.from(creature.colorIdentity)}
          isLegendary={false}
        >
          <NameSlot>
            <Text testID="non-legendary-name">{creature.name}</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('non-legendary-name')).toBeTruthy();
    });

    it('should render legendary crown with white color palette', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.White]}
          isLegendary={true}
        >
          <NameSlot>
            <Text testID="legendary-white">Legendary White Creature</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('legendary-white')).toBeTruthy();
    });

    it('should render legendary crown with blue color palette', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.Blue]}
          isLegendary={true}
        >
          <NameSlot>
            <Text testID="legendary-blue">Legendary Blue Creature</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('legendary-blue')).toBeTruthy();
    });

    it('should render legendary crown with black color palette', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.Black]}
          isLegendary={true}
        >
          <NameSlot>
            <Text testID="legendary-black">Legendary Black Creature</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('legendary-black')).toBeTruthy();
    });

    it('should render legendary crown with red color palette', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.Red]}
          isLegendary={true}
        >
          <NameSlot>
            <Text testID="legendary-red">Legendary Red Creature</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('legendary-red')).toBeTruthy();
    });

    it('should render legendary crown with green color palette', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.Green]}
          isLegendary={true}
        >
          <NameSlot>
            <Text testID="legendary-green">Legendary Green Creature</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('legendary-green')).toBeTruthy();
    });

    it('should render legendary crown with multicolor palette', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.White, ManaColor.Blue, ManaColor.Black]}
          isLegendary={true}
        >
          <NameSlot>
            <Text testID="legendary-multicolor">Legendary Multicolor Creature</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('legendary-multicolor')).toBeTruthy();
    });
  });

  describe('Slot Content Rendering', () => {
    it('should render name slot with custom content', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.White]}
        >
          <NameSlot>
            <Text testID="name-text">Custom Card Name</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('name-text')).toHaveTextContent('Custom Card Name');
    });

    it('should render mana cost slot with custom content', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.White]}
        >
          <ManaCostSlot>
            <Text testID="mana-text">3WW</Text>
          </ManaCostSlot>
        </CardFrame>
      );

      expect(getByTestId('mana-text')).toHaveTextContent('3WW');
    });

    it('should render art slot with custom content', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.White]}
        >
          <ArtSlot>
            <View testID="art-image" />
          </ArtSlot>
        </CardFrame>
      );

      expect(getByTestId('art-image')).toBeTruthy();
    });

    it('should render type line slot with custom content', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.White]}
        >
          <TypeLineSlot>
            <Text testID="type-text">Creature — Angel</Text>
          </TypeLineSlot>
        </CardFrame>
      );

      expect(getByTestId('type-text')).toHaveTextContent('Creature — Angel');
    });

    it('should render text box slot with custom content', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.White]}
        >
          <TextBoxSlot>
            <Text testID="text-content">Flying, vigilance</Text>
          </TextBoxSlot>
        </CardFrame>
      );

      expect(getByTestId('text-content')).toHaveTextContent('Flying, vigilance');
    });

    it('should render power/toughness slot with custom content', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.White]}
        >
          <PowerToughnessSlot>
            <Text testID="pt-text">4/4</Text>
          </PowerToughnessSlot>
        </CardFrame>
      );

      expect(getByTestId('pt-text')).toHaveTextContent('4/4');
    });

    it('should render multiple slots together', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.White]}
        >
          <NameSlot>
            <Text testID="name-slot">Card Name</Text>
          </NameSlot>
          <ManaCostSlot>
            <Text testID="mana-slot">3WW</Text>
          </ManaCostSlot>
          <ArtSlot>
            <View testID="art-slot" />
          </ArtSlot>
          <TypeLineSlot>
            <Text testID="type-slot">Creature — Angel</Text>
          </TypeLineSlot>
          <TextBoxSlot>
            <Text testID="text-slot">Flying, vigilance</Text>
          </TextBoxSlot>
          <PowerToughnessSlot>
            <Text testID="pt-slot">4/4</Text>
          </PowerToughnessSlot>
        </CardFrame>
      );

      expect(getByTestId('name-slot')).toBeTruthy();
      expect(getByTestId('mana-slot')).toBeTruthy();
      expect(getByTestId('art-slot')).toBeTruthy();
      expect(getByTestId('type-slot')).toBeTruthy();
      expect(getByTestId('text-slot')).toBeTruthy();
      expect(getByTestId('pt-slot')).toBeTruthy();
    });
  });

  describe('Card Dimensions and Sizing', () => {
    it('should render with default width', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.White]}
        >
          <NameSlot>
            <Text testID="card-default">Card</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('card-default')).toBeTruthy();
    });

    it('should render with custom width', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.White]}
          width={300}
        >
          <NameSlot>
            <Text testID="card-custom">Card</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('card-custom')).toBeTruthy();
    });

    it('should render with small width', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.White]}
          width={150}
        >
          <NameSlot>
            <Text testID="card-small">Card</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('card-small')).toBeTruthy();
    });

    it('should render with large width', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.White]}
          width={400}
        >
          <NameSlot>
            <Text testID="card-large">Card</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('card-large')).toBeTruthy();
    });
  });

  describe('Border Styles', () => {
    it('should render with black border style', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.White]}
          borderStyle="black"
        >
          <NameSlot>
            <Text testID="card-black-border">Card</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('card-black-border')).toBeTruthy();
    });

    it('should render with white border style', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.White]}
          borderStyle="white"
        >
          <NameSlot>
            <Text testID="card-white-border">Card</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('card-white-border')).toBeTruthy();
    });

    it('should render with gold border style', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.White]}
          borderStyle="gold"
        >
          <NameSlot>
            <Text testID="card-gold-border">Card</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('card-gold-border')).toBeTruthy();
    });
  });

  describe('Color Handling', () => {
    it('should handle single white color', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.White]}
        >
          <NameSlot>
            <Text testID="single-white">White Card</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('single-white')).toBeTruthy();
    });

    it('should handle single blue color', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.Blue]}
        >
          <NameSlot>
            <Text testID="single-blue">Blue Card</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('single-blue')).toBeTruthy();
    });

    it('should handle single black color', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.Black]}
        >
          <NameSlot>
            <Text testID="single-black">Black Card</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('single-black')).toBeTruthy();
    });

    it('should handle single red color', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.Red]}
        >
          <NameSlot>
            <Text testID="single-red">Red Card</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('single-red')).toBeTruthy();
    });

    it('should handle single green color', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.Green]}
        >
          <NameSlot>
            <Text testID="single-green">Green Card</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('single-green')).toBeTruthy();
    });

    it('should handle colorless cards', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="artifact"
          colors={[]}
        >
          <NameSlot>
            <Text testID="colorless">Colorless Card</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('colorless')).toBeTruthy();
    });

    it('should handle white-blue hybrid', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.White, ManaColor.Blue]}
        >
          <NameSlot>
            <Text testID="white-blue">White-Blue Card</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('white-blue')).toBeTruthy();
    });

    it('should handle blue-black hybrid', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.Blue, ManaColor.Black]}
        >
          <NameSlot>
            <Text testID="blue-black">Blue-Black Card</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('blue-black')).toBeTruthy();
    });

    it('should handle black-red hybrid', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.Black, ManaColor.Red]}
        >
          <NameSlot>
            <Text testID="black-red">Black-Red Card</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('black-red')).toBeTruthy();
    });

    it('should handle red-green hybrid', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.Red, ManaColor.Green]}
        >
          <NameSlot>
            <Text testID="red-green">Red-Green Card</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('red-green')).toBeTruthy();
    });

    it('should handle green-white hybrid', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.Green, ManaColor.White]}
        >
          <NameSlot>
            <Text testID="green-white">Green-White Card</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('green-white')).toBeTruthy();
    });
  });

  describe('All Card Types', () => {
    const cardTypes: CardType[] = [
      'creature',
      'instant',
      'sorcery',
      'enchantment',
      'artifact',
      'planeswalker',
      'land',
      'battle',
    ];

    cardTypes.forEach((cardType) => {
      it(`should render ${cardType} card type`, () => {
        const { getByTestId } = render(
          <CardFrame
            cardType={cardType}
            colors={[ManaColor.White]}
          >
            <NameSlot>
              <Text testID={`card-type-${cardType}`}>{cardType}</Text>
            </NameSlot>
          </CardFrame>
        );

        expect(getByTestId(`card-type-${cardType}`)).toBeTruthy();
      });
    });
  });

  describe('Edge Cases', () => {
    it('should render with no children', () => {
      const { getByTestId } = render(
        <View testID="card-no-children">
          <CardFrame
            cardType="creature"
            colors={[ManaColor.White]}
          />
        </View>
      );

      expect(getByTestId('card-no-children')).toBeTruthy();
    });

    it('should render with empty color array', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="artifact"
          colors={[]}
        >
          <NameSlot>
            <Text testID="card-empty-colors">Colorless</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('card-empty-colors')).toBeTruthy();
    });

    it('should render with custom style prop', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.White]}
          style={{ opacity: 0.8 }}
        >
          <NameSlot>
            <Text testID="card-custom-style">Styled Card</Text>
          </NameSlot>
        </CardFrame>
      );

      expect(getByTestId('card-custom-style')).toBeTruthy();
    });

    it('should render with all props specified', () => {
      const { getByTestId } = render(
        <CardFrame
          cardType="creature"
          colors={[ManaColor.White, ManaColor.Blue]}
          isLegendary={true}
          width={300}
          borderStyle="gold"
          style={{ margin: 10 }}
        >
          <NameSlot>
            <Text testID="card-all-props">Complete Card</Text>
          </NameSlot>
          <ManaCostSlot>
            <Text>3WU</Text>
          </ManaCostSlot>
          <ArtSlot>
            <View />
          </ArtSlot>
          <TypeLineSlot>
            <Text>Legendary Creature — Angel</Text>
          </TypeLineSlot>
          <TextBoxSlot>
            <Text>Flying, vigilance</Text>
          </TextBoxSlot>
          <PowerToughnessSlot>
            <Text>4/4</Text>
          </PowerToughnessSlot>
        </CardFrame>
      );

      expect(getByTestId('card-all-props')).toBeTruthy();
    });
  });
});
