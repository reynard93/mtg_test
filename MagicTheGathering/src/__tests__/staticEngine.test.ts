import {
  registerStaticAbility,
  unregisterStaticAbility,
  getActiveStaticEffects,
  applyStaticEffects,
  getModifiedPower,
  getModifiedToughness,
  hasKeywordAbility,
  getAllKeywords,
  canCreatureAttack,
  shouldTapOnAttack,
  canCreatureBlock,
  canBeTargetedByOpponent,
  canBeDestroyed,
  getDamageModifiers,
  getLethalDamageAmount,
  getMinimumBlockers,
  createLordAbility,
  createGrantKeywordAbility,
  clearRegisteredAbilities,
  getRegisteredAbilityCount,
  CardModifications,
  GameStateSnapshot,
} from '../cards/abilities/staticEngine';
import { CardInstance, CardType, Rarity, CreatureCard } from '../types/card';
import { KeywordAbility, AbilityType, EffectType, EffectDuration, TargetType } from '../types/abilities';
import { ManaColor } from '../types/mana';

function createTestCreature(
  id: string,
  power: number,
  toughness: number,
  keywords: KeywordAbility[] = []
): CardInstance {
  const card: CreatureCard = {
    id,
    name: `Test Creature ${id}`,
    manaCost: { symbols: [], convertedManaCost: 0 },
    colorIdentity: new Set([ManaColor.White]),
    types: [CardType.Creature],
    supertypes: [],
    subtypes: ['Human'],
    text: '',
    flavorText: null,
    rarity: Rarity.Common,
    power,
    toughness,
    keywords,
  };

  return {
    instanceId: `instance-${id}`,
    card,
    controllerId: 'player-1',
    ownerId: 'player-1',
    isTapped: false,
    isFlipped: false,
    isFaceDown: false,
    isPhasedOut: false,
    counters: [],
    attachedTo: null,
    attachments: [],
    damage: 0,
    markedDamage: 0,
    summoningSickness: false,
    isToken: false,
    isCommander: false,
    modifiedPower: null,
    modifiedToughness: null,
  };
}

describe('StaticEngine', () => {
  beforeEach(() => {
    clearRegisteredAbilities();
  });

  describe('registerStaticAbility', () => {
    it('should register a static ability', () => {
      const ability = createLordAbility('card-1', 'player-1');
      registerStaticAbility('card-1', ability);
      
      expect(getRegisteredAbilityCount()).toBe(1);
    });

    it('should register multiple abilities for the same card', () => {
      const ability1 = createLordAbility('card-1', 'player-1');
      const ability2 = createGrantKeywordAbility('card-1', KeywordAbility.Flying);
      
      registerStaticAbility('card-1', ability1);
      registerStaticAbility('card-1', ability2);
      
      expect(getRegisteredAbilityCount()).toBe(2);
    });
  });

  describe('unregisterStaticAbility', () => {
    it('should unregister all abilities for a card', () => {
      const ability = createLordAbility('card-1', 'player-1');
      registerStaticAbility('card-1', ability);
      
      unregisterStaticAbility('card-1');
      
      expect(getRegisteredAbilityCount()).toBe(0);
    });
  });

  describe('getActiveStaticEffects', () => {
    it('should return all active effects sorted by layer', () => {
      const lordAbility = createLordAbility('card-1', 'player-1');
      const grantAbility = createGrantKeywordAbility('card-2', KeywordAbility.Flying);
      
      registerStaticAbility('card-1', lordAbility);
      registerStaticAbility('card-2', grantAbility);
      
      const effects = getActiveStaticEffects();
      
      expect(effects).toHaveLength(2);
      // Grant ability (layer 6) should be sorted before power/toughness (layer 7.3)
      expect(effects[0].layer).toBeLessThanOrEqual(effects[1].layer);
    });
  });

  describe('hasKeywordAbility', () => {
    it('should return true if card has keyword', () => {
      const creature = createTestCreature('flying-creature', 2, 2, [KeywordAbility.Flying]);
      
      expect(hasKeywordAbility(creature, KeywordAbility.Flying)).toBe(true);
    });

    it('should return false if card does not have keyword', () => {
      const creature = createTestCreature('basic-creature', 2, 2);
      
      expect(hasKeywordAbility(creature, KeywordAbility.Flying)).toBe(false);
    });

    it('should include granted abilities from modifications', () => {
      const creature = createTestCreature('basic-creature', 2, 2);
      const modifications: CardModifications = {
        powerModifier: 0,
        toughnessModifier: 0,
        addedAbilities: [KeywordAbility.Flying],
        removedAbilities: [],
        addedTypes: [],
        removedTypes: [],
        addedColors: [],
        removedColors: [],
      };
      
      expect(hasKeywordAbility(creature, KeywordAbility.Flying, modifications)).toBe(true);
    });
  });

  describe('canCreatureAttack', () => {
    it('should allow untapped creature to attack', () => {
      const creature = createTestCreature('attacker', 2, 2);
      
      const result = canCreatureAttack(creature);
      
      expect(result.canAttack).toBe(true);
    });

    it('should not allow tapped creature to attack', () => {
      const creature = createTestCreature('tapped-attacker', 2, 2);
      creature.isTapped = true;
      
      const result = canCreatureAttack(creature);
      
      expect(result.canAttack).toBe(false);
      expect(result.reason).toContain('tapped');
    });

    it('should not allow creature with defender to attack', () => {
      const creature = createTestCreature('defender', 0, 4, [KeywordAbility.Defender]);
      
      const result = canCreatureAttack(creature);
      
      expect(result.canAttack).toBe(false);
      expect(result.reason).toContain('Defender');
    });

    it('should not allow creature with summoning sickness without haste', () => {
      const creature = createTestCreature('sick-creature', 2, 2);
      creature.summoningSickness = true;
      
      const result = canCreatureAttack(creature);
      
      expect(result.canAttack).toBe(false);
      expect(result.reason).toContain('summoning sickness');
    });

    it('should allow creature with haste despite summoning sickness', () => {
      const creature = createTestCreature('haste-creature', 2, 2, [KeywordAbility.Haste]);
      creature.summoningSickness = true;
      
      const result = canCreatureAttack(creature);
      
      expect(result.canAttack).toBe(true);
    });
  });

  describe('shouldTapOnAttack', () => {
    it('should return true for creature without vigilance', () => {
      const creature = createTestCreature('regular', 2, 2);
      
      expect(shouldTapOnAttack(creature)).toBe(true);
    });

    it('should return false for creature with vigilance', () => {
      const creature = createTestCreature('vigilant', 2, 2, [KeywordAbility.Vigilance]);
      
      expect(shouldTapOnAttack(creature)).toBe(false);
    });
  });

  describe('canCreatureBlock', () => {
    it('should allow ground creature to block ground attacker', () => {
      const blocker = createTestCreature('blocker', 2, 2);
      const attacker = createTestCreature('attacker', 3, 3);
      
      const result = canCreatureBlock(blocker, attacker);
      
      expect(result.canBlock).toBe(true);
    });

    it('should not allow ground creature to block flying attacker', () => {
      const blocker = createTestCreature('ground-blocker', 2, 2);
      const attacker = createTestCreature('flying-attacker', 3, 3, [KeywordAbility.Flying]);
      
      const result = canCreatureBlock(blocker, attacker);
      
      expect(result.canBlock).toBe(false);
      expect(result.reason).toContain('Flying');
    });

    it('should allow flying creature to block flying attacker', () => {
      const blocker = createTestCreature('flying-blocker', 2, 2, [KeywordAbility.Flying]);
      const attacker = createTestCreature('flying-attacker', 3, 3, [KeywordAbility.Flying]);
      
      const result = canCreatureBlock(blocker, attacker);
      
      expect(result.canBlock).toBe(true);
    });

    it('should allow reach creature to block flying attacker', () => {
      const blocker = createTestCreature('reach-blocker', 2, 2, [KeywordAbility.Reach]);
      const attacker = createTestCreature('flying-attacker', 3, 3, [KeywordAbility.Flying]);
      
      const result = canCreatureBlock(blocker, attacker);
      
      expect(result.canBlock).toBe(true);
    });

    it('should not allow tapped creature to block', () => {
      const blocker = createTestCreature('tapped-blocker', 2, 2);
      blocker.isTapped = true;
      const attacker = createTestCreature('attacker', 3, 3);
      
      const result = canCreatureBlock(blocker, attacker);
      
      expect(result.canBlock).toBe(false);
      expect(result.reason).toContain('tapped');
    });
  });

  describe('canBeTargetedByOpponent', () => {
    it('should allow targeting normal creature', () => {
      const creature = createTestCreature('normal', 2, 2);
      
      const result = canBeTargetedByOpponent(creature);
      
      expect(result.canTarget).toBe(true);
    });

    it('should not allow targeting creature with hexproof', () => {
      const creature = createTestCreature('hexproof', 2, 2, [KeywordAbility.Hexproof]);
      
      const result = canBeTargetedByOpponent(creature);
      
      expect(result.canTarget).toBe(false);
      expect(result.reason).toContain('Hexproof');
    });

    it('should not allow targeting creature with shroud', () => {
      const creature = createTestCreature('shroud', 2, 2, [KeywordAbility.Shroud]);
      
      const result = canBeTargetedByOpponent(creature);
      
      expect(result.canTarget).toBe(false);
      expect(result.reason).toContain('Shroud');
    });
  });

  describe('canBeDestroyed', () => {
    it('should allow destroying normal creature', () => {
      const creature = createTestCreature('normal', 2, 2);
      
      const result = canBeDestroyed(creature);
      
      expect(result.canDestroy).toBe(true);
    });

    it('should not allow destroying indestructible creature', () => {
      const creature = createTestCreature('indestructible', 2, 2, [KeywordAbility.Indestructible]);
      
      const result = canBeDestroyed(creature);
      
      expect(result.canDestroy).toBe(false);
      expect(result.reason).toContain('Indestructible');
    });
  });

  describe('getDamageModifiers', () => {
    it('should return correct modifiers for creature with combat keywords', () => {
      const creature = createTestCreature('keywords', 2, 2, [
        KeywordAbility.Deathtouch,
        KeywordAbility.Lifelink,
        KeywordAbility.Trample,
      ]);
      
      const modifiers = getDamageModifiers(creature);
      
      expect(modifiers.isDeathtouch).toBe(true);
      expect(modifiers.isLifelink).toBe(true);
      expect(modifiers.isTrample).toBe(true);
      expect(modifiers.isFirstStrike).toBe(false);
    });
  });

  describe('getLethalDamageAmount', () => {
    it('should return 1 for attacker with deathtouch', () => {
      const attacker = createTestCreature('deathtouch', 1, 1, [KeywordAbility.Deathtouch]);
      const target = createTestCreature('target', 2, 5);
      
      const lethal = getLethalDamageAmount(target, attacker);
      
      expect(lethal).toBe(1);
    });

    it('should return toughness for normal attacker', () => {
      const attacker = createTestCreature('normal', 4, 4);
      const target = createTestCreature('target', 2, 5);
      
      const lethal = getLethalDamageAmount(target, attacker);
      
      expect(lethal).toBe(5);
    });

    it('should account for existing damage', () => {
      const attacker = createTestCreature('normal', 4, 4);
      const target = createTestCreature('damaged', 2, 5);
      target.damage = 2;
      
      const lethal = getLethalDamageAmount(target, attacker);
      
      expect(lethal).toBe(3);
    });
  });

  describe('getMinimumBlockers', () => {
    it('should return 1 for normal creature', () => {
      const attacker = createTestCreature('normal', 3, 3);
      
      expect(getMinimumBlockers(attacker)).toBe(1);
    });

    it('should return 2 for creature with menace', () => {
      const attacker = createTestCreature('menace', 3, 3, [KeywordAbility.Menace]);
      
      expect(getMinimumBlockers(attacker)).toBe(2);
    });
  });

  describe('getModifiedPower', () => {
    it('should return base power without modifications', () => {
      const creature = createTestCreature('base', 3, 4);
      
      expect(getModifiedPower(creature)).toBe(3);
    });

    it('should apply power modifier', () => {
      const creature = createTestCreature('modified', 3, 4);
      const modifications: CardModifications = {
        powerModifier: 2,
        toughnessModifier: 0,
        addedAbilities: [],
        removedAbilities: [],
        addedTypes: [],
        removedTypes: [],
        addedColors: [],
        removedColors: [],
      };
      
      expect(getModifiedPower(creature, modifications)).toBe(5);
    });

    it('should account for +1/+1 counters', () => {
      const creature = createTestCreature('counters', 3, 4);
      creature.counters = [{ type: '+1/+1' as any, amount: 2 }];
      
      expect(getModifiedPower(creature)).toBe(5);
    });
  });

  describe('getModifiedToughness', () => {
    it('should return base toughness without modifications', () => {
      const creature = createTestCreature('base', 3, 4);
      
      expect(getModifiedToughness(creature)).toBe(4);
    });

    it('should apply toughness modifier', () => {
      const creature = createTestCreature('modified', 3, 4);
      const modifications: CardModifications = {
        powerModifier: 0,
        toughnessModifier: 3,
        addedAbilities: [],
        removedAbilities: [],
        addedTypes: [],
        removedTypes: [],
        addedColors: [],
        removedColors: [],
      };
      
      expect(getModifiedToughness(creature, modifications)).toBe(7);
    });
  });
});
