import {
  sampleCards,
  sampleCreatures,
  sampleInstants,
  sampleSorceries,
  sampleLands,
  sampleArtifacts,
  sampleEnchantments,
  samplePlaneswalkers,
  sampleCreaturesWithTriggers,
  sampleCreaturesWithStaticAbilities,
  sampleCreaturesWithActivated,
  getCardById,
  getCreatureCards,
  getInstantCards,
  getSorceryCards,
  getLandCards,
  getArtifactCards,
  getEnchantmentCards,
  getPlaneswalkerCards,
  getCreaturesWithTriggers,
  getCreaturesWithStaticAbilities,
  getCreaturesWithActivatedAbilities,
  getCardsByType,
  getCardsByColor,
  getCardsByRarity,
} from '../data/sampleCards';
import { CardType, Rarity } from '../types/card';
import { ManaColor } from '../types/mana';
import { TriggerCondition, AbilityType, KeywordAbility } from '../types/abilities';

describe('Sample Cards', () => {
  describe('Basic Card Collections', () => {
    it('should have sample creatures', () => {
      expect(sampleCreatures.length).toBeGreaterThan(0);
      sampleCreatures.forEach(creature => {
        expect(creature.types).toContain(CardType.Creature);
        expect(creature.power).toBeDefined();
        expect(creature.toughness).toBeDefined();
      });
    });

    it('should have sample instants', () => {
      expect(sampleInstants.length).toBeGreaterThan(0);
      sampleInstants.forEach(instant => {
        expect(instant.types).toContain(CardType.Instant);
      });
    });

    it('should have sample sorceries', () => {
      expect(sampleSorceries.length).toBeGreaterThan(0);
      sampleSorceries.forEach(sorcery => {
        expect(sorcery.types).toContain(CardType.Sorcery);
      });
    });

    it('should have sample lands', () => {
      expect(sampleLands.length).toBeGreaterThan(0);
      sampleLands.forEach(land => {
        expect(land.types).toContain(CardType.Land);
        expect(land.manaCost).toBeNull();
      });
    });

    it('should have sample artifacts', () => {
      expect(sampleArtifacts.length).toBeGreaterThan(0);
      sampleArtifacts.forEach(artifact => {
        expect(artifact.types).toContain(CardType.Artifact);
      });
    });

    it('should have sample enchantments', () => {
      expect(sampleEnchantments.length).toBeGreaterThan(0);
      sampleEnchantments.forEach(enchantment => {
        expect(enchantment.types).toContain(CardType.Enchantment);
      });
    });

    it('should have sample planeswalkers', () => {
      expect(samplePlaneswalkers.length).toBeGreaterThan(0);
      samplePlaneswalkers.forEach(planeswalker => {
        expect(planeswalker.types).toContain(CardType.Planeswalker);
        expect(planeswalker.loyalty).toBeDefined();
      });
    });
  });

  describe('Cards with Triggered Abilities', () => {
    it('should have at least 5 creatures with triggered abilities', () => {
      expect(sampleCreaturesWithTriggers.length).toBeGreaterThanOrEqual(5);
    });

    it('should have creatures with ETB triggers', () => {
      const etbCreatures = sampleCreaturesWithTriggers.filter(creature =>
        creature.triggeredAbilities?.some(
          ability => ability.trigger === TriggerCondition.EntersBattlefield
        )
      );
      expect(etbCreatures.length).toBeGreaterThan(0);
    });

    it('should have creatures with death triggers', () => {
      const deathCreatures = sampleCreaturesWithTriggers.filter(creature =>
        creature.triggeredAbilities?.some(
          ability => ability.trigger === TriggerCondition.Dies
        )
      );
      expect(deathCreatures.length).toBeGreaterThan(0);
    });

    it('should have creatures with attack triggers', () => {
      const attackCreatures = sampleCreaturesWithTriggers.filter(creature =>
        creature.triggeredAbilities?.some(
          ability => ability.trigger === TriggerCondition.Attacks
        )
      );
      expect(attackCreatures.length).toBeGreaterThan(0);
    });

    it('should have creatures with LTB triggers', () => {
      const ltbCreatures = sampleCreaturesWithTriggers.filter(creature =>
        creature.triggeredAbilities?.some(
          ability => ability.trigger === TriggerCondition.LeavesBattlefield
        )
      );
      expect(ltbCreatures.length).toBeGreaterThan(0);
    });

    describe('Mulldrifter', () => {
      const mulldrifter = sampleCreaturesWithTriggers.find(c => c.id === 'mulldrifter');

      it('should exist', () => {
        expect(mulldrifter).toBeDefined();
      });

      it('should have Flying and Evoke keywords', () => {
        expect(mulldrifter?.keywords).toContain(KeywordAbility.Flying);
        expect(mulldrifter?.keywords).toContain(KeywordAbility.Evoke);
      });

      it('should have ETB draw trigger', () => {
        const etbTrigger = mulldrifter?.triggeredAbilities?.find(
          a => a.trigger === TriggerCondition.EntersBattlefield
        );
        expect(etbTrigger).toBeDefined();
        expect(etbTrigger?.effects[0].value).toBe(2);
      });
    });

    describe('Solemn Simulacrum', () => {
      const solemn = sampleCreaturesWithTriggers.find(c => c.id === 'solemn-simulacrum');

      it('should exist', () => {
        expect(solemn).toBeDefined();
      });

      it('should have both ETB and death triggers', () => {
        expect(solemn?.triggeredAbilities?.length).toBe(2);
        
        const etbTrigger = solemn?.triggeredAbilities?.find(
          a => a.trigger === TriggerCondition.EntersBattlefield
        );
        const deathTrigger = solemn?.triggeredAbilities?.find(
          a => a.trigger === TriggerCondition.Dies
        );
        
        expect(etbTrigger).toBeDefined();
        expect(deathTrigger).toBeDefined();
      });

      it('should have optional triggers', () => {
        solemn?.triggeredAbilities?.forEach(ability => {
          expect(ability.optional).toBe(true);
        });
      });
    });
  });

  describe('Cards with Static Abilities', () => {
    it('should have creatures with lord effects', () => {
      expect(sampleCreaturesWithStaticAbilities.length).toBeGreaterThan(0);
    });

    describe('Lord of Atlantis', () => {
      const lordOfAtlantis = sampleCreaturesWithStaticAbilities.find(
        c => c.id === 'lord-of-atlantis'
      );

      it('should exist', () => {
        expect(lordOfAtlantis).toBeDefined();
      });

      it('should have a static ability', () => {
        expect(lordOfAtlantis?.staticAbilities?.length).toBeGreaterThan(0);
      });

      it('should grant +1/+1 to other Merfolk', () => {
        const staticAbility = lordOfAtlantis?.staticAbilities?.[0];
        expect(staticAbility?.text).toContain('Merfolk');
        expect(staticAbility?.text).toContain('+1/+1');
      });
    });

    describe('Goblin Chieftain', () => {
      const chieftain = sampleCreaturesWithStaticAbilities.find(
        c => c.id === 'goblin-chieftain'
      );

      it('should exist', () => {
        expect(chieftain).toBeDefined();
      });

      it('should have Haste keyword', () => {
        expect(chieftain?.keywords).toContain(KeywordAbility.Haste);
      });

      it('should grant haste to other Goblins', () => {
        const staticAbility = chieftain?.staticAbilities?.[0];
        expect(staticAbility?.text).toContain('Goblin');
        expect(staticAbility?.text).toContain('haste');
      });
    });
  });

  describe('Cards with Activated Abilities', () => {
    it('should have creatures with activated abilities', () => {
      expect(sampleCreaturesWithActivated.length).toBeGreaterThan(0);
    });

    describe('Steel Overseer', () => {
      const overseer = sampleCreaturesWithActivated.find(c => c.id === 'steel-overseer');

      it('should exist', () => {
        expect(overseer).toBeDefined();
      });

      it('should have tap ability', () => {
        const ability = overseer?.activatedAbilities?.[0];
        expect(ability?.cost.components).toContainEqual({ type: 'tap' });
      });
    });

    describe('Walking Ballista', () => {
      const ballista = sampleCreaturesWithActivated.find(c => c.id === 'walking-ballista');

      it('should exist', () => {
        expect(ballista).toBeDefined();
      });

      it('should have two activated abilities', () => {
        expect(ballista?.activatedAbilities?.length).toBe(2);
      });

      it('should have counter removal ability at instant speed', () => {
        const pingAbility = ballista?.activatedAbilities?.find(
          a => a.id === 'ballista-ping'
        );
        expect(pingAbility?.timing).toBe('instant');
      });
    });
  });

  describe('Enchantments', () => {
    describe('Rhystic Study', () => {
      const rhystic = sampleEnchantments.find(c => c.id === 'rhystic-study');

      it('should exist', () => {
        expect(rhystic).toBeDefined();
      });

      it('should trigger on opponent spell cast', () => {
        const trigger = rhystic?.triggeredAbilities?.[0];
        expect(trigger?.trigger).toBe(TriggerCondition.SpellCast);
        expect(trigger?.triggerSource?.controller).toBe('opponent');
      });
    });

    describe('Phyrexian Arena', () => {
      const arena = sampleEnchantments.find(c => c.id === 'phyrexian-arena');

      it('should exist', () => {
        expect(arena).toBeDefined();
      });

      it('should trigger on upkeep', () => {
        const trigger = arena?.triggeredAbilities?.[0];
        expect(trigger?.trigger).toBe(TriggerCondition.BeginningOfUpkeep);
      });

      it('should have both draw and life loss effects', () => {
        const trigger = arena?.triggeredAbilities?.[0];
        expect(trigger?.effects?.length).toBe(2);
      });
    });
  });

  describe('Planeswalkers', () => {
    describe('Jace, the Mind Sculptor', () => {
      const jace = samplePlaneswalkers.find(c => c.id === 'jace-the-mind-sculptor');

      it('should exist', () => {
        expect(jace).toBeDefined();
      });

      it('should have starting loyalty of 3', () => {
        expect(jace?.loyalty).toBe(3);
      });

      it('should have Jace subtype', () => {
        expect(jace?.subtypes).toContain('Jace');
      });

      it('should have multiple abilities', () => {
        expect(jace?.activatedAbilities?.length).toBeGreaterThanOrEqual(3);
      });
    });
  });

  describe('Helper Functions', () => {
    describe('getCardById', () => {
      it('should find cards by id', () => {
        const card = getCardById('serra-angel');
        expect(card).toBeDefined();
        expect(card?.name).toBe('Serra Angel');
      });

      it('should return undefined for non-existent id', () => {
        const card = getCardById('nonexistent-card');
        expect(card).toBeUndefined();
      });
    });

    describe('getCreatureCards', () => {
      it('should return all creatures including those with abilities', () => {
        const creatures = getCreatureCards();
        expect(creatures.length).toBeGreaterThan(sampleCreatures.length);
      });
    });

    describe('getCardsByType', () => {
      it('should filter cards by type', () => {
        const creatures = getCardsByType(CardType.Creature);
        creatures.forEach(card => {
          expect(card.types).toContain(CardType.Creature);
        });
      });

      it('should return instants', () => {
        const instants = getCardsByType(CardType.Instant);
        expect(instants.length).toBeGreaterThan(0);
      });
    });

    describe('getCardsByColor', () => {
      it('should filter cards by color', () => {
        const blueCards = getCardsByColor(ManaColor.Blue);
        blueCards.forEach(card => {
          expect(card.colorIdentity.has(ManaColor.Blue)).toBe(true);
        });
      });
    });

    describe('getCardsByRarity', () => {
      it('should filter cards by rarity', () => {
        const rares = getCardsByRarity(Rarity.Rare);
        rares.forEach(card => {
          expect(card.rarity).toBe(Rarity.Rare);
        });
      });
    });
  });

  describe('Combined Sample Cards', () => {
    it('should have more than 30 total cards', () => {
      expect(sampleCards.length).toBeGreaterThan(30);
    });

    it('should include all card types', () => {
      const types = new Set<CardType>();
      sampleCards.forEach(card => {
        card.types.forEach(type => types.add(type));
      });

      expect(types.has(CardType.Creature)).toBe(true);
      expect(types.has(CardType.Instant)).toBe(true);
      expect(types.has(CardType.Sorcery)).toBe(true);
      expect(types.has(CardType.Land)).toBe(true);
      expect(types.has(CardType.Artifact)).toBe(true);
      expect(types.has(CardType.Enchantment)).toBe(true);
      expect(types.has(CardType.Planeswalker)).toBe(true);
    });

    it('should include cards of all colors', () => {
      const colors = new Set<ManaColor>();
      sampleCards.forEach(card => {
        card.colorIdentity.forEach(color => colors.add(color));
      });

      expect(colors.has(ManaColor.White)).toBe(true);
      expect(colors.has(ManaColor.Blue)).toBe(true);
      expect(colors.has(ManaColor.Black)).toBe(true);
      expect(colors.has(ManaColor.Red)).toBe(true);
      expect(colors.has(ManaColor.Green)).toBe(true);
    });

    it('should include cards of different rarities', () => {
      const rarities = new Set<Rarity>();
      sampleCards.forEach(card => {
        rarities.add(card.rarity);
      });

      expect(rarities.has(Rarity.Common)).toBe(true);
      expect(rarities.has(Rarity.Uncommon)).toBe(true);
      expect(rarities.has(Rarity.Rare)).toBe(true);
      expect(rarities.has(Rarity.Mythic)).toBe(true);
    });
  });
});
