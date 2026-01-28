import { CardInstance, KeywordAbility, isCreature } from '../types';

export interface Attacker {
  cardId: string;
  targetId: string;
  card: CardInstance;
}

export interface Blocker {
  cardId: string;
  blockingId: string;
  card: CardInstance;
}

export interface DamageAssignment {
  source: string;
  target: string;
  amount: number;
  isFirstStrike: boolean;
  isCombatDamage: boolean;
}

export class CombatManager {
  private attackers: Map<string, Attacker> = new Map();
  private blockers: Map<string, Blocker[]> = new Map();
  private blockOrder: Map<string, string[]> = new Map();
  
  declareAttacker(card: CardInstance, targetId: string): boolean {
    if (!this.canAttack(card)) return false;
    
    this.attackers.set(card.instanceId, {
      cardId: card.instanceId,
      targetId,
      card,
    });
    return true;
  }
  
  removeAttacker(cardId: string): void {
    this.attackers.delete(cardId);
    this.blockers.delete(cardId);
    this.blockOrder.delete(cardId);
  }
  
  declareBlocker(blocker: CardInstance, attackerId: string): boolean {
    if (!this.canBlock(blocker, attackerId)) return false;
    
    const existingBlockers = this.blockers.get(attackerId) || [];
    existingBlockers.push({
      cardId: blocker.instanceId,
      blockingId: attackerId,
      card: blocker,
    });
    this.blockers.set(attackerId, existingBlockers);
    return true;
  }
  
  removeBlocker(cardId: string): void {
    for (const [attackerId, blockers] of this.blockers.entries()) {
      const filtered = blockers.filter((b) => b.cardId !== cardId);
      if (filtered.length !== blockers.length) {
        this.blockers.set(attackerId, filtered);
      }
    }
  }
  
  canAttack(card: CardInstance): boolean {
    if (card.isTapped) return false;
    if (card.summoningSickness && !this.hasKeyword(card, KeywordAbility.Haste)) return false;
    if (this.hasKeyword(card, KeywordAbility.Defender)) return false;
    return true;
  }
  
  canBlock(blocker: CardInstance, attackerId: string): boolean {
    if (blocker.isTapped) return false;
    
    const attacker = this.attackers.get(attackerId);
    if (!attacker) return false;
    
    // Flying check
    if (this.hasKeyword(attacker.card, KeywordAbility.Flying)) {
      if (!this.hasKeyword(blocker, KeywordAbility.Flying) && 
          !this.hasKeyword(blocker, KeywordAbility.Reach)) {
        return false;
      }
    }
    
    return true;
  }
  
  setBlockOrder(attackerId: string, blockerIds: string[]): void {
    this.blockOrder.set(attackerId, blockerIds);
  }
  
  getBlockersFor(attackerId: string): Blocker[] {
    return this.blockers.get(attackerId) || [];
  }
  
  getAttackers(): Attacker[] {
    return Array.from(this.attackers.values());
  }
  
  calculateDamage(): DamageAssignment[] {
    const assignments: DamageAssignment[] = [];
    
    for (const attacker of this.attackers.values()) {
      const blockers = this.blockers.get(attacker.cardId) || [];
      const hasFirstStrike = this.hasKeyword(attacker.card, KeywordAbility.FirstStrike) ||
                             this.hasKeyword(attacker.card, KeywordAbility.DoubleStrike);
      
      const attackerPower = this.getPower(attacker.card);
      
      if (blockers.length === 0) {
        // Unblocked - damage to player/planeswalker
        assignments.push({
          source: attacker.cardId,
          target: attacker.targetId,
          amount: attackerPower,
          isFirstStrike: hasFirstStrike,
          isCombatDamage: true,
        });
      } else {
        // Blocked - damage to blockers
        let remainingPower = attackerPower;
        const orderedBlockers = this.blockOrder.get(attacker.cardId) || 
                                blockers.map((b) => b.cardId);
        
        for (const blockerId of orderedBlockers) {
          const blocker = blockers.find((b) => b.cardId === blockerId);
          if (!blocker || remainingPower <= 0) continue;
          
          const toughness = this.getToughness(blocker.card);
          const damageToBlocker = this.hasKeyword(attacker.card, KeywordAbility.Trample)
            ? Math.min(remainingPower, toughness)
            : remainingPower;
          
          assignments.push({
            source: attacker.cardId,
            target: blockerId,
            amount: Math.min(remainingPower, damageToBlocker),
            isFirstStrike: hasFirstStrike,
            isCombatDamage: true,
          });
          
          remainingPower -= damageToBlocker;
        }
        
        // Trample damage
        if (remainingPower > 0 && this.hasKeyword(attacker.card, KeywordAbility.Trample)) {
          assignments.push({
            source: attacker.cardId,
            target: attacker.targetId,
            amount: remainingPower,
            isFirstStrike: hasFirstStrike,
            isCombatDamage: true,
          });
        }
        
        // Blocker damage to attacker
        for (const blocker of blockers) {
          const blockerFirstStrike = this.hasKeyword(blocker.card, KeywordAbility.FirstStrike) ||
                                     this.hasKeyword(blocker.card, KeywordAbility.DoubleStrike);
          assignments.push({
            source: blocker.cardId,
            target: attacker.cardId,
            amount: this.getPower(blocker.card),
            isFirstStrike: blockerFirstStrike,
            isCombatDamage: true,
          });
        }
      }
    }
    
    return assignments;
  }
  
  clear(): void {
    this.attackers.clear();
    this.blockers.clear();
    this.blockOrder.clear();
  }
  
  private hasKeyword(card: CardInstance, keyword: KeywordAbility): boolean {
    return card.card.keywords?.includes(keyword) || false;
  }
  
  private getPower(card: CardInstance): number {
    if (isCreature(card.card)) {
      return card.modifiedPower ?? card.card.power;
    }
    return 0;
  }
  
  private getToughness(card: CardInstance): number {
    if (isCreature(card.card)) {
      return card.modifiedToughness ?? card.card.toughness;
    }
    return 0;
  }
}

export const combatManager = new CombatManager();
