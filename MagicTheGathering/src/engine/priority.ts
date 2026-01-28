export class PriorityManager {
  private players: string[];
  private activePlayer: string;
  private priorityPlayer: string;
  private passedPlayers: Set<string> = new Set();
  
  constructor(players: string[], activePlayer: string) {
    this.players = players;
    this.activePlayer = activePlayer;
    this.priorityPlayer = activePlayer;
  }
  
  getPriorityPlayer(): string {
    return this.priorityPlayer;
  }
  
  getActivePlayer(): string {
    return this.activePlayer;
  }
  
  setActivePlayer(playerId: string): void {
    this.activePlayer = playerId;
    this.priorityPlayer = playerId;
    this.passedPlayers.clear();
  }
  
  pass(): void {
    this.passedPlayers.add(this.priorityPlayer);
    this.priorityPlayer = this.getNextPlayer(this.priorityPlayer);
  }
  
  takeAction(): void {
    this.passedPlayers.clear();
  }
  
  allPassed(): boolean {
    return this.passedPlayers.size === this.players.length;
  }
  
  reset(): void {
    this.priorityPlayer = this.activePlayer;
    this.passedPlayers.clear();
  }
  
  setPriority(playerId: string): void {
    this.priorityPlayer = playerId;
  }
  
  getNextPlayer(currentPlayer: string): string {
    const index = this.players.indexOf(currentPlayer);
    return this.players[(index + 1) % this.players.length];
  }
  
  getPlayers(): string[] {
    return [...this.players];
  }
  
  hasPriority(playerId: string): boolean {
    return this.priorityPlayer === playerId;
  }
}
