/**
 * Multiplayer Module
 * 
 * Provides network layer, game synchronization, lobby system,
 * and matchmaking for multiplayer game functionality.
 * 
 * @example
 * ```typescript
 * import { 
 *   getNetwork, 
 *   getLobby, 
 *   getMatchmaking,
 *   getGameSync,
 *   MessageType,
 *   QueueType 
 * } from './multiplayer';
 * 
 * // Initialize connection
 * const network = getNetwork();
 * await network.connect();

 * 
 * // Join matchmaking queue
 * const matchmaking = getMatchmaking();
 * matchmaking.joinQueue(QueueType.Casual, myDeck);
 * 
 * // Or create a lobby room
 * const lobby = getLobby();
 * lobby.createRoom({ name: 'My Room', format: GameFormat.Standard });
 * ```
 */

// Internal imports for helper functions
import { initNetwork, destroyNetwork } from './network';
import { initGameSync, destroyGameSync } from './gameSync';
import { initLobby, destroyLobby } from './lobby';
import { initMatchmaking, destroyMatchmaking } from './matchmaking';

// ============================================================================
// Message Protocol
// ============================================================================

export {
  // Base types
  MessageType,
  type BaseMessage,
  type ClientMessage,
  type ServerMessage,
  type Message,
  
  // Error handling
  ErrorCode,
  type ErrorMessage,
  
  // Connection messages
  type ConnectMessage,
  type DisconnectMessage,
  type PingMessage,
  type PongMessage,
  
  // Authentication
  type AuthenticateMessage,
  type AuthSuccessMessage,
  type AuthFailureMessage,
  
  // Lobby messages
  type CreateRoomMessage,
  type JoinRoomMessage,
  type LeaveRoomMessage,
  type RoomCreatedMessage,
  type RoomJoinedMessage,
  type RoomLeftMessage,
  type RoomUpdateMessage,
  type RoomClosedMessage,
  type RoomState,
  type RoomPlayer,
  type RoomSettings,
  type SpectatorInfo,
  RoomStatus,
  type PlayerJoinedMessage,
  type PlayerLeftMessage,
  type PlayerReadyMessage,
  type PlayerUnreadyMessage,
  type SelectDeckMessage,
  type DeckSelectedMessage,
  type ChatMessagePayload,
  type ChatReceivedMessage,
  type StartGameMessage,
  type GameStartingMessage,
  
  // Matchmaking messages
  type JoinQueueMessage,
  type LeaveQueueMessage,
  type QueueJoinedMessage,
  type QueueLeftMessage,
  type QueueUpdateMessage,
  type MatchFoundMessage,
  type MatchAcceptMessage,
  type MatchDeclineMessage,
  type MatchConfirmedMessage,
  type MatchCancelledMessage,
  QueueType,
  type OpponentInfo,
  
  // Game state messages
  type GameStateMessage,
  type GameActionMessage,
  type ActionResultMessage,
  type ActionRejectedMessage,
  type StateDeltaMessage,
  type StateSyncMessage,
  type RequestSyncMessage,
  type ReplayActionsMessage,
  type SerializableGameState,
  type SerializablePlayerState,
  type StatePatch,
  type GameEventRecord,
  type GameActionRecord,
  
  // Game events
  type GameStartedMessage,
  type GameEndedMessage,
  type TurnChangedMessage,
  type PhaseChangedMessage,
  type PriorityChangedMessage,
  type PlayerConcededMessage,
  type PlayerDisconnectedMessage,
  type PlayerReconnectedMessage,
  type GameResult,
  type PlayerGameInfo,
  
  // Reconnection
  type ReconnectMessage,
  type ReconnectSuccessMessage,
  type ReconnectFailureMessage,
  
  // Utilities
  createMessageId,
  createBaseMessage,
  serializeMessage,
  deserializeMessage,
  isMessageType,
} from './messages';

// ============================================================================
// Network Layer
// ============================================================================

export {
  NetworkManager,
  getNetwork,
  initNetwork,
  destroyNetwork,
  ConnectionState,
  type NetworkConfig,
  type ConnectionInfo,
  type NetworkError,
  type MessageHandler,
  type ConnectionHandler,
  type ErrorHandler,
} from './network';

// ============================================================================
// Game Synchronization
// ============================================================================

export {
  GameSyncManager,
  getGameSync,
  initGameSync,
  destroyGameSync,
  SyncStatus,
  type GameSyncConfig,
  type SyncState,
  type PendingAction,
  type ActionResult,
  type SyncHandler,
  type StateHandler,
  type ActionResultHandler,
  type EventHandler,
} from './gameSync';

// ============================================================================
// Lobby System
// ============================================================================

export {
  LobbyManager,
  getLobby,
  initLobby,
  destroyLobby,
  LobbyEventType,
  type LobbyConfig,
  type LobbyState,
  type LobbyEvent,
  type ChatMessage,
  type RoomHandler,
  type ChatHandler,
  type LobbyEventHandler,
} from './lobby';

// ============================================================================
// Matchmaking
// ============================================================================

export {
  MatchmakingManager,
  getMatchmaking,
  initMatchmaking,
  destroyMatchmaking,
  MatchmakingStatus,
  MatchmakingEventType,
  type MatchmakingConfig,
  type MatchmakingState,
  type MatchmakingEvent,
  type QueueState,
  type MatchState,
  type StatusHandler,
  type QueueHandler,
  type MatchHandler,
  type MatchmakingEventHandler,
} from './matchmaking';

// ============================================================================
// Initialization Helper
// ============================================================================

export interface MultiplayerConfig {
  network?: Partial<import('./network').NetworkConfig>;
  gameSync?: Partial<import('./gameSync').GameSyncConfig>;
  lobby?: Partial<import('./lobby').LobbyConfig>;
  matchmaking?: Partial<import('./matchmaking').MatchmakingConfig>;
}

/**
 * Initialize all multiplayer systems
 */
export function initMultiplayer(config: MultiplayerConfig = {}): void {
  if (config.network) {
    initNetwork(config.network);
  }
  if (config.gameSync) {
    initGameSync(config.gameSync);
  }
  if (config.lobby) {
    initLobby(config.lobby);
  }
  if (config.matchmaking) {
    initMatchmaking(config.matchmaking);
  }
}

/**
 * Destroy all multiplayer systems and clean up resources
 */
export function destroyMultiplayer(): void {
  destroyMatchmaking();
  destroyLobby();
  destroyGameSync();
  destroyNetwork();
}
