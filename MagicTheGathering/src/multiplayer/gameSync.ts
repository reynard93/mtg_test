/**
 * Game Synchronization
 * 
 * Handles state synchronization between client and server.
 * Implements server-authoritative model with client prediction,
 * delta updates, and conflict resolution.
 */

import { GameAction, GameActionType } from '../types';
import { NetworkManager, getNetwork, ConnectionState } from './network';
import {
  MessageType,
  GameActionMessage,
  GameStateMessage,
  StateDeltaMessage,
  StateSyncMessage,
  ActionResultMessage,
  ActionRejectedMessage,
  RequestSyncMessage,
  ReplayActionsMessage,
  SerializableGameState,
  StatePatch,
  GameEventRecord,
  createBaseMessage,
  ErrorCode,
} from './messages';

// ============================================================================
// Types
// ============================================================================

export enum SyncStatus {
  Synced = 'synced',
  Pending = 'pending',
  Conflict = 'conflict',
  Desynced = 'desynced',
  Offline = 'offline',
}

export interface SyncState {
  status: SyncStatus;
  serverVersion: number;
  localVersion: number;
  pendingActions: number;
  lastSyncTime: number;
}

export interface PendingAction {
  id: string;
  action: GameAction;
  clientSequence: number;
  sentAt: number;
  predictedState?: Partial<SerializableGameState>;
}

export interface ActionResult {
  actionId: string;
  success: boolean;
  events: GameEventRecord[];
  error?: {
    code: ErrorCode;
    message: string;
  };
}

export type SyncHandler = (state: SyncState) => void;
export type StateHandler = (state: SerializableGameState) => void;
export type ActionResultHandler = (result: ActionResult) => void;
export type EventHandler = (events: GameEventRecord[]) => void;

export interface GameSyncConfig {
  maxPendingActions: number;
  syncTimeout: number;
  desyncThreshold: number;
  enablePrediction: boolean;
  enableDeltaUpdates: boolean;
}

// ============================================================================
// Default Configuration
// ============================================================================

const DEFAULT_CONFIG: GameSyncConfig = {
  maxPendingActions: 10,
  syncTimeout: 5000,
  desyncThreshold: 5, // Version diff threshold for full resync
  enablePrediction: true,
  enableDeltaUpdates: true,
};

// ============================================================================
// Game Sync Manager
// ============================================================================

export class GameSyncManager {
  private config: GameSyncConfig;
  private network: NetworkManager;
  private gameId: string | null = null;
  private playerId: string | null = null;
  
  // State tracking
  private serverState: SerializableGameState | null = null;
  private localState: SerializableGameState | null = null;
  private serverVersion: number = 0;
  private localVersion: number = 0;
  private clientSequence: number = 0;
  
  // Pending actions for optimistic updates
  private pendingActions: Map<string, PendingAction> = new Map();
  private actionHistory: Map<number, GameAction> = new Map();
  
  // Event handlers
  private syncHandlers: Set<SyncHandler> = new Set();
  private stateHandlers: Set<StateHandler> = new Set();
  private actionResultHandlers: Set<ActionResultHandler> = new Set();
  private eventHandlers: Set<EventHandler> = new Set();
  
  // Cleanup functions
  private cleanupFns: Array<() => void> = [];
  
  private isOfflineMode: boolean = false;

  constructor(config: Partial<GameSyncConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.network = getNetwork();
    this.setupNetworkHandlers();
  }

  // ==========================================================================
  // Initialization
  // ==========================================================================

  private setupNetworkHandlers(): void {
    // State messages
    const cleanupGameState = this.network.onMessageType(
      MessageType.GameState,
      (msg) => this.handleGameState(msg as GameStateMessage)
    );

    const cleanupStateDelta = this.network.onMessageType(
      MessageType.StateDelta,
      (msg) => this.handleStateDelta(msg as StateDeltaMessage)
    );

    const cleanupStateSync = this.network.onMessageType(
      MessageType.StateSync,
      (msg) => this.handleStateSync(msg as StateSyncMessage)
    );

    // Action messages
    const cleanupActionResult = this.network.onMessageType(
      MessageType.ActionResult,
      (msg) => this.handleActionResult(msg as ActionResultMessage)
    );

    const cleanupActionRejected = this.network.onMessageType(
      MessageType.ActionRejected,
      (msg) => this.handleActionRejected(msg as ActionRejectedMessage)
    );

    // Reconnection
    const cleanupReplay = this.network.onMessageType(
      MessageType.ReplayActions,
      (msg) => this.handleReplayActions(msg as ReplayActionsMessage)
    );

    // Connection state
    const cleanupConnection = this.network.onConnectionChange((info) => {
      if (info.state === ConnectionState.Disconnected) {
        this.handleDisconnect();
      } else if (info.state === ConnectionState.Connected) {
        this.handleReconnect();
      }
    });

    this.cleanupFns = [
      cleanupGameState,
      cleanupStateDelta,
      cleanupStateSync,
      cleanupActionResult,
      cleanupActionRejected,
      cleanupReplay,
      cleanupConnection,
    ];
  }

  /**
   * Initialize sync for a game
   */
  initGame(gameId: string, playerId: string, initialState?: SerializableGameState): void {
    this.gameId = gameId;
    this.playerId = playerId;
    this.serverState = initialState || null;
    this.localState = initialState ? { ...initialState } : null;
    this.serverVersion = initialState ? 1 : 0;
    this.localVersion = this.serverVersion;
    this.clientSequence = 0;
    this.pendingActions.clear();
    this.actionHistory.clear();

    if (initialState) {
      this.emitState(initialState);
    }
    this.emitSyncState();
  }

  /**
   * End sync for current game
   */
  endGame(): void {
    this.gameId = null;
    this.serverState = null;
    this.localState = null;
    this.serverVersion = 0;
    this.localVersion = 0;
    this.pendingActions.clear();
    this.actionHistory.clear();
  }

  /**
   * Enable offline mode
   */
  enableOfflineMode(): void {
    this.isOfflineMode = true;
    this.emitSyncState();
  }

  /**
   * Disable offline mode
   */
  disableOfflineMode(): void {
    this.isOfflineMode = false;
    this.emitSyncState();
  }

  /**
   * Cleanup resources
   */
  destroy(): void {
    this.cleanupFns.forEach(fn => fn());
    this.cleanupFns = [];
    this.endGame();
  }

  // ==========================================================================
  // Action Submission
  // ==========================================================================

  /**
   * Submit a game action
   * Returns action ID for tracking
   */
  submitAction(action: GameAction): string {
    if (!this.gameId) {
      throw new Error('No active game');
    }

    this.clientSequence++;
    const actionId = `action_${Date.now()}_${this.clientSequence}`;

    // Store pending action
    const pendingAction: PendingAction = {
      id: actionId,
      action,
      clientSequence: this.clientSequence,
      sentAt: Date.now(),
    };

    // Apply optimistic update if enabled
    if (this.config.enablePrediction && this.localState) {
      pendingAction.predictedState = this.predictState(action);
      this.localState = {
        ...this.localState,
        ...pendingAction.predictedState,
      };
      this.localVersion++;
      this.emitState(this.localState);
    }

    this.pendingActions.set(actionId, pendingAction);
    this.actionHistory.set(this.clientSequence, action);

    // Handle offline mode
    if (this.isOfflineMode) {
      this.handleOfflineAction(actionId, action);
      this.emitSyncState();
      return actionId;
    }

    // Send to server
    const message: GameActionMessage = {
      ...createBaseMessage(MessageType.GameAction),
      type: MessageType.GameAction,
      gameId: this.gameId,
      action: {
        ...action,
        timestamp: Date.now(),
      },
      clientSequence: this.clientSequence,
    };
    message.id = actionId; // Use action ID as message ID for tracking

    this.network.send(message);
    this.emitSyncState();

    return actionId;
  }

  /**
   * Handle offline action (for single player / testing)
   */
  private handleOfflineAction(actionId: string, action: GameAction): void {
    // In offline mode, actions are always accepted
    // The predicted state is the authoritative state
    
    setTimeout(() => {
      const pending = this.pendingActions.get(actionId);
      if (pending) {
        this.pendingActions.delete(actionId);
        
        if (this.localState) {
          this.serverState = { ...this.localState };
          this.serverVersion = this.localVersion;
        }

        this.emitActionResult({
          actionId,
          success: true,
          events: [{
            type: action.type,
            data: action.data,
            timestamp: Date.now(),
          }],
        });
        
        this.emitSyncState();
      }
    }, 10);
  }

  /**
   * Request full state sync from server
   */
  requestSync(): void {
    if (!this.gameId) return;

    const message: RequestSyncMessage = {
      ...createBaseMessage(MessageType.RequestSync),
      type: MessageType.RequestSync,
      gameId: this.gameId,
      lastKnownVersion: this.serverVersion,
    };

    this.network.send(message);
  }

  // ==========================================================================
  // Message Handlers
  // ==========================================================================

  private handleGameState(message: GameStateMessage): void {
    if (message.gameId !== this.gameId) return;

    this.serverState = message.state;
    this.serverVersion = message.stateVersion;
    
    // Reapply pending actions on top of server state
    this.reconcileState();
  }

  private handleStateDelta(message: StateDeltaMessage): void {
    if (message.gameId !== this.gameId) return;

    // Check if we can apply delta
    if (message.fromVersion !== this.serverVersion) {
      // Version mismatch - request full sync
      if (Math.abs(message.fromVersion - this.serverVersion) > this.config.desyncThreshold) {
        this.requestSync();
        return;
      }
    }

    // Apply patches
    if (this.serverState) {
      this.serverState = this.applyPatches(this.serverState, message.patches);
      this.serverVersion = message.toVersion;
      this.reconcileState();
    }
  }

  private handleStateSync(message: StateSyncMessage): void {
    if (message.gameId !== this.gameId) return;

    this.serverState = message.state;
    this.serverVersion = message.stateVersion;
    
    // Clear pending actions on full resync
    if (message.reason === 'desync') {
      this.pendingActions.clear();
      this.localVersion = this.serverVersion;
    }
    
    this.reconcileState();
    this.emitSyncState();
  }

  private handleActionResult(message: ActionResultMessage): void {
    if (message.gameId !== this.gameId) return;

    const pending = this.pendingActions.get(message.actionId);
    if (pending) {
      this.pendingActions.delete(message.actionId);
    }

    // Update server version
    this.serverVersion = message.stateVersion;

    // Emit result
    this.emitActionResult({
      actionId: message.actionId,
      success: message.success,
      events: message.events,
    });

    // Emit events
    if (message.events.length > 0) {
      this.emitEvents(message.events);
    }

    this.emitSyncState();
  }

  private handleActionRejected(message: ActionRejectedMessage): void {
    if (message.gameId !== this.gameId) return;

    const pending = this.pendingActions.get(message.actionId);
    if (pending) {
      this.pendingActions.delete(message.actionId);
      
      // Rollback optimistic update
      if (pending.predictedState && this.serverState) {
        this.reconcileState();
      }
    }

    this.emitActionResult({
      actionId: message.actionId,
      success: false,
      events: [],
      error: {
        code: message.errorCode,
        message: message.reason,
      },
    });

    this.emitSyncState();
  }

  private handleReplayActions(message: ReplayActionsMessage): void {
    if (message.gameId !== this.gameId) return;

    // Replay missed actions for catch-up
    for (const record of message.actions) {
      // Skip actions we already have
      if (this.actionHistory.has(record.timestamp)) {
        continue;
      }

      // Store in history
      this.actionHistory.set(record.timestamp, record.action);

      // Emit events from this action
      if (record.result.events.length > 0) {
        this.emitEvents(record.result.events);
      }
    }
  }

  private handleDisconnect(): void {
    // Keep pending actions for reconnection
    this.emitSyncState();
  }

  private handleReconnect(): void {
    // Request sync if we have a game
    if (this.gameId) {
      this.requestSync();
    }
  }

  // ==========================================================================
  // State Reconciliation
  // ==========================================================================

  /**
   * Reconcile local state with server state
   */
  private reconcileState(): void {
    if (!this.serverState) return;

    // Start with server state
    let reconciled = { ...this.serverState };

    // Reapply pending actions if prediction is enabled
    if (this.config.enablePrediction && this.pendingActions.size > 0) {
      const sortedPending = Array.from(this.pendingActions.values())
        .sort((a, b) => a.clientSequence - b.clientSequence);

      for (const pending of sortedPending) {
        const predicted = this.predictState(pending.action, reconciled);
        reconciled = { ...reconciled, ...predicted };
      }
    }

    this.localState = reconciled;
    this.localVersion = this.serverVersion + this.pendingActions.size;
    this.emitState(this.localState);
  }

  /**
   * Predict state change from action (client-side)
   */
  private predictState(
    action: GameAction,
    currentState?: SerializableGameState
  ): Partial<SerializableGameState> {
    const state = currentState || this.localState;
    if (!state) return {};

    // Basic predictions for common actions
    // Server will provide authoritative result
    const predictions: Partial<SerializableGameState> = {
      timestamp: Date.now(),
    };

    switch (action.type) {
      case GameActionType.PassPriority:
        // Priority will change to next player
        // Don't predict - let server handle
        break;

      case GameActionType.Concede:
        // Game will end
        predictions.isGameOver = true;
        break;

      default:
        // Most actions are too complex to predict accurately
        // Let server handle
        break;
    }

    return predictions;
  }

  /**
   * Apply JSON patches to state
   */
  private applyPatches(
    state: SerializableGameState,
    patches: StatePatch[]
  ): SerializableGameState {
    let result = { ...state };

    for (const patch of patches) {
      result = this.applyPatch(result, patch);
    }

    return result;
  }

  private applyPatch(state: SerializableGameState, patch: StatePatch): SerializableGameState {
    const pathParts = patch.path.split('/').filter(Boolean);
    const result = JSON.parse(JSON.stringify(state));

    let target: Record<string, unknown> = result;
    for (let i = 0; i < pathParts.length - 1; i++) {
      const key = pathParts[i];
      if (target[key] === undefined) {
        target[key] = {};
      }
      target = target[key] as Record<string, unknown>;
    }

    const lastKey = pathParts[pathParts.length - 1];

    switch (patch.op) {
      case 'add':
      case 'replace':
        target[lastKey] = patch.value;
        break;
      case 'remove':
        delete target[lastKey];
        break;
      case 'move':
        if (patch.from) {
          const fromParts = patch.from.split('/').filter(Boolean);
          let fromTarget: Record<string, unknown> = result;
          for (let i = 0; i < fromParts.length - 1; i++) {
            fromTarget = fromTarget[fromParts[i]] as Record<string, unknown>;
          }
          const fromKey = fromParts[fromParts.length - 1];
          target[lastKey] = fromTarget[fromKey];
          delete fromTarget[fromKey];
        }
        break;
      case 'copy':
        if (patch.from) {
          const fromParts = patch.from.split('/').filter(Boolean);
          let fromTarget: Record<string, unknown> = result;
          for (let i = 0; i < fromParts.length - 1; i++) {
            fromTarget = fromTarget[fromParts[i]] as Record<string, unknown>;
          }
          const fromKey = fromParts[fromParts.length - 1];
          target[lastKey] = JSON.parse(JSON.stringify(fromTarget[fromKey]));
        }
        break;
    }

    return result;
  }

  // ==========================================================================
  // Event Subscription
  // ==========================================================================

  /**
   * Subscribe to sync state changes
   */
  onSyncStateChange(handler: SyncHandler): () => void {
    this.syncHandlers.add(handler);
    handler(this.getSyncState());
    return () => this.syncHandlers.delete(handler);
  }

  /**
   * Subscribe to game state changes
   */
  onStateChange(handler: StateHandler): () => void {
    this.stateHandlers.add(handler);
    if (this.localState) {
      handler(this.localState);
    }
    return () => this.stateHandlers.delete(handler);
  }

  /**
   * Subscribe to action results
   */
  onActionResult(handler: ActionResultHandler): () => void {
    this.actionResultHandlers.add(handler);
    return () => this.actionResultHandlers.delete(handler);
  }

  /**
   * Subscribe to game events
   */
  onGameEvents(handler: EventHandler): () => void {
    this.eventHandlers.add(handler);
    return () => this.eventHandlers.delete(handler);
  }

  // ==========================================================================
  // Getters
  // ==========================================================================

  /**
   * Get current sync state
   */
  getSyncState(): SyncState {
    let status = SyncStatus.Synced;

    if (this.isOfflineMode) {
      status = SyncStatus.Offline;
    } else if (this.pendingActions.size > 0) {
      status = SyncStatus.Pending;
    } else if (this.localVersion !== this.serverVersion) {
      status = Math.abs(this.localVersion - this.serverVersion) > this.config.desyncThreshold
        ? SyncStatus.Desynced
        : SyncStatus.Conflict;
    }

    return {
      status,
      serverVersion: this.serverVersion,
      localVersion: this.localVersion,
      pendingActions: this.pendingActions.size,
      lastSyncTime: Date.now(),
    };
  }

  /**
   * Get current game state (local, with predictions)
   */
  getState(): SerializableGameState | null {
    return this.localState;
  }

  /**
   * Get server state (authoritative)
   */
  getServerState(): SerializableGameState | null {
    return this.serverState;
  }

  /**
   * Check if there are pending actions
   */
  hasPendingActions(): boolean {
    return this.pendingActions.size > 0;
  }

  /**
   * Get current game ID
   */
  getGameId(): string | null {
    return this.gameId;
  }

  // ==========================================================================
  // Event Emission
  // ==========================================================================

  private emitSyncState(): void {
    const state = this.getSyncState();
    for (const handler of this.syncHandlers) {
      try {
        handler(state);
      } catch (error) {
        console.error('Sync handler error:', error);
      }
    }
  }

  private emitState(state: SerializableGameState): void {
    for (const handler of this.stateHandlers) {
      try {
        handler(state);
      } catch (error) {
        console.error('State handler error:', error);
      }
    }
  }

  private emitActionResult(result: ActionResult): void {
    for (const handler of this.actionResultHandlers) {
      try {
        handler(result);
      } catch (error) {
        console.error('Action result handler error:', error);
      }
    }
  }

  private emitEvents(events: GameEventRecord[]): void {
    for (const handler of this.eventHandlers) {
      try {
        handler(events);
      } catch (error) {
        console.error('Event handler error:', error);
      }
    }
  }
}

// ============================================================================
// Singleton Instance
// ============================================================================

let syncInstance: GameSyncManager | null = null;

export function getGameSync(): GameSyncManager {
  if (!syncInstance) {
    syncInstance = new GameSyncManager();
  }
  return syncInstance;
}

export function initGameSync(config: Partial<GameSyncConfig>): GameSyncManager {
  syncInstance = new GameSyncManager(config);
  return syncInstance;
}

export function destroyGameSync(): void {
  if (syncInstance) {
    syncInstance.destroy();
    syncInstance = null;
  }
}
