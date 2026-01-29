import {
  TriggeredAbilitiesEngine,
  triggeredAbilitiesEngine,
  GameEvent,
  TriggeredAbilityInstance,
  createETBTrigger,
  createDeathTrigger,
  createAttackTrigger,
  createUpkeepTrigger,
  createSpellCastTrigger,
  createLifeGainTrigger,
  createLandfallTrigger,
  createETBEvent,
  createDeathEvent,
  createAttackEvent,
  createSpellCastEvent,
  createLifeGainEvent,
  createUpkeepEvent,
} from '../cards/abilities/triggeredEngine';
import { TriggerCondition, AbilityType, EffectType, TriggeredAbility } from '../types/abilities';
import { CardType } from '../types/card';

describe('TriggeredAbilitiesEngine', () => {
  let engine: TriggeredAbilitiesEngine;

  beforeEach(() => {
    engine = new TriggeredAbilitiesEngine();
  });

  afterEach(() => {
    engine.clear();
  });

  describe('registerTrigger', () => {
    it('should register a trigger', () => {
      const trigger: TriggeredAbility = {
        id: 'etb-trigger-1',
        sourceCardId: 'card-1',
        text: 'When this enters the battlefield, draw a card',
        type: AbilityType.Triggered,
        trigger: TriggerCondition.EntersBattlefield,
        effects: [{ type: EffectType.DrawCards, value: 1 }],
      };

      engine.registerTrigger('card-1', trigger, 'player-1');

      expect(engine.getTriggerCount()).toBe(1);
      expect(engine.hasTriggersForCondition(TriggerCondition.EntersBattlefield)).toBe(true);
    });

    it('should register multiple triggers', () => {
      const trigger1: TriggeredAbility = {
        id: 'etb-trigger-1',
        sourceCardId: 'card-1',
        text: 'ETB effect',
        type: AbilityType.Triggered,
        trigger: TriggerCondition.EntersBattlefield,
        effects: [],
      };

      const trigger2: TriggeredAbility = {
        id: 'death-trigger-1',
        sourceCardId: 'card-2',
        text: 'Death effect',
        type: AbilityType.Triggered,
        trigger: TriggerCondition.Dies,
        effects: [],
      };

      engine.registerTrigger('card-1', trigger1, 'player-1');
      engine.registerTrigger('card-2', trigger2, 'player-1');

      expect(engine.getTriggerCount()).toBe(2);
    });
  });

  describe('unregisterTrigger', () => {
    it('should unregister triggers for a card', () => {
      const trigger: TriggeredAbility = {
        id: 'etb-trigger-1',
        sourceCardId: 'card-1',
        text: 'ETB effect',
        type: AbilityType.Triggered,
        trigger: TriggerCondition.EntersBattlefield,
        effects: [],
      };

      engine.registerTrigger('card-1', trigger, 'player-1');
      engine.unregisterTrigger('card-1');

      expect(engine.getTriggerCount()).toBe(0);
      expect(engine.hasTriggersForCondition(TriggerCondition.EntersBattlefield)).toBe(false);
    });
  });

  describe('checkTriggers', () => {
    it('should match triggers with matching condition', () => {
      const trigger: TriggeredAbility = {
        id: 'etb-trigger-1',
        sourceCardId: 'card-1',
        text: 'ETB effect',
        type: AbilityType.Triggered,
        trigger: TriggerCondition.EntersBattlefield,
        triggerSource: { self: true },
        effects: [{ type: EffectType.DrawCards, value: 1 }],
      };

      engine.registerTrigger('card-1', trigger, 'player-1');

      const event: GameEvent = {
        type: TriggerCondition.EntersBattlefield,
        sourceCardId: 'card-1',
        sourcePlayerId: 'player-1',
      };

      const triggered = engine.checkTriggers(event);

      expect(triggered).toHaveLength(1);
      expect(triggered[0].ability.id).toBe('etb-trigger-1');
      expect(triggered[0].sourceCardId).toBe('card-1');
    });

    it('should not match triggers with different condition', () => {
      const trigger: TriggeredAbility = {
        id: 'death-trigger-1',
        sourceCardId: 'card-1',
        text: 'Death effect',
        type: AbilityType.Triggered,
        trigger: TriggerCondition.Dies,
        effects: [],
      };

      engine.registerTrigger('card-1', trigger, 'player-1');

      const event: GameEvent = {
        type: TriggerCondition.EntersBattlefield,
        sourceCardId: 'card-1',
        sourcePlayerId: 'player-1',
      };

      const triggered = engine.checkTriggers(event);

      expect(triggered).toHaveLength(0);
    });

    it('should respect self trigger source', () => {
      const trigger: TriggeredAbility = {
        id: 'self-trigger',
        sourceCardId: 'card-1',
        text: 'When this creature enters...',
        type: AbilityType.Triggered,
        trigger: TriggerCondition.EntersBattlefield,
        triggerSource: { self: true },
        effects: [],
      };

      engine.registerTrigger('card-1', trigger, 'player-1');

      // Event from the same card - should trigger
      const matchingEvent: GameEvent = {
        type: TriggerCondition.EntersBattlefield,
        sourceCardId: 'card-1',
        sourcePlayerId: 'player-1',
      };

      // Event from different card - should not trigger
      const nonMatchingEvent: GameEvent = {
        type: TriggerCondition.EntersBattlefield,
        sourceCardId: 'card-2',
        sourcePlayerId: 'player-1',
      };

      expect(engine.checkTriggers(matchingEvent)).toHaveLength(1);
      expect(engine.checkTriggers(nonMatchingEvent)).toHaveLength(0);
    });
  });

  describe('emitEvent', () => {
    it('should return triggered abilities', () => {
      const trigger: TriggeredAbility = {
        id: 'etb-trigger',
        sourceCardId: 'card-1',
        text: 'ETB',
        type: AbilityType.Triggered,
        trigger: TriggerCondition.EntersBattlefield,
        effects: [],
      };

      engine.registerTrigger('card-1', trigger, 'player-1');

      const event: GameEvent = {
        type: TriggerCondition.EntersBattlefield,
        sourceCardId: 'card-1',
        sourcePlayerId: 'player-1',
      };

      const triggered = engine.emitEvent(event);

      expect(triggered).toHaveLength(1);
    });

    it('should call stack adder when configured', () => {
      const mockStackAdder = jest.fn();
      engine.setStackAdder(mockStackAdder);

      const trigger: TriggeredAbility = {
        id: 'etb-trigger',
        sourceCardId: 'card-1',
        text: 'ETB',
        type: AbilityType.Triggered,
        trigger: TriggerCondition.EntersBattlefield,
        effects: [],
      };

      engine.registerTrigger('card-1', trigger, 'player-1');

      const event: GameEvent = {
        type: TriggerCondition.EntersBattlefield,
        sourceCardId: 'card-1',
        sourcePlayerId: 'player-1',
      };

      engine.emitEvent(event);

      expect(mockStackAdder).toHaveBeenCalledTimes(1);
    });
  });

  describe('getTriggersForCard', () => {
    it('should return triggers for a specific card', () => {
      const trigger1: TriggeredAbility = {
        id: 'trigger-1',
        sourceCardId: 'card-1',
        text: 'Trigger 1',
        type: AbilityType.Triggered,
        trigger: TriggerCondition.EntersBattlefield,
        effects: [],
      };

      const trigger2: TriggeredAbility = {
        id: 'trigger-2',
        sourceCardId: 'card-1',
        text: 'Trigger 2',
        type: AbilityType.Triggered,
        trigger: TriggerCondition.Dies,
        effects: [],
      };

      engine.registerTrigger('card-1', trigger1, 'player-1');
      engine.registerTrigger('card-1', trigger2, 'player-1');

      const triggers = engine.getTriggersForCard('card-1');

      expect(triggers).toHaveLength(2);
    });

    it('should return empty array for card with no triggers', () => {
      const triggers = engine.getTriggersForCard('nonexistent');

      expect(triggers).toHaveLength(0);
    });
  });
});

describe('Trigger Helper Functions', () => {
  describe('createETBTrigger', () => {
    it('should create an ETB trigger', () => {
      const trigger = createETBTrigger('card-1', [{ type: EffectType.DrawCards, value: 2 }]);

      expect(trigger.trigger).toBe(TriggerCondition.EntersBattlefield);
      expect(trigger.triggerSource?.self).toBe(true);
      expect(trigger.effects).toHaveLength(1);
    });

    it('should support optional triggers', () => {
      const trigger = createETBTrigger(
        'card-1',
        [{ type: EffectType.GainLife, value: 3 }],
        { optional: true }
      );

      expect(trigger.optional).toBe(true);
    });
  });

  describe('createDeathTrigger', () => {
    it('should create a death trigger', () => {
      const trigger = createDeathTrigger('card-1', [{ type: EffectType.CreateToken, value: 'Spirit' }]);

      expect(trigger.trigger).toBe(TriggerCondition.Dies);
      expect(trigger.triggerSource?.self).toBe(true);
    });
  });

  describe('createAttackTrigger', () => {
    it('should create an attack trigger', () => {
      const trigger = createAttackTrigger('card-1', [{ type: EffectType.DrawCards, value: 1 }]);

      expect(trigger.trigger).toBe(TriggerCondition.Attacks);
    });

    it('should create attacks alone trigger', () => {
      const trigger = createAttackTrigger(
        'card-1',
        [{ type: EffectType.ModifyPowerToughness, value: '+3/+3' }],
        { attacksAlone: true }
      );

      expect(trigger.trigger).toBe(TriggerCondition.AttacksAlone);
    });
  });

  describe('createUpkeepTrigger', () => {
    it('should create an upkeep trigger', () => {
      const trigger = createUpkeepTrigger('card-1', [{ type: EffectType.LoseLife, value: 1 }]);

      expect(trigger.trigger).toBe(TriggerCondition.BeginningOfUpkeep);
    });
  });

  describe('createSpellCastTrigger', () => {
    it('should create a spell cast trigger', () => {
      const trigger = createSpellCastTrigger('card-1', [{ type: EffectType.DrawCards, value: 1 }]);

      expect(trigger.trigger).toBe(TriggerCondition.SpellCast);
      expect(trigger.triggerSource?.controller).toBe('you');
    });

    it('should support opponent spell cast', () => {
      const trigger = createSpellCastTrigger(
        'card-1',
        [{ type: EffectType.DrawCards, value: 1 }],
        { controller: 'opponent' }
      );

      expect(trigger.triggerSource?.controller).toBe('opponent');
    });
  });

  describe('createLandfallTrigger', () => {
    it('should create a landfall trigger', () => {
      const trigger = createLandfallTrigger('card-1', [{ type: EffectType.GainLife, value: 1 }]);

      expect(trigger.trigger).toBe(TriggerCondition.LandPlayed);
      expect(trigger.text).toContain('Landfall');
    });
  });
});

describe('Event Creation Helpers', () => {
  describe('createETBEvent', () => {
    it('should create an ETB event', () => {
      const event = createETBEvent('card-1', 'player-1');

      expect(event.type).toBe(TriggerCondition.EntersBattlefield);
      expect(event.sourceCardId).toBe('card-1');
      expect(event.sourcePlayerId).toBe('player-1');
    });
  });

  describe('createDeathEvent', () => {
    it('should create a death event', () => {
      const event = createDeathEvent('card-1', 'player-1');

      expect(event.type).toBe(TriggerCondition.Dies);
    });
  });

  describe('createAttackEvent', () => {
    it('should create an attack event', () => {
      const event = createAttackEvent('attacker-1', 'player-1', 'player-2');

      expect(event.type).toBe(TriggerCondition.Attacks);
      expect(event.sourceCardId).toBe('attacker-1');
      expect(event.targetPlayerId).toBe('player-2');
    });
  });

  describe('createSpellCastEvent', () => {
    it('should create a spell cast event', () => {
      const event = createSpellCastEvent('spell-1', 'player-1', [CardType.Instant]);

      expect(event.type).toBe(TriggerCondition.SpellCast);
      expect(event.metadata?.cardTypes).toContain(CardType.Instant);
    });
  });

  describe('createLifeGainEvent', () => {
    it('should create a life gain event', () => {
      const event = createLifeGainEvent('player-1', 5);

      expect(event.type).toBe(TriggerCondition.GainsLife);
      expect(event.value).toBe(5);
    });
  });

  describe('createUpkeepEvent', () => {
    it('should create an upkeep event', () => {
      const event = createUpkeepEvent('player-1');

      expect(event.type).toBe(TriggerCondition.BeginningOfUpkeep);
      expect(event.sourcePlayerId).toBe('player-1');
    });
  });
});
