import { CardInstance, CardType, Phase, Step } from '../types';
import { useGameStore } from '../store/gameStore';
import { usePlayerStore } from '../store/playerStore';
import { useBattlefieldStore } from '../store/battlefieldStore';

export interface BotDecision {
  action: 'play_land' | 'cast_creature' | 'cast_spell' | 'attack' | 'block' | 'pass';
  cardId?: string;
  targets?: string[];
}

/**
 * Basic Bot AI for MTG
 * Makes simple decisions based on game state
 */
export class BasicBot {
  private botId: string;
  private opponentId: string;

  constructor(botId: string, opponentId: string) {
    this.botId = botId;
    this.opponentId = opponentId;
  }

  /**
   * Main decision making method - called on bot's turn
   */
  makeDecision(): BotDecision | null {
    const gameStore = useGameStore.getState();
    const playerStore = usePlayerStore.getState();
    const bot = playerStore.getPlayer(this.botId);

    if (!bot || gameStore.priorityPlayerId !== this.botId) {
      return null;
    }

    // Different behavior based on phase
    switch (gameStore.phase) {
      case Phase.Beginning:
        return this.handleBeginningPhase();

      case Phase.PrecombatMain:
        return this.handleMainPhase();

      case Phase.Combat:
        return this.handleCombatPhase();

      case Phase.PostcombatMain:
        return this.handleMainPhase();

      default:
        return { action: 'pass' };
    }
  }

  /**
   * Handle beginning phase - just pass
   */
  private handleBeginningPhase(): BotDecision | null {
    return { action: 'pass' };
  }

  /**
   * Handle main phase - play lands and cast spells
   */
  private handleMainPhase(): BotDecision | null {
    const playerStore = usePlayerStore.getState();
    const bot = playerStore.getPlayer(this.botId);

    if (!bot) return { action: 'pass' };

    // Priority 1: Play a land if we haven't this turn and have one in hand
    if (!bot.hasPlayedLandThisTurn) {
      const landInHand = bot.hand.find(card =>
        card.card.types.includes(CardType.Land)
      );

      if (landInHand) {
        return {
          action: 'play_land',
          cardId: landInHand.instanceId,
        };
      }
    }

    // Priority 2: Cast creatures (simplified - just check if we have mana)
    const creatureInHand = bot.hand.find(card => {
      if (!card.card.types.includes(CardType.Creature)) return false;
      // Simple check: if we have untapped lands, we can play something
      const untappedLands = bot.battlefield.filter(c =>
        c.card.types.includes(CardType.Land) && !c.isTapped
      );
      const manaCost = card.card.manaCost?.convertedManaCost ?? 0;
      return untappedLands.length >= manaCost;
    });

    if (creatureInHand) {
      return {
        action: 'cast_creature',
        cardId: creatureInHand.instanceId,
      };
    }

    return { action: 'pass' };
  }

  /**
   * Handle combat phase - attack with creatures
   */
  private handleCombatPhase(): BotDecision | null {
    const gameStore = useGameStore.getState();
    const playerStore = usePlayerStore.getState();

    // Only attack during declare attackers step
    if (gameStore.step !== Step.DeclareAttackers) {
      return { action: 'pass' };
    }

    const bot = playerStore.getPlayer(this.botId);
    if (!bot) return { action: 'pass' };

    // Get untapped creatures without summoning sickness or with haste
    const untappedCreatures = bot.battlefield.filter(card =>
      card.card.types.includes(CardType.Creature) &&
      !card.isTapped &&
      !card.summoningSickness
    );

    // Attack with all available creatures (basic strategy)
    if (untappedCreatures.length > 0) {
      return {
        action: 'attack',
        targets: untappedCreatures.map(c => c.instanceId),
      };
    }

    return { action: 'pass' };
  }

  /**
   * Decide which creatures to block with
   */
  decideBlockers(attackers: CardInstance[]): Map<string, string> {
    const playerStore = usePlayerStore.getState();
    const bot = playerStore.getPlayer(this.botId);

    if (!bot) return new Map();

    const untappedCreatures = bot.battlefield.filter(card =>
      card.card.types.includes(CardType.Creature) && !card.isTapped
    );

    const blocks = new Map<string, string>();

    // Simple blocking strategy: block with smallest creature that can survive
    attackers.forEach((attacker, index) => {
      if (index < untappedCreatures.length) {
        const blocker = untappedCreatures[index];
        const attackerPower = (attacker.card as any).power || 0;
        const blockerToughness = (blocker.card as any).toughness || 0;

        // Only block if we won't die
        if (attackerPower < blockerToughness) {
          blocks.set(attacker.instanceId, blocker.instanceId);
        }
      }
    });

    return blocks;
  }

  /**
   * Execute the bot's decision
   */
  executeDecision(decision: BotDecision): void {
    const playerStore = usePlayerStore.getState();
    const battlefieldStore = useBattlefieldStore.getState();
    const gameStore = useGameStore.getState();
    const bot = playerStore.getPlayer(this.botId);

    if (!bot || !decision) return;

    switch (decision.action) {
      case 'play_land':
        if (decision.cardId) {
          const landIndex = bot.hand.findIndex(c => c.instanceId === decision.cardId);
          if (landIndex >= 0) {
            const land = bot.hand.splice(landIndex, 1)[0];
            bot.battlefield.push(land);
            bot.hasPlayedLandThisTurn = true;
            bot.landsPlayedThisTurn++;
          }
        }
        break;

      case 'cast_creature':
        if (decision.cardId) {
          const creatureIndex = bot.hand.findIndex(c => c.instanceId === decision.cardId);
          if (creatureIndex >= 0) {
            const creature = bot.hand.splice(creatureIndex, 1)[0];
            creature.controllerId = this.botId;
            bot.battlefield.push(creature);
          }
        }
        break;

      case 'attack':
        if (decision.targets) {
          // Declare attackers by tapping them
          decision.targets.forEach(cardId => {
            const creature = bot.battlefield.find(c => c.instanceId === cardId);
            if (creature) {
              creature.isTapped = true;
            }
          });
        }
        break;

      case 'pass':
        // Just pass priority
        break;
    }

    // Pass priority to opponent
    gameStore.passPriority(this.opponentId);
  }

  /**
   * Main bot loop - call this when it's the bot's turn
   */
  takeTurn(): void {
    let decision = this.makeDecision();

    while (decision && decision.action !== 'pass') {
      this.executeDecision(decision);
      decision = this.makeDecision();
    }

    // Always pass at the end
    const gameStore = useGameStore.getState();
    gameStore.passPriority(this.opponentId);
  }
}

/**
 * Hook to use the bot in components
 */
export function useBot(botId: string, opponentId: string): BasicBot {
  return new BasicBot(botId, opponentId);
}

export default BasicBot;
