/**
 * Matchmaking System
 * 
 * Handles random opponent matching, queue management,
 * ranked/casual modes, and match acceptance/cancellation.
 */

import { Deck } from '../types';
import { NetworkManager, getNetwork, ConnectionState } from './network';
import {
  MessageType,
  QueueType,
  JoinQueueMessage,
  LeaveQueueMessage,
  MatchAcceptMessage,
  MatchDeclineMessage,
  QueueJoinedMessage,
  QueueLeftMessage,
  QueueUpdateMessage,
  MatchFoundMessage,
  MatchConfirmedMessage,
  MatchCancelledMessage,
  OpponentInfo,
  createBaseMessage,
} from './messages';

// ============================================================================
// Types
// ============================================================================

export enum MatchmakingStatus {
  Idle = 'idle',
  Searching = 'searching',
  MatchFound = 'match_found',
  Accepting = 'accepting',
  Confirmed = 'confirmed',
  Cancelled = 'cancelled',
  Error = 'error',
}

export interface QueueState {
  queueType: QueueType;
  position: number;
  estimatedWait: number;
  joinedAt: number;
}

export interface MatchState {
  matchId: string;
  opponent: OpponentInfo;
  acceptDeadline: number;
  hasAccepted: boolean;
}

export interface MatchmakingState {
  status: MatchmakingStatus;
  queue: QueueState | null;
  match: MatchState | null;
  lastError: string | null;
}

export type StatusHandler = (status: MatchmakingStatus) => void;
export type QueueHandler = (queue: QueueState | null) => void;
export type MatchHandler = (match: MatchState | null) => void;
export type MatchmakingEventHandler = (event: MatchmakingEvent) => void;

export enum MatchmakingEventType {
  QueueJoined = 'queue_joined',
  QueueLeft = 'queue_left',
  QueueUpdated = 'queue_updated',
  MatchFound = 'match_found',
  MatchAccepted = 'match_accepted',
  MatchDeclined = 'match_declined',
  MatchConfirmed = 'match_confirmed',
  MatchCancelled = 'match_cancelled',
  Error = 'error',
}

export interface MatchmakingEvent {
  type: MatchmakingEventType;
  data: Record<string, unknown>;
  timestamp: number;
}

export interface MatchmakingConfig {
  acceptTimeout: number; // Default timeout if server doesn't provide
  autoAccept: boolean;
}

// ============================================================================
// Default Configuration
// ============================================================================

const DEFAULT_CONFIG: MatchmakingConfig = {
  acceptTimeout: 30000,
  autoAccept: false,
};

// ============================================================================
// Matchmaking Manager
// ============================================================================

export class MatchmakingManager {
  private config: MatchmakingConfig;
  private network: NetworkManager;
  private playerId: string | null = null;
  
  // State
  private status: MatchmakingStatus = MatchmakingStatus.Idle;
  private queueState: QueueState | null = null;
  private matchState: MatchState | null = null;
  private lastError: string | null = null;
  private selectedDeck: { id: string; hash: string } | null = null;
  
  // Timers
  private acceptTimer: NodeJS.Timeout | null = null;
  private updateInterval: NodeJS.Timeout | null = null;
  
  // Event handlers
  private statusHandlers: Set<StatusHandler> = new Set();
  private queueHandlers: Set<QueueHandler> = new Set();
  private matchHandlers: Set<MatchHandler> = new Set();
  private eventHandlers: Set<MatchmakingEventHandler> = new Set();
  
  // Cleanup
  private cleanupFns: Array<() => void> = [];

  constructor(config: Partial<MatchmakingConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.network = getNetwork();
    this.setupNetworkHandlers();
  }

  // ==========================================================================
  // Initialization
  // ==========================================================================

  private setupNetworkHandlers(): void {
    // Queue messages
    const cleanupQueueJoined = this.network.onMessageType(
      MessageType.QueueJoined,
      (msg) => this.handleQueueJoined(msg as QueueJoinedMessage)
    );

    const cleanupQueueLeft = this.network.onMessageType(
      MessageType.QueueLeft,
      (msg) => this.handleQueueLeft(msg as QueueLeftMessage)
    );

    const cleanupQueueUpdate = this.network.onMessageType(
      MessageType.QueueUpdate,
      (msg) => this.handleQueueUpdate(msg as QueueUpdateMessage)
    );

    // Match messages
    const cleanupMatchFound = this.network.onMessageType(
      MessageType.MatchFound,
      (msg) => this.handleMatchFound(msg as MatchFoundMessage)
    );

    const cleanupMatchConfirmed = this.network.onMessageType(
      MessageType.MatchConfirmed,
      (msg) => this.handleMatchConfirmed(msg as MatchConfirmedMessage)
    );

    const cleanupMatchCancelled = this.network.onMessageType(
      MessageType.MatchCancelled,
      (msg) => this.handleMatchCancelled(msg as MatchCancelledMessage)
    );

    // Connection state
    const cleanupConnection = this.network.onConnectionChange((info) => {
      if (info.state === ConnectionState.Disconnected) {
        this.handleDisconnect();
      }
    });

    this.cleanupFns = [
      cleanupQueueJoined,
      cleanupQueueLeft,
      cleanupQueueUpdate,
      cleanupMatchFound,
      cleanupMatchConfirmed,
      cleanupMatchCancelled,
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
    this.clearTimers();
    this.reset();
  }

  // ==========================================================================
  // Queue Management
  // ==========================================================================

  /**
   * Join matchmaking queue
   */
  joinQueue(queueType: QueueType, deck: Deck): void {
    if (this.status !== MatchmakingStatus.Idle) {
      return;
    }

    // Create deck hash for validation
    this.selectedDeck = {
      id: deck.id,
      hash: this.createDeckHash(deck),
    };

    const message: JoinQueueMessage = {
      ...createBaseMessage(MessageType.JoinQueue),
      type: MessageType.JoinQueue,
      queueType,
      deckId: this.selectedDeck.id,
      deckHash: this.selectedDeck.hash,
    };

    this.setStatus(MatchmakingStatus.Searching);
    this.network.send(message);
  }

  /**
   * Leave matchmaking queue
   */
  leaveQueue(): void {
    if (this.status !== MatchmakingStatus.Searching || !this.queueState) {
      return;
    }

    const message: LeaveQueueMessage = {
      ...createBaseMessage(MessageType.LeaveQueue),
      type: MessageType.LeaveQueue,
      queueType: this.queueState.queueType,
    };

    this.network.send(message);
    
    // Optimistically clear queue
    this.clearQueue('cancelled');
  }

  /**
   * Get current queue state
   */
  getQueueState(): QueueState | null {
    return this.queueState;
  }

  /**
   * Get time spent in queue (ms)
   */
  getQueueTime(): number {
    if (!this.queueState) return 0;
    return Date.now() - this.queueState.joinedAt;
  }

  // ==========================================================================
  // Match Management
  // ==========================================================================

  /**
   * Accept found match
   */
  acceptMatch(): void {
    if (this.status !== MatchmakingStatus.MatchFound || !this.matchState) {
      return;
    }

    const message: MatchAcceptMessage = {
      ...createBaseMessage(MessageType.MatchAccept),
      type: MessageType.MatchAccept,
      matchId: this.matchState.matchId,
    };

    this.matchState = {
      ...this.matchState,
      hasAccepted: true,
    };
    this.setStatus(MatchmakingStatus.Accepting);
    this.network.send(message);

    this.emitEvent({
      type: MatchmakingEventType.MatchAccepted,
      data: { matchId: this.matchState.matchId },
      timestamp: Date.now(),
    });
  }

  /**
   * Decline found match
   */
  declineMatch(): void {
    if (this.status !== MatchmakingStatus.MatchFound || !this.matchState) {
      return;
    }

    const message: MatchDeclineMessage = {
      ...createBaseMessage(MessageType.MatchDecline),
      type: MessageType.MatchDecline,
      matchId: this.matchState.matchId,
    };

    this.network.send(message);
    
    this.emitEvent({
      type: MatchmakingEventType.MatchDeclined,
      data: { matchId: this.matchState.matchId },
      timestamp: Date.now(),
    });

    // Clear match and go back to idle (or re-queue)
    this.clearMatch('declined');
  }

  /**
   * Get current match state
   */
  getMatchState(): MatchState | null {
    return this.matchState;
  }

  /**
   * Get time remaining to accept match (ms)
   */
  getAcceptTimeRemaining(): number {
    if (!this.matchState) return 0;
    const remaining = this.matchState.acceptDeadline - Date.now();
    return Math.max(0, remaining);
  }

  // ==========================================================================
  // Message Handlers
  // ==========================================================================

  private handleQueueJoined(message: QueueJoinedMessage): void {
    this.queueState = {
      queueType: message.queueType,
      position: message.position,
      estimatedWait: message.estimatedWait,
      joinedAt: Date.now(),
    };

    this.setStatus(MatchmakingStatus.Searching);
    this.emitQueue(this.queueState);
    this.emitEvent({
      type: MatchmakingEventType.QueueJoined,
      data: { queueType: message.queueType, position: message.position },
      timestamp: Date.now(),
    });

    // Start update interval for queue time tracking
    this.startUpdateInterval();
  }

  private handleQueueLeft(message: QueueLeftMessage): void {
    this.clearQueue('left');
  }

  private handleQueueUpdate(message: QueueUpdateMessage): void {
    if (!this.queueState || this.queueState.queueType !== message.queueType) {
      return;
    }

    this.queueState = {
      ...this.queueState,
      position: message.position,
      estimatedWait: message.estimatedWait,
    };

    this.emitQueue(this.queueState);
    this.emitEvent({
      type: MatchmakingEventType.QueueUpdated,
      data: { position: message.position, estimatedWait: message.estimatedWait },
      timestamp: Date.now(),
    });
  }

  private handleMatchFound(message: MatchFoundMessage): void {
    this.stopUpdateInterval();
    
    this.matchState = {
      matchId: message.matchId,
      opponent: message.opponent,
      acceptDeadline: message.acceptDeadline,
      hasAccepted: false,
    };

    this.setStatus(MatchmakingStatus.MatchFound);
    this.emitMatch(this.matchState);
    this.emitEvent({
      type: MatchmakingEventType.MatchFound,
      data: { matchId: message.matchId, opponent: message.opponent },
      timestamp: Date.now(),
    });

    // Start accept timeout timer
    this.startAcceptTimer();

    // Auto-accept if configured
    if (this.config.autoAccept) {
      this.acceptMatch();
    }
  }

  private handleMatchConfirmed(message: MatchConfirmedMessage): void {
    this.clearAcceptTimer();
    
    this.setStatus(MatchmakingStatus.Confirmed);
    this.emitEvent({
      type: MatchmakingEventType.MatchConfirmed,
      data: { matchId: message.matchId, gameId: message.gameId, opponent: message.opponent },
      timestamp: Date.now(),
    });

    // Clear state after confirmation - game will take over
    setTimeout(() => {
      this.reset();
    }, 100);
  }

  private handleMatchCancelled(message: MatchCancelledMessage): void {
    this.clearAcceptTimer();
    
    const reason = message.reason;
    this.setStatus(MatchmakingStatus.Cancelled);
    
    this.emitEvent({
      type: MatchmakingEventType.MatchCancelled,
      data: { matchId: message.matchId, reason },
      timestamp: Date.now(),
    });

    this.clearMatch(reason);
  }

  private handleDisconnect(): void {
    // Only set error if we were in an active matchmaking state
    // Don't set error on initial disconnected state
    if (this.status === MatchmakingStatus.Searching ||
        this.status === MatchmakingStatus.MatchFound ||
        this.status === MatchmakingStatus.Accepting) {
      this.clearTimers();
      this.lastError = 'Connection lost';
      this.setStatus(MatchmakingStatus.Error);
    }
  }

  // ==========================================================================
  // Timer Management
  // ==========================================================================

  private startAcceptTimer(): void {
    this.clearAcceptTimer();

    const timeout = this.matchState
      ? this.matchState.acceptDeadline - Date.now()
      : this.config.acceptTimeout;

    this.acceptTimer = setTimeout(() => {
      // Auto-decline on timeout
      if (this.status === MatchmakingStatus.MatchFound) {
        this.declineMatch();
      }
    }, timeout);
  }

  private clearAcceptTimer(): void {
    if (this.acceptTimer) {
      clearTimeout(this.acceptTimer);
      this.acceptTimer = null;
    }
  }

  private startUpdateInterval(): void {
    this.stopUpdateInterval();

    // Update every second for queue time display
    this.updateInterval = setInterval(() => {
      if (this.queueState) {
        this.emitQueue(this.queueState);
      }
    }, 1000);
  }

  private stopUpdateInterval(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }

  private clearTimers(): void {
    this.clearAcceptTimer();
    this.stopUpdateInterval();
  }

  // ==========================================================================
  // State Management
  // ==========================================================================

  private setStatus(status: MatchmakingStatus): void {
    if (this.status === status) return;
    
    this.status = status;
    for (const handler of this.statusHandlers) {
      try {
        handler(status);
      } catch (error) {
        console.error('Status handler error:', error);
      }
    }
  }

  private clearQueue(reason: string): void {
    this.stopUpdateInterval();
    this.queueState = null;
    this.setStatus(MatchmakingStatus.Idle);
    this.emitQueue(null);
    
    if (reason === 'left') {
      this.emitEvent({
        type: MatchmakingEventType.QueueLeft,
        data: { reason },
        timestamp: Date.now(),
      });
    }
  }

  private clearMatch(reason: string): void {
    this.clearAcceptTimer();
    this.matchState = null;
    this.setStatus(MatchmakingStatus.Idle);
    this.emitMatch(null);
  }

  private reset(): void {
    this.clearTimers();
    this.queueState = null;
    this.matchState = null;
    this.selectedDeck = null;
    this.lastError = null;
    this.setStatus(MatchmakingStatus.Idle);
  }

  // ==========================================================================
  // Utilities
  // ==========================================================================

  /**
   * Create a hash from deck for validation
   */
  private createDeckHash(deck: Deck): string {
    const cardList = [...deck.mainboard, ...deck.sideboard]
      .map(entry => `${entry.card.name}:${entry.quantity}`)
      .sort()
      .join(',');
    
    let hash = 0;
    for (let i = 0; i < cardList.length; i++) {
      const char = cardList.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    
    return `${deck.format}_${Math.abs(hash).toString(36)}`;
  }

  // ==========================================================================
  // Event Subscription
  // ==========================================================================

  /**
   * Subscribe to status changes
   */
  onStatusChange(handler: StatusHandler): () => void {
    this.statusHandlers.add(handler);
    handler(this.status);
    return () => this.statusHandlers.delete(handler);
  }

  /**
   * Subscribe to queue state changes
   */
  onQueueChange(handler: QueueHandler): () => void {
    this.queueHandlers.add(handler);
    handler(this.queueState);
    return () => this.queueHandlers.delete(handler);
  }

  /**
   * Subscribe to match state changes
   */
  onMatchChange(handler: MatchHandler): () => void {
    this.matchHandlers.add(handler);
    handler(this.matchState);
    return () => this.matchHandlers.delete(handler);
  }

  /**
   * Subscribe to matchmaking events
   */
  onEvent(handler: MatchmakingEventHandler): () => void {
    this.eventHandlers.add(handler);
    return () => this.eventHandlers.delete(handler);
  }

  // ==========================================================================
  // Event Emission
  // ==========================================================================

  private emitQueue(queue: QueueState | null): void {
    for (const handler of this.queueHandlers) {
      try {
        handler(queue);
      } catch (error) {
        console.error('Queue handler error:', error);
      }
    }
  }

  private emitMatch(match: MatchState | null): void {
    for (const handler of this.matchHandlers) {
      try {
        handler(match);
      } catch (error) {
        console.error('Match handler error:', error);
      }
    }
  }

  private emitEvent(event: MatchmakingEvent): void {
    for (const handler of this.eventHandlers) {
      try {
        handler(event);
      } catch (error) {
        console.error('Matchmaking event handler error:', error);
      }
    }
  }

  // ==========================================================================
  // Getters
  // ==========================================================================

  /**
   * Get current status
   */
  getStatus(): MatchmakingStatus {
    return this.status;
  }

  /**
   * Get full matchmaking state
   */
  getState(): MatchmakingState {
    return {
      status: this.status,
      queue: this.queueState,
      match: this.matchState,
      lastError: this.lastError,
    };
  }

  /**
   * Check if currently searching
   */
  isSearching(): boolean {
    return this.status === MatchmakingStatus.Searching;
  }

  /**
   * Check if match was found
   */
  hasMatchFound(): boolean {
    return this.status === MatchmakingStatus.MatchFound;
  }

  /**
   * Check if waiting for opponent to accept
   */
  isWaitingForOpponent(): boolean {
    return this.status === MatchmakingStatus.Accepting;
  }
}

// ============================================================================
// Singleton Instance
// ============================================================================

let matchmakingInstance: MatchmakingManager | null = null;

export function getMatchmaking(): MatchmakingManager {
  if (!matchmakingInstance) {
    matchmakingInstance = new MatchmakingManager();
  }
  return matchmakingInstance;
}

export function initMatchmaking(config: Partial<MatchmakingConfig>): MatchmakingManager {
  matchmakingInstance = new MatchmakingManager(config);
  return matchmakingInstance;
}

export function destroyMatchmaking(): void {
  if (matchmakingInstance) {
    matchmakingInstance.destroy();
    matchmakingInstance = null;
  }
}
