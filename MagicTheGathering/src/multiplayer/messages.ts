/**
 * Multiplayer Message Protocol
 * 
 * All messages exchanged between client and server follow this protocol.
 * The protocol is designed for server-authoritative model where:
 * - Client sends intents/actions
 * - Server validates and broadcasts results
 * - Server maintains authoritative game state
 */

import { GameAction, Phase, Step, GameFormat } from '../types';

// ============================================================================
// Base Message Types
// ============================================================================

export enum MessageType {
  // Connection
  Connect = 'connect',
  Disconnect = 'disconnect',
  Ping = 'ping',
  Pong = 'pong',
  Error = 'error',
  
  // Authentication
  Authenticate = 'authenticate',
  AuthSuccess = 'auth_success',
  AuthFailure = 'auth_failure',
  
  // Lobby
  CreateRoom = 'create_room',
  JoinRoom = 'join_room',
  LeaveRoom = 'leave_room',
  RoomCreated = 'room_created',
  RoomJoined = 'room_joined',
  RoomLeft = 'room_left',
  RoomUpdate = 'room_update',
  RoomClosed = 'room_closed',
  PlayerJoined = 'player_joined',
  PlayerLeft = 'player_left',
  PlayerReady = 'player_ready',
  PlayerUnready = 'player_unready',
  SelectDeck = 'select_deck',
  DeckSelected = 'deck_selected',
  ChatMessage = 'chat_message',
  ChatReceived = 'chat_received',
  StartGame = 'start_game',
  GameStarting = 'game_starting',
  
  // Matchmaking
  JoinQueue = 'join_queue',
  LeaveQueue = 'leave_queue',
  QueueJoined = 'queue_joined',
  QueueLeft = 'queue_left',
  QueueUpdate = 'queue_update',
  MatchFound = 'match_found',
  MatchAccept = 'match_accept',
  MatchDecline = 'match_decline',
  MatchConfirmed = 'match_confirmed',
  MatchCancelled = 'match_cancelled',
  
  // Game State Sync
  GameState = 'game_state',
  GameAction = 'game_action',
  ActionResult = 'action_result',
  ActionRejected = 'action_rejected',
  StateDelta = 'state_delta',
  StateSync = 'state_sync',
  RequestSync = 'request_sync',
  
  // Game Events
  GameStarted = 'game_started',
  GameEnded = 'game_ended',
  TurnChanged = 'turn_changed',
  PhaseChanged = 'phase_changed',
  PriorityChanged = 'priority_changed',
  PlayerConceded = 'player_conceded',
  PlayerDisconnected = 'player_disconnected',
  PlayerReconnected = 'player_reconnected',
  
  // Reconnection
  Reconnect = 'reconnect',
  ReconnectSuccess = 'reconnect_success',
  ReconnectFailure = 'reconnect_failure',
  ReplayActions = 'replay_actions',
}

export interface BaseMessage {
  type: MessageType;
  id: string;
  timestamp: number;
}

// ============================================================================
// Connection Messages
// ============================================================================

export interface ConnectMessage extends BaseMessage {
  type: MessageType.Connect;
  clientVersion: string;
  deviceId: string;
}

export interface DisconnectMessage extends BaseMessage {
  type: MessageType.Disconnect;
  reason?: string;
}

export interface PingMessage extends BaseMessage {
  type: MessageType.Ping;
}

export interface PongMessage extends BaseMessage {
  type: MessageType.Pong;
  serverTime: number;
}

export interface ErrorMessage extends BaseMessage {
  type: MessageType.Error;
  code: ErrorCode;
  message: string;
  details?: Record<string, unknown>;
}

export enum ErrorCode {
  Unknown = 'unknown',
  InvalidMessage = 'invalid_message',
  Unauthorized = 'unauthorized',
  RoomNotFound = 'room_not_found',
  RoomFull = 'room_full',
  InvalidAction = 'invalid_action',
  NotYourTurn = 'not_your_turn',
  InvalidTarget = 'invalid_target',
  InsufficientMana = 'insufficient_mana',
  GameNotFound = 'game_not_found',
  AlreadyInGame = 'already_in_game',
  NotInGame = 'not_in_game',
  InvalidDeck = 'invalid_deck',
  Timeout = 'timeout',
  ServerError = 'server_error',
  RateLimited = 'rate_limited',
}

// ============================================================================
// Authentication Messages
// ============================================================================

export interface AuthenticateMessage extends BaseMessage {
  type: MessageType.Authenticate;
  token: string;
  playerId: string;
}

export interface AuthSuccessMessage extends BaseMessage {
  type: MessageType.AuthSuccess;
  playerId: string;
  playerName: string;
  sessionToken: string;
}

export interface AuthFailureMessage extends BaseMessage {
  type: MessageType.AuthFailure;
  reason: string;
}

// ============================================================================
// Lobby Messages
// ============================================================================

export interface CreateRoomMessage extends BaseMessage {
  type: MessageType.CreateRoom;
  settings: RoomSettings;
}

export interface RoomSettings {
  name: string;
  format: GameFormat;
  isPrivate: boolean;
  password?: string;
  maxPlayers: number;
  allowSpectators: boolean;
  timeLimit?: number; // seconds per turn
}

export interface JoinRoomMessage extends BaseMessage {
  type: MessageType.JoinRoom;
  roomCode: string;
  password?: string;
}

export interface LeaveRoomMessage extends BaseMessage {
  type: MessageType.LeaveRoom;
  roomId: string;
}

export interface RoomCreatedMessage extends BaseMessage {
  type: MessageType.RoomCreated;
  room: RoomState;
}

export interface RoomJoinedMessage extends BaseMessage {
  type: MessageType.RoomJoined;
  room: RoomState;
}

export interface RoomLeftMessage extends BaseMessage {
  type: MessageType.RoomLeft;
  roomId: string;
}

export interface RoomUpdateMessage extends BaseMessage {
  type: MessageType.RoomUpdate;
  room: RoomState;
}

export interface RoomClosedMessage extends BaseMessage {
  type: MessageType.RoomClosed;
  roomId: string;
  reason: string;
}

export interface RoomState {
  id: string;
  code: string;
  name: string;
  hostId: string;
  settings: RoomSettings;
  players: RoomPlayer[];
  spectators: SpectatorInfo[];
  status: RoomStatus;
  createdAt: number;
}

export interface RoomPlayer {
  id: string;
  name: string;
  avatarUrl?: string;
  isReady: boolean;
  deckId?: string;
  deckName?: string;
  isHost: boolean;
  joinedAt: number;
}

export interface SpectatorInfo {
  id: string;
  name: string;
  joinedAt: number;
}

export enum RoomStatus {
  Waiting = 'waiting',
  Starting = 'starting',
  InGame = 'in_game',
  Finished = 'finished',
  Closed = 'closed',
}

export interface PlayerJoinedMessage extends BaseMessage {
  type: MessageType.PlayerJoined;
  roomId: string;
  player: RoomPlayer;
}

export interface PlayerLeftMessage extends BaseMessage {
  type: MessageType.PlayerLeft;
  roomId: string;
  playerId: string;
  reason?: string;
}

export interface PlayerReadyMessage extends BaseMessage {
  type: MessageType.PlayerReady;
  roomId: string;
  playerId: string;
}

export interface PlayerUnreadyMessage extends BaseMessage {
  type: MessageType.PlayerUnready;
  roomId: string;
  playerId: string;
}

export interface SelectDeckMessage extends BaseMessage {
  type: MessageType.SelectDeck;
  roomId: string;
  deckId: string;
  deckHash: string; // For validation
}

export interface DeckSelectedMessage extends BaseMessage {
  type: MessageType.DeckSelected;
  roomId: string;
  playerId: string;
  deckName: string;
  isValid: boolean;
}

export interface ChatMessagePayload extends BaseMessage {
  type: MessageType.ChatMessage;
  roomId: string;
  content: string;
}

export interface ChatReceivedMessage extends BaseMessage {
  type: MessageType.ChatReceived;
  roomId: string;
  senderId: string;
  senderName: string;
  content: string;
  sentAt: number;
}

export interface StartGameMessage extends BaseMessage {
  type: MessageType.StartGame;
  roomId: string;
}

export interface GameStartingMessage extends BaseMessage {
  type: MessageType.GameStarting;
  roomId: string;
  gameId: string;
  countdown: number;
}

// ============================================================================
// Matchmaking Messages
// ============================================================================

export interface JoinQueueMessage extends BaseMessage {
  type: MessageType.JoinQueue;
  queueType: QueueType;
  deckId: string;
  deckHash: string;
}

export enum QueueType {
  Casual = 'casual',
  Ranked = 'ranked',
}

export interface LeaveQueueMessage extends BaseMessage {
  type: MessageType.LeaveQueue;
  queueType: QueueType;
}

export interface QueueJoinedMessage extends BaseMessage {
  type: MessageType.QueueJoined;
  queueType: QueueType;
  position: number;
  estimatedWait: number; // seconds
}

export interface QueueLeftMessage extends BaseMessage {
  type: MessageType.QueueLeft;
  queueType: QueueType;
}

export interface QueueUpdateMessage extends BaseMessage {
  type: MessageType.QueueUpdate;
  queueType: QueueType;
  position: number;
  estimatedWait: number;
}

export interface MatchFoundMessage extends BaseMessage {
  type: MessageType.MatchFound;
  matchId: string;
  opponent: OpponentInfo;
  acceptDeadline: number;
}

export interface OpponentInfo {
  id: string;
  name: string;
  avatarUrl?: string;
  rating?: number;
  rank?: string;
}

export interface MatchAcceptMessage extends BaseMessage {
  type: MessageType.MatchAccept;
  matchId: string;
}

export interface MatchDeclineMessage extends BaseMessage {
  type: MessageType.MatchDecline;
  matchId: string;
}

export interface MatchConfirmedMessage extends BaseMessage {
  type: MessageType.MatchConfirmed;
  matchId: string;
  gameId: string;
  opponent: OpponentInfo;
}

export interface MatchCancelledMessage extends BaseMessage {
  type: MessageType.MatchCancelled;
  matchId: string;
  reason: 'declined' | 'timeout' | 'opponent_left' | 'error';
}

// ============================================================================
// Game State Messages
// ============================================================================

export interface GameStateMessage extends BaseMessage {
  type: MessageType.GameState;
  gameId: string;
  state: SerializableGameState;
  stateVersion: number;
}

export interface SerializableGameState {
  id: string;
  format: GameFormat;
  players: SerializablePlayerState[];
  activePlayerId: string;
  priorityPlayerId: string;
  turn: number;
  phase: Phase;
  step: Step | null;
  stack: unknown[];
  isGameOver: boolean;
  winners: string[];
  timestamp: number;
}

export interface SerializablePlayerState {
  id: string;
  name: string;
  life: number;
  handSize: number;
  librarySize: number;
  graveyardSize: number;
  exileSize: number;
  manaPool: Record<string, number>;
  // Only include own hand contents
  hand?: unknown[];
  battlefield: unknown[];
  graveyard: unknown[];
  exile: unknown[];
}

export interface GameActionMessage extends BaseMessage {
  type: MessageType.GameAction;
  gameId: string;
  action: GameAction;
  clientSequence: number;
}

export interface ActionResultMessage extends BaseMessage {
  type: MessageType.ActionResult;
  gameId: string;
  actionId: string;
  success: boolean;
  stateVersion: number;
  events: GameEventRecord[];
}

export interface GameEventRecord {
  type: string;
  data: Record<string, unknown>;
  timestamp: number;
}

export interface ActionRejectedMessage extends BaseMessage {
  type: MessageType.ActionRejected;
  gameId: string;
  actionId: string;
  reason: string;
  errorCode: ErrorCode;
}

export interface StateDeltaMessage extends BaseMessage {
  type: MessageType.StateDelta;
  gameId: string;
  fromVersion: number;
  toVersion: number;
  patches: StatePatch[];
}

export interface StatePatch {
  op: 'add' | 'remove' | 'replace' | 'move' | 'copy';
  path: string;
  value?: unknown;
  from?: string;
}

export interface StateSyncMessage extends BaseMessage {
  type: MessageType.StateSync;
  gameId: string;
  state: SerializableGameState;
  stateVersion: number;
  reason: 'reconnect' | 'desync' | 'requested';
}

export interface RequestSyncMessage extends BaseMessage {
  type: MessageType.RequestSync;
  gameId: string;
  lastKnownVersion: number;
}

// ============================================================================
// Game Event Messages
// ============================================================================

export interface GameStartedMessage extends BaseMessage {
  type: MessageType.GameStarted;
  gameId: string;
  state: SerializableGameState;
  players: PlayerGameInfo[];
}

export interface PlayerGameInfo {
  id: string;
  name: string;
  avatarUrl?: string;
  seatIndex: number;
}

export interface GameEndedMessage extends BaseMessage {
  type: MessageType.GameEnded;
  gameId: string;
  result: GameResult;
}

export interface GameResult {
  winnerId?: string;
  loserId?: string;
  reason: 'life' | 'mill' | 'poison' | 'commander' | 'concede' | 'timeout' | 'disconnect' | 'draw';
  duration: number;
  turns: number;
}

export interface TurnChangedMessage extends BaseMessage {
  type: MessageType.TurnChanged;
  gameId: string;
  turn: number;
  activePlayerId: string;
}

export interface PhaseChangedMessage extends BaseMessage {
  type: MessageType.PhaseChanged;
  gameId: string;
  phase: Phase;
  step: Step | null;
}

export interface PriorityChangedMessage extends BaseMessage {
  type: MessageType.PriorityChanged;
  gameId: string;
  playerId: string;
  timeRemaining?: number;
}

export interface PlayerConcededMessage extends BaseMessage {
  type: MessageType.PlayerConceded;
  gameId: string;
  playerId: string;
}

export interface PlayerDisconnectedMessage extends BaseMessage {
  type: MessageType.PlayerDisconnected;
  gameId: string;
  playerId: string;
  gracePeriod: number; // seconds to reconnect
}

export interface PlayerReconnectedMessage extends BaseMessage {
  type: MessageType.PlayerReconnected;
  gameId: string;
  playerId: string;
}

// ============================================================================
// Reconnection Messages
// ============================================================================

export interface ReconnectMessage extends BaseMessage {
  type: MessageType.Reconnect;
  sessionToken: string;
  gameId?: string;
  lastKnownVersion?: number;
}

export interface ReconnectSuccessMessage extends BaseMessage {
  type: MessageType.ReconnectSuccess;
  playerId: string;
  activeGame?: {
    gameId: string;
    state: SerializableGameState;
    stateVersion: number;
  };
  activeRoom?: RoomState;
}

export interface ReconnectFailureMessage extends BaseMessage {
  type: MessageType.ReconnectFailure;
  reason: string;
}

export interface ReplayActionsMessage extends BaseMessage {
  type: MessageType.ReplayActions;
  gameId: string;
  fromVersion: number;
  actions: GameActionRecord[];
}

export interface GameActionRecord {
  actionId: string;
  action: GameAction;
  result: ActionResultMessage;
  timestamp: number;
}

// ============================================================================
// Union Types
// ============================================================================

export type ClientMessage =
  | ConnectMessage
  | DisconnectMessage
  | PingMessage
  | AuthenticateMessage
  | CreateRoomMessage
  | JoinRoomMessage
  | LeaveRoomMessage
  | PlayerReadyMessage
  | PlayerUnreadyMessage
  | SelectDeckMessage
  | ChatMessagePayload
  | StartGameMessage
  | JoinQueueMessage
  | LeaveQueueMessage
  | MatchAcceptMessage
  | MatchDeclineMessage
  | GameActionMessage
  | RequestSyncMessage
  | ReconnectMessage;

export type ServerMessage =
  | PongMessage
  | ErrorMessage
  | AuthSuccessMessage
  | AuthFailureMessage
  | RoomCreatedMessage
  | RoomJoinedMessage
  | RoomLeftMessage
  | RoomUpdateMessage
  | RoomClosedMessage
  | PlayerJoinedMessage
  | PlayerLeftMessage
  | DeckSelectedMessage
  | ChatReceivedMessage
  | GameStartingMessage
  | QueueJoinedMessage
  | QueueLeftMessage
  | QueueUpdateMessage
  | MatchFoundMessage
  | MatchConfirmedMessage
  | MatchCancelledMessage
  | GameStateMessage
  | ActionResultMessage
  | ActionRejectedMessage
  | StateDeltaMessage
  | StateSyncMessage
  | GameStartedMessage
  | GameEndedMessage
  | TurnChangedMessage
  | PhaseChangedMessage
  | PriorityChangedMessage
  | PlayerConcededMessage
  | PlayerDisconnectedMessage
  | PlayerReconnectedMessage
  | ReconnectSuccessMessage
  | ReconnectFailureMessage
  | ReplayActionsMessage;

export type Message = ClientMessage | ServerMessage;

// ============================================================================
// Message Utilities
// ============================================================================

/**
 * Create a message ID
 */
export function createMessageId(): string {
  return `msg_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
}

/**
 * Create a base message with common fields
 */
export function createBaseMessage<T extends MessageType>(type: T): { type: T; id: string; timestamp: number } {
  return {
    type,
    id: createMessageId(),
    timestamp: Date.now(),
  };
}

/**
 * Serialize a message for transport
 */
export function serializeMessage(message: Message): string {
  return JSON.stringify(message);
}

/**
 * Deserialize a message from transport
 */
export function deserializeMessage(data: string): Message | null {
  try {
    const parsed = JSON.parse(data);
    if (!parsed.type || !parsed.id || !parsed.timestamp) {
      return null;
    }
    return parsed as Message;
  } catch {
    return null;
  }
}

/**
 * Type guard for checking message type
 */
export function isMessageType<T extends MessageType>(
  message: Message,
  type: T
): message is Extract<Message, { type: T }> {
  return message.type === type;
}
