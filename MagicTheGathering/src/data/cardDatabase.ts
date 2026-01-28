import { CardType, Rarity } from '../types/card';
import { ManaColor } from '../types/mana';
import { AnyCard, sampleCards } from './sampleCards';

export interface CardFilter {
  types?: CardType[];
  colors?: ManaColor[];
  rarity?: Rarity[];
  cmcMin?: number;
  cmcMax?: number;
  text?: string;
  name?: string;
}

class CardDatabase {
  private cards: Map<string, AnyCard> = new Map();
  
  constructor() {
    this.loadCards(sampleCards);
  }
  
  loadCards(cards: AnyCard[]): void {
    for (const card of cards) {
      this.cards.set(card.id, card);
    }
  }
  
  getCard(id: string): AnyCard | undefined {
    return this.cards.get(id);
  }
  
  getAllCards(): AnyCard[] {
    return Array.from(this.cards.values());
  }
  
  searchCards(query: string): AnyCard[] {
    const lowerQuery = query.toLowerCase();
    return this.getAllCards().filter((card) =>
      card.name.toLowerCase().includes(lowerQuery) ||
      card.text?.toLowerCase().includes(lowerQuery)
    );
  }
  
  filterCards(filter: CardFilter): AnyCard[] {
    return this.getAllCards().filter((card) => {
      if (filter.types && !filter.types.some((t) => card.types.includes(t))) {
        return false;
      }
      if (filter.colors && !filter.colors.some((c) => card.colorIdentity.has(c))) {
        return false;
      }
      if (filter.rarity && !filter.rarity.includes(card.rarity)) {
        return false;
      }
      if (filter.name && !card.name.toLowerCase().includes(filter.name.toLowerCase())) {
        return false;
      }
      if (filter.text && !card.text?.toLowerCase().includes(filter.text.toLowerCase())) {
        return false;
      }
      
      const cmc = card.manaCost?.convertedManaCost ?? 0;
      if (filter.cmcMin !== undefined && cmc < filter.cmcMin) {
        return false;
      }
      if (filter.cmcMax !== undefined && cmc > filter.cmcMax) {
        return false;
      }
      
      return true;
    });
  }
  
  getByType(type: CardType): AnyCard[] {
    return this.getAllCards().filter((card) => card.types.includes(type));
  }
  
  getByColor(colors: ManaColor[]): AnyCard[] {
    return this.getAllCards().filter((card) =>
      colors.some((color) => card.colorIdentity.has(color))
    );
  }
  
  getByRarity(rarity: Rarity): AnyCard[] {
    return this.getAllCards().filter((card) => card.rarity === rarity);
  }
}

export const cardDatabase = new CardDatabase();
