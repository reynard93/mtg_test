import { StackItem } from '../types';

export class GameStack {
  private items: StackItem[] = [];
  
  push(item: StackItem): void {
    this.items.unshift(item);
  }
  
  pop(): StackItem | undefined {
    return this.items.shift();
  }
  
  peek(): StackItem | undefined {
    return this.items[0];
  }
  
  isEmpty(): boolean {
    return this.items.length === 0;
  }
  
  getItems(): StackItem[] {
    return [...this.items];
  }
  
  clear(): void {
    this.items = [];
  }
  
  size(): number {
    return this.items.length;
  }
  
  findByController(controllerId: string): StackItem[] {
    return this.items.filter((item) => item.controllerId === controllerId);
  }
  
  findByTarget(targetId: string): StackItem[] {
    return this.items.filter((item) => 
      item.targets?.some((t) => t.targetId === targetId)
    );
  }
  
  remove(itemId: string): StackItem | undefined {
    const index = this.items.findIndex((item) => item.id === itemId);
    if (index === -1) return undefined;
    const [removed] = this.items.splice(index, 1);
    return removed;
  }
  
  contains(itemId: string): boolean {
    return this.items.some((item) => item.id === itemId);
  }
}

export const gameStack = new GameStack();
