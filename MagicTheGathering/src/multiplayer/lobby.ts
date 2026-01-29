/**
 * Lobby System
 * 
 * Manages game room creation, joining, player ready state,
 * deck selection, and chat messaging.
 */

import { GameFormat, Deck } from '../types';
import { NetworkManager, getNetwork, ConnectionState } from './network';
import {
  MessageType,
  RoomState,
  RoomPlayer,
  RoomStatus,
  RoomSettings,
  CreateRoomMessage,
  JoinRoomMessage,
  LeaveRoomMessage,
  PlayerReadyMessage,
  PlayerUnreadyMessage,
  SelectDeckMessage,
  ChatMessagePayload,
  StartGameMessage,
  RoomCreatedMessage,
  RoomJoinedMessage,
  RoomLeftMessage,
  RoomUpdateMessage,
  RoomClosedMessage,
  PlayerJoinedMessage,
  PlayerLeftMessage,
  DeckSelectedMessage,
  ChatReceivedMessage,
  GameStartingMessage,
  createBaseMessage,
} from './messages';

// ============================================================================
// Types
// ============================================================================

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: number;
  isSystem: boolean;
}

export interface LobbyState {
  currentRoom: RoomState | null;
  isHost: boolean;
  isReady: boolean;
  selectedDeckId: string | null;
  chatHistory: ChatMessage[];
}

export type RoomHandler = (room: RoomState | null) => void;
export type ChatHandler = (message: ChatMessage) => void;
export type LobbyEventHandler = (event: LobbyEvent) => void;

export enum LobbyEventType {
  RoomCreated = 'room_created',
  RoomJoined = 'room_joined',
  RoomLeft = 'room_left',
  RoomClosed = 'room_closed',
  PlayerJoined = 'player_joined',
  PlayerLeft = 'player_left',
  PlayerReady = 'player_ready',
  PlayerUnready = 'player_unready',
  DeckSelected = 'deck_selected',
  GameStarting = 'game_starting',
  Error = 'error',
}

export interface LobbyEvent {
  type: LobbyEventType;
  data: Record<string, unknown>;
  timestamp: number;
}

export interface LobbyConfig {
  maxChatHistory: number;
  autoReconnect: boolean;
}

// ============================================================================
// Default Configuration
// ============================================================================

const DEFAULT_CONFIG: LobbyConfig = {
  maxChatHistory: 100,
  autoReconnect: true,
};

// ============================================================================
// Lobby Manager
// ============================================================================

export class LobbyManager {
  private config: LobbyConfig;
  private network: NetworkManager;
  private playerId: string | null = null;
  
  // State
  private currentRoom: RoomState | null = null;
  private selectedDeckId: string | null = null;
  private chatHistory: ChatMessage[] = [];
  
  // Event handlers
  private roomHandlers: Set<RoomHandler> = new Set();
  private chatHandlers: Set<ChatHandler> = new Set();
  private eventHandlers: Set<LobbyEventHandler> = new Set();
  
  // Cleanup
  private cleanupFns: Array<() => void> = [];

  constructor(config: Partial<LobbyConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.network = getNetwork();
    this.setupNetworkHandlers();
  }

  // ==========================================================================
  // Initialization
  // ==========================================================================

  private setupNetworkHandlers(): void {
    // Room creation/joining
    const cleanupCreated = this.network.onMessageType(
      MessageType.RoomCreated,
      (msg) => this.handleRoomCreated(msg as RoomCreatedMessage)
    );

    const cleanupJoined = this.network.onMessageType(
      MessageType.RoomJoined,
      (msg) => this.handleRoomJoined(msg as RoomJoinedMessage)
    );

    const cleanupLeft = this.network.onMessageType(
      MessageType.RoomLeft,
      (msg) => this.handleRoomLeft(msg as RoomLeftMessage)
    );

    const cleanupUpdate = this.network.onMessageType(
      MessageType.RoomUpdate,
      (msg) => this.handleRoomUpdate(msg as RoomUpdateMessage)
    );

    const cleanupClosed = this.network.onMessageType(
      MessageType.RoomClosed,
      (msg) => this.handleRoomClosed(msg as RoomClosedMessage)
    );

    // Player events
    const cleanupPlayerJoined = this.network.onMessageType(
      MessageType.PlayerJoined,
      (msg) => this.handlePlayerJoined(msg as PlayerJoinedMessage)
    );

    const cleanupPlayerLeft = this.network.onMessageType(
      MessageType.PlayerLeft,
      (msg) => this.handlePlayerLeft(msg as PlayerLeftMessage)
    );

    const cleanupDeckSelected = this.network.onMessageType(
      MessageType.DeckSelected,
      (msg) => this.handleDeckSelected(msg as DeckSelectedMessage)
    );

    // Chat
    const cleanupChat = this.network.onMessageType(
      MessageType.ChatReceived,
      (msg) => this.handleChatReceived(msg as ChatReceivedMessage)
    );

    // Game starting
    const cleanupGameStarting = this.network.onMessageType(
      MessageType.GameStarting,
      (msg) => this.handleGameStarting(msg as GameStartingMessage)
    );

    // Connection state
    const cleanupConnection = this.network.onConnectionChange((info) => {
      if (info.state === ConnectionState.Disconnected && this.currentRoom) {
        this.handleDisconnect();
      }
    });

    this.cleanupFns = [
      cleanupCreated,
      cleanupJoined,
      cleanupLeft,
      cleanupUpdate,
      cleanupClosed,
      cleanupPlayerJoined,
      cleanupPlayerLeft,
      cleanupDeckSelected,
      cleanupChat,
      cleanupGameStarting,
      cleanupConnection,
    ];
  }

  /**
   * Set player ID (called after authentication)
   */
  setPlayerId(playerId: string): void {
    this.playerId = playerId;
  }

  /**
   * Cleanup resources
   */
  destroy(): void {
    this.cleanupFns.forEach(fn => fn());
    this.cleanupFns = [];
    this.currentRoom = null;
    this.chatHistory = [];
  }

  // ==========================================================================
  // Room Management
  // ==========================================================================

  /**
   * Create a new game room
   */
  createRoom(settings: Partial<RoomSettings> = {}): void {
    const fullSettings: RoomSettings = {
      name: settings.name || 'Game Room',
      format: settings.format || GameFormat.Standard,
      isPrivate: settings.isPrivate ?? false,
      maxPlayers: settings.maxPlayers || 2,
      allowSpectators: settings.allowSpectators ?? false,
      timeLimit: settings.timeLimit,
      password: settings.password,
    };

    const message: CreateRoomMessage = {
      ...createBaseMessage(MessageType.CreateRoom),
      type: MessageType.CreateRoom,
      settings: fullSettings,
    };

    this.network.send(message);
  }

  /**
   * Join an existing room by code
   */
  joinRoom(roomCode: string, password?: string): void {
    const message: JoinRoomMessage = {
      ...createBaseMessage(MessageType.JoinRoom),
      type: MessageType.JoinRoom,
      roomCode,
      password,
    };

    this.network.send(message);
  }

  /**
   * Leave the current room
   */
  leaveRoom(): void {
    if (!this.currentRoom) return;

    const message: LeaveRoomMessage = {
      ...createBaseMessage(MessageType.LeaveRoom),
      type: MessageType.LeaveRoom,
      roomId: this.currentRoom.id,
    };

    this.network.send(message);
    
    // Optimistically clear room
    this.clearRoom('left');
  }

  /**
   * Get current room state
   */
  getRoom(): RoomState | null {
    return this.currentRoom;
  }

  /**
   * Check if player is host
   */
  isHost(): boolean {
    if (!this.currentRoom || !this.playerId) return false;
    return this.currentRoom.hostId === this.playerId;
  }

  // ==========================================================================
  // Ready State
  // ==========================================================================

  /**
   * Set ready state
   */
  setReady(): void {
    if (!this.currentRoom) return;

    const message: PlayerReadyMessage = {
      ...createBaseMessage(MessageType.PlayerReady),
      type: MessageType.PlayerReady,
      roomId: this.currentRoom.id,
      playerId: this.playerId || '',
    };

    this.network.send(message);
  }

  /**
   * Set unready state
   */
  setUnready(): void {
    if (!this.currentRoom) return;

    const message: PlayerUnreadyMessage = {
      ...createBaseMessage(MessageType.PlayerUnready),
      type: MessageType.PlayerUnready,
      roomId: this.currentRoom.id,
      playerId: this.playerId || '',
    };

    this.network.send(message);
  }

  /**
   * Check if current player is ready
   */
  isReady(): boolean {
    if (!this.currentRoom || !this.playerId) return false;
    const player = this.currentRoom.players.find(p => p.id === this.playerId);
    return player?.isReady ?? false;
  }

  /**
   * Check if all players are ready
   */
  allPlayersReady(): boolean {
    if (!this.currentRoom) return false;
    return this.currentRoom.players.every(p => p.isReady);
  }

  // ==========================================================================
  // Deck Selection
  // ==========================================================================

  /**
   * Select a deck for the game
   */
  selectDeck(deckId: string, deck: Deck): void {
    if (!this.currentRoom) return;

    // Create a hash for deck validation
    const deckHash = this.createDeckHash(deck);

    const message: SelectDeckMessage = {
      ...createBaseMessage(MessageType.SelectDeck),
      type: MessageType.SelectDeck,
      roomId: this.currentRoom.id,
      deckId,
      deckHash,
    };

    this.selectedDeckId = deckId;
    this.network.send(message);
  }

  /**
   * Get currently selected deck ID
   */
  getSelectedDeckId(): string | null {
    return this.selectedDeckId;
  }

  /**
   * Create a hash from deck for validation
   */
  private createDeckHash(deck: Deck): string {
    // Simple hash based on card count and format
    const cardList = [...deck.mainboard, ...deck.sideboard]
      .map(entry => `${entry.card.name}:${entry.quantity}`)
      .sort()
      .join(',');
    
    // Basic hash function
    let hash = 0;
    for (let i = 0; i < cardList.length; i++) {
      const char = cardList.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    
    return `${deck.format}_${Math.abs(hash).toString(36)}`;
  }

  // ==========================================================================
  // Chat
  // ==========================================================================

  /**
   * Send a chat message
   */
  sendChat(content: string): void {
    if (!this.currentRoom || !content.trim()) return;

    const message: ChatMessagePayload = {
      ...createBaseMessage(MessageType.ChatMessage),
      type: MessageType.ChatMessage,
      roomId: this.currentRoom.id,
      content: content.trim(),
    };

    this.network.send(message);
  }

  /**
   * Get chat history
   */
  getChatHistory(): ChatMessage[] {
    return [...this.chatHistory];
  }

  /**
   * Clear chat history
   */
  clearChat(): void {
    this.chatHistory = [];
  }

  /**
   * Add system message to chat
   */
  private addSystemMessage(content: string): void {
    const message: ChatMessage = {
      id: `system_${Date.now()}`,
      senderId: 'system',
      senderName: 'System',
      content,
      timestamp: Date.now(),
      isSystem: true,
    };

    this.addChatMessage(message);
  }

  private addChatMessage(message: ChatMessage): void {
    this.chatHistory.push(message);
    
    // Trim history if needed
    if (this.chatHistory.length > this.config.maxChatHistory) {
      this.chatHistory = this.chatHistory.slice(-this.config.maxChatHistory);
    }

    this.emitChat(message);
  }

  // ==========================================================================
  // Game Start
  // ==========================================================================

  /**
   * Start the game (host only)
   */
  startGame(): void {
    if (!this.currentRoom || !this.isHost()) return;

    const message: StartGameMessage = {
      ...createBaseMessage(MessageType.StartGame),
      type: MessageType.StartGame,
      roomId: this.currentRoom.id,
    };

    this.network.send(message);
  }

  /**
   * Check if game can be started
   */
  canStartGame(): boolean {
    if (!this.currentRoom) return false;
    if (!this.isHost()) return false;
    if (this.currentRoom.players.length < 2) return false;
    if (!this.allPlayersReady()) return false;
    return true;
  }

  // ==========================================================================
  // Message Handlers
  // ==========================================================================

  private handleRoomCreated(message: RoomCreatedMessage): void {
    this.currentRoom = message.room;
    this.chatHistory = [];
    this.selectedDeckId = null;
    
    this.addSystemMessage('Room created');
    this.emitRoom(this.currentRoom);
    this.emitEvent({
      type: LobbyEventType.RoomCreated,
      data: { room: message.room },
      timestamp: Date.now(),
    });
  }

  private handleRoomJoined(message: RoomJoinedMessage): void {
    this.currentRoom = message.room;
    this.chatHistory = [];
    this.selectedDeckId = null;
    
    this.addSystemMessage('Joined room');
    this.emitRoom(this.currentRoom);
    this.emitEvent({
      type: LobbyEventType.RoomJoined,
      data: { room: message.room },
      timestamp: Date.now(),
    });
  }

  private handleRoomLeft(message: RoomLeftMessage): void {
    if (this.currentRoom?.id === message.roomId) {
      this.clearRoom('left');
    }
  }

  private handleRoomUpdate(message: RoomUpdateMessage): void {
    if (this.currentRoom?.id === message.room.id) {
      this.currentRoom = message.room;
      this.emitRoom(this.currentRoom);
    }
  }

  private handleRoomClosed(message: RoomClosedMessage): void {
    if (this.currentRoom?.id === message.roomId) {
      this.addSystemMessage(`Room closed: ${message.reason}`);
      this.clearRoom('closed');
      this.emitEvent({
        type: LobbyEventType.RoomClosed,
        data: { reason: message.reason },
        timestamp: Date.now(),
      });
    }
  }

  private handlePlayerJoined(message: PlayerJoinedMessage): void {
    if (this.currentRoom?.id !== message.roomId) return;

    const player = message.player;
    this.currentRoom = {
      ...this.currentRoom,
      players: [...this.currentRoom.players, player],
    };

    this.addSystemMessage(`${player.name} joined the room`);
    this.emitRoom(this.currentRoom);
    this.emitEvent({
      type: LobbyEventType.PlayerJoined,
      data: { player },
      timestamp: Date.now(),
    });
  }

  private handlePlayerLeft(message: PlayerLeftMessage): void {
    if (this.currentRoom?.id !== message.roomId) return;

    const player = this.currentRoom.players.find(p => p.id === message.playerId);
    this.currentRoom = {
      ...this.currentRoom,
      players: this.currentRoom.players.filter(p => p.id !== message.playerId),
    };

    if (player) {
      this.addSystemMessage(`${player.name} left the room`);
    }
    
    this.emitRoom(this.currentRoom);
    this.emitEvent({
      type: LobbyEventType.PlayerLeft,
      data: { playerId: message.playerId, reason: message.reason },
      timestamp: Date.now(),
    });
  }

  private handleDeckSelected(message: DeckSelectedMessage): void {
    if (this.currentRoom?.id !== message.roomId) return;

    // Update player's deck info
    this.currentRoom = {
      ...this.currentRoom,
      players: this.currentRoom.players.map(p => 
        p.id === message.playerId 
          ? { ...p, deckName: message.deckName }
          : p
      ),
    };

    const player = this.currentRoom.players.find(p => p.id === message.playerId);
    if (player) {
      this.addSystemMessage(`${player.name} selected deck: ${message.deckName}`);
    }

    this.emitRoom(this.currentRoom);
    this.emitEvent({
      type: LobbyEventType.DeckSelected,
      data: { playerId: message.playerId, deckName: message.deckName, isValid: message.isValid },
      timestamp: Date.now(),
    });
  }

  private handleChatReceived(message: ChatReceivedMessage): void {
    if (this.currentRoom?.id !== message.roomId) return;

    const chatMessage: ChatMessage = {
      id: message.id,
      senderId: message.senderId,
      senderName: message.senderName,
      content: message.content,
      timestamp: message.sentAt,
      isSystem: false,
    };

    this.addChatMessage(chatMessage);
  }

  private handleGameStarting(message: GameStartingMessage): void {
    if (this.currentRoom?.id !== message.roomId) return;

    this.currentRoom = {
      ...this.currentRoom,
      status: RoomStatus.Starting,
    };

    this.addSystemMessage(`Game starting in ${message.countdown} seconds...`);
    this.emitRoom(this.currentRoom);
    this.emitEvent({
      type: LobbyEventType.GameStarting,
      data: { gameId: message.gameId, countdown: message.countdown },
      timestamp: Date.now(),
    });
  }

  private handleDisconnect(): void {
    // Keep room state for potential reconnection
    this.addSystemMessage('Connection lost...');
  }

  private clearRoom(reason: string): void {
    const room = this.currentRoom;
    this.currentRoom = null;
    this.selectedDeckId = null;
    // Keep chat history for reference
    
    this.emitRoom(null);
    if (reason === 'left') {
      this.emitEvent({
        type: LobbyEventType.RoomLeft,
        data: { roomId: room?.id },
        timestamp: Date.now(),
      });
    }
  }

  // ==========================================================================
  // Event Subscription
  // ==========================================================================

  /**
   * Subscribe to room state changes
   */
  onRoomChange(handler: RoomHandler): () => void {
    this.roomHandlers.add(handler);
    handler(this.currentRoom);
    return () => this.roomHandlers.delete(handler);
  }

  /**
   * Subscribe to chat messages
   */
  onChat(handler: ChatHandler): () => void {
    this.chatHandlers.add(handler);
    return () => this.chatHandlers.delete(handler);
  }

  /**
   * Subscribe to lobby events
   */
  onEvent(handler: LobbyEventHandler): () => void {
    this.eventHandlers.add(handler);
    return () => this.eventHandlers.delete(handler);
  }

  // ==========================================================================
  // Event Emission
  // ==========================================================================

  private emitRoom(room: RoomState | null): void {
    for (const handler of this.roomHandlers) {
      try {
        handler(room);
      } catch (error) {
        console.error('Room handler error:', error);
      }
    }
  }

  private emitChat(message: ChatMessage): void {
    for (const handler of this.chatHandlers) {
      try {
        handler(message);
      } catch (error) {
        console.error('Chat handler error:', error);
      }
    }
  }

  private emitEvent(event: LobbyEvent): void {
    for (const handler of this.eventHandlers) {
      try {
        handler(event);
      } catch (error) {
        console.error('Lobby event handler error:', error);
      }
    }
  }

  // ==========================================================================
  // Getters
  // ==========================================================================

  /**
   * Get lobby state
   */
  getState(): LobbyState {
    return {
      currentRoom: this.currentRoom,
      isHost: this.isHost(),
      isReady: this.isReady(),
      selectedDeckId: this.selectedDeckId,
      chatHistory: [...this.chatHistory],
    };
  }

  /**
   * Get players in current room
   */
  getPlayers(): RoomPlayer[] {
    return this.currentRoom?.players ?? [];
  }

  /**
   * Get opponent (in 2-player game)
   */
  getOpponent(): RoomPlayer | null {
    if (!this.currentRoom || !this.playerId) return null;
    return this.currentRoom.players.find(p => p.id !== this.playerId) ?? null;
  }
}

// ============================================================================
// Singleton Instance
// ============================================================================

let lobbyInstance: LobbyManager | null = null;

export function getLobby(): LobbyManager {
  if (!lobbyInstance) {
    lobbyInstance = new LobbyManager();
  }
  return lobbyInstance;
}

export function initLobby(config: Partial<LobbyConfig>): LobbyManager {
  lobbyInstance = new LobbyManager(config);
  return lobbyInstance;
}

export function destroyLobby(): void {
  if (lobbyInstance) {
    lobbyInstance.destroy();
    lobbyInstance = null;
  }
}
