/**
 * Multiplayer Module Tests
 * 
 * Tests for network layer, game sync, lobby, and matchmaking functionality.
 */

import {
  // Messages
  MessageType,
  ErrorCode,
  QueueType,
  RoomStatus,
  createMessageId,
  createBaseMessage,
  serializeMessage,
  deserializeMessage,
  isMessageType,
  // Types
  type ClientMessage,
  type ServerMessage,
  type PingMessage,
  type PongMessage,
  type RoomState,
  type RoomSettings,
  type SerializableGameState,
} from '../multiplayer/messages';

import {
  NetworkManager,
  ConnectionState,
} from '../multiplayer/network';

import {
  GameSyncManager,
  SyncStatus,
} from '../multiplayer/gameSync';

import {
  LobbyManager,
  LobbyEventType,
} from '../multiplayer/lobby';

import {
  MatchmakingManager,
  MatchmakingStatus,
} from '../multiplayer/matchmaking';

import { GameFormat, Phase, Step, GameActionType } from '../types';

// ============================================================================
// Message Protocol Tests
// ============================================================================

describe('Message Protocol', () => {
  describe('createMessageId', () => {
    it('should create unique message IDs', () => {
      const id1 = createMessageId();
      const id2 = createMessageId();
      
      expect(id1).not.toBe(id2);
      expect(id1).toMatch(/^msg_\d+_[a-z0-9]+$/);
    });
  });

  describe('createBaseMessage', () => {
    it('should create message with required fields', () => {
      const message = createBaseMessage(MessageType.Ping);
      
      expect(message.type).toBe(MessageType.Ping);
      expect(message.id).toBeDefined();
      expect(message.timestamp).toBeDefined();
      expect(message.timestamp).toBeLessThanOrEqual(Date.now());
    });
  });

  describe('serializeMessage', () => {
    it('should serialize message to JSON string', () => {
      const message: PingMessage = {
        ...createBaseMessage(MessageType.Ping),
        type: MessageType.Ping,
      };
      
      const serialized = serializeMessage(message);
      expect(typeof serialized).toBe('string');
      
      const parsed = JSON.parse(serialized);
      expect(parsed.type).toBe(MessageType.Ping);
    });
  });

  describe('deserializeMessage', () => {
    it('should deserialize valid message', () => {
      const message: PingMessage = {
        ...createBaseMessage(MessageType.Ping),
        type: MessageType.Ping,
      };
      const serialized = serializeMessage(message);
      
      const deserialized = deserializeMessage(serialized);
      expect(deserialized).not.toBeNull();
      expect(deserialized?.type).toBe(MessageType.Ping);
    });

    it('should return null for invalid JSON', () => {
      const result = deserializeMessage('not json');
      expect(result).toBeNull();
    });

    it('should return null for message missing required fields', () => {
      const result = deserializeMessage('{"foo": "bar"}');
      expect(result).toBeNull();
    });
  });

  describe('isMessageType', () => {
    it('should correctly identify message type', () => {
      const pingMessage: PingMessage = {
        ...createBaseMessage(MessageType.Ping),
        type: MessageType.Ping,
      };
      
      expect(isMessageType(pingMessage, MessageType.Ping)).toBe(true);
      expect(isMessageType(pingMessage, MessageType.Pong)).toBe(false);
    });
  });
});

// ============================================================================
// Network Manager Tests
// ============================================================================

describe('NetworkManager', () => {
  let network: NetworkManager;

  beforeEach(() => {
    network = new NetworkManager({
      serverUrl: 'wss://test.example.com/ws',
      clientVersion: '1.0.0',
      deviceId: 'test-device',
    });
  });

  afterEach(() => {
    network.disconnect();
  });

  describe('initial state', () => {
    it('should start disconnected', () => {
      expect(network.isConnected).toBe(false);
      expect(network.state).toBe(ConnectionState.Disconnected);
    });

    it('should not be in offline mode', () => {
      expect(network.isOffline).toBe(false);
    });

    it('should have zero latency', () => {
      expect(network.currentLatency).toBe(0);
    });
  });

  describe('offline mode', () => {
    it('should enable offline mode', () => {
      network.enableOfflineMode();
      
      expect(network.isOffline).toBe(true);
      expect(network.isConnected).toBe(true);
      expect(network.state).toBe(ConnectionState.Connected);
    });

    it('should disable offline mode', () => {
      network.enableOfflineMode();
      network.disableOfflineMode();
      
      expect(network.isOffline).toBe(false);
      expect(network.isConnected).toBe(false);
    });
  });

  describe('connection info', () => {
    it('should return connection info', () => {
      const info = network.getConnectionInfo();
      
      expect(info.state).toBe(ConnectionState.Disconnected);
      expect(info.latency).toBe(0);
      expect(info.reconnectAttempt).toBe(0);
    });
  });

  describe('event handlers', () => {
    it('should register and unregister connection handler', () => {
      const handler = jest.fn();
      const unsubscribe = network.onConnectionChange(handler);
      
      // Handler is called immediately with current state
      expect(handler).toHaveBeenCalledTimes(1);
      
      unsubscribe();
      network.enableOfflineMode();
      
      // Handler should have been called once more before unsubscribe
      // But not after since we unsubscribed
    });

    it('should register and unregister error handler', () => {
      const handler = jest.fn();
      const unsubscribe = network.onError(handler);
      
      unsubscribe();
      // No errors to trigger, just verify no crashes
    });

    it('should register and unregister message handler', () => {
      const handler = jest.fn();
      const unsubscribe = network.onMessage(handler);
      
      unsubscribe();
      // Verify cleanup works without errors
    });
  });

  describe('player and session management', () => {
    it('should set player ID', () => {
      network.setPlayerId('player-123');
      // No getter, but should not throw
    });

    it('should set session token', () => {
      network.setSessionToken('token-456');
      // No getter, but should not throw
    });
  });
});

// ============================================================================
// Game Sync Manager Tests
// ============================================================================

describe('GameSyncManager', () => {
  let sync: GameSyncManager;

  beforeEach(() => {
    sync = new GameSyncManager({
      enablePrediction: true,
      enableDeltaUpdates: true,
    });
  });

  afterEach(() => {
    sync.destroy();
  });

  describe('initial state', () => {
    it('should have no active game', () => {
      expect(sync.getGameId()).toBeNull();
      expect(sync.getState()).toBeNull();
    });

    it('should have synced status', () => {
      const state = sync.getSyncState();
      expect(state.status).toBe(SyncStatus.Synced);
      expect(state.pendingActions).toBe(0);
    });

    it('should not have pending actions', () => {
      expect(sync.hasPendingActions()).toBe(false);
    });
  });

  describe('game initialization', () => {
    it('should initialize game with ID and player', () => {
      const mockState: SerializableGameState = {
        id: 'game-123',
        format: GameFormat.Standard,
        players: [
          { id: 'player-1', name: 'Player 1', life: 20, handSize: 7, librarySize: 53, graveyardSize: 0, exileSize: 0, manaPool: {}, battlefield: [], graveyard: [], exile: [] },
          { id: 'player-2', name: 'Player 2', life: 20, handSize: 7, librarySize: 53, graveyardSize: 0, exileSize: 0, manaPool: {}, battlefield: [], graveyard: [], exile: [] },
        ],
        activePlayerId: 'player-1',
        priorityPlayerId: 'player-1',
        turn: 1,
        phase: Phase.Beginning,
        step: Step.Untap,
        stack: [],
        isGameOver: false,
        winners: [],
        timestamp: Date.now(),
      };

      sync.initGame('game-123', 'player-1', mockState);

      expect(sync.getGameId()).toBe('game-123');
      expect(sync.getState()).not.toBeNull();
      expect(sync.getState()?.id).toBe('game-123');
    });

    it('should end game and clear state', () => {
      sync.initGame('game-123', 'player-1');
      sync.endGame();

      expect(sync.getGameId()).toBeNull();
      expect(sync.getState()).toBeNull();
    });
  });

  describe('offline mode', () => {
    it('should enable offline mode', () => {
      sync.enableOfflineMode();
      const state = sync.getSyncState();
      expect(state.status).toBe(SyncStatus.Offline);
    });

    it('should disable offline mode', () => {
      sync.enableOfflineMode();
      sync.disableOfflineMode();
      const state = sync.getSyncState();
      expect(state.status).toBe(SyncStatus.Synced);
    });
  });

  describe('action submission', () => {
    beforeEach(() => {
      sync.enableOfflineMode();
      sync.initGame('game-123', 'player-1', {
        id: 'game-123',
        format: GameFormat.Standard,
        players: [],
        activePlayerId: 'player-1',
        priorityPlayerId: 'player-1',
        turn: 1,
        phase: Phase.PrecombatMain,
        step: null,
        stack: [],
        isGameOver: false,
        winners: [],
        timestamp: Date.now(),
      });
    });

    it('should throw error when no game is active', () => {
      sync.endGame();
      
      expect(() => {
        sync.submitAction({
          type: GameActionType.PassPriority,
          playerId: 'player-1',
          data: {},
          timestamp: Date.now(),
        });
      }).toThrow('No active game');
    });

    it('should submit action and return action ID', () => {
      const actionId = sync.submitAction({
        type: GameActionType.PassPriority,
        playerId: 'player-1',
        data: {},
        timestamp: Date.now(),
      });

      expect(actionId).toBeDefined();
      expect(actionId).toMatch(/^action_/);
    });
  });

  describe('event subscriptions', () => {
    it('should subscribe to sync state changes', () => {
      const handler = jest.fn();
      const unsubscribe = sync.onSyncStateChange(handler);
      
      // Handler called immediately with current state
      expect(handler).toHaveBeenCalled();
      
      unsubscribe();
    });

    it('should subscribe to state changes', () => {
      const handler = jest.fn();
      const unsubscribe = sync.onStateChange(handler);
      
      unsubscribe();
    });

    it('should subscribe to action results', () => {
      const handler = jest.fn();
      const unsubscribe = sync.onActionResult(handler);
      
      unsubscribe();
    });
  });
});

// ============================================================================
// Lobby Manager Tests
// ============================================================================

describe('LobbyManager', () => {
  let lobby: LobbyManager;

  beforeEach(() => {
    lobby = new LobbyManager({
      maxChatHistory: 50,
    });
  });

  afterEach(() => {
    lobby.destroy();
  });

  describe('initial state', () => {
    it('should have no current room', () => {
      expect(lobby.getRoom()).toBeNull();
    });

    it('should have empty chat history', () => {
      expect(lobby.getChatHistory()).toHaveLength(0);
    });

    it('should not be host', () => {
      expect(lobby.isHost()).toBe(false);
    });

    it('should not be ready', () => {
      expect(lobby.isReady()).toBe(false);
    });
  });

  describe('state retrieval', () => {
    it('should return lobby state', () => {
      const state = lobby.getState();
      
      expect(state.currentRoom).toBeNull();
      expect(state.isHost).toBe(false);
      expect(state.isReady).toBe(false);
      expect(state.selectedDeckId).toBeNull();
      expect(state.chatHistory).toHaveLength(0);
    });

    it('should return players list', () => {
      const players = lobby.getPlayers();
      expect(players).toHaveLength(0);
    });

    it('should return null opponent when no room', () => {
      expect(lobby.getOpponent()).toBeNull();
    });
  });

  describe('game start validation', () => {
    it('should not allow starting game without room', () => {
      expect(lobby.canStartGame()).toBe(false);
    });
  });

  describe('chat operations', () => {
    it('should clear chat history', () => {
      lobby.clearChat();
      expect(lobby.getChatHistory()).toHaveLength(0);
    });
  });

  describe('event subscriptions', () => {
    it('should subscribe to room changes', () => {
      const handler = jest.fn();
      const unsubscribe = lobby.onRoomChange(handler);
      
      // Handler called immediately with null
      expect(handler).toHaveBeenCalledWith(null);
      
      unsubscribe();
    });

    it('should subscribe to chat messages', () => {
      const handler = jest.fn();
      const unsubscribe = lobby.onChat(handler);
      
      unsubscribe();
    });

    it('should subscribe to lobby events', () => {
      const handler = jest.fn();
      const unsubscribe = lobby.onEvent(handler);
      
      unsubscribe();
    });
  });
});

// ============================================================================
// Matchmaking Manager Tests
// ============================================================================

describe('MatchmakingManager', () => {
  let matchmaking: MatchmakingManager;

  beforeEach(() => {
    matchmaking = new MatchmakingManager({
      acceptTimeout: 30000,
      autoAccept: false,
    });
  });

  afterEach(() => {
    matchmaking.destroy();
  });

  describe('initial state', () => {
    it('should be idle', () => {
      expect(matchmaking.getStatus()).toBe(MatchmakingStatus.Idle);
    });

    it('should not be searching', () => {
      expect(matchmaking.isSearching()).toBe(false);
    });

    it('should not have match found', () => {
      expect(matchmaking.hasMatchFound()).toBe(false);
    });

    it('should have null queue state', () => {
      expect(matchmaking.getQueueState()).toBeNull();
    });

    it('should have null match state', () => {
      expect(matchmaking.getMatchState()).toBeNull();
    });
  });

  describe('state retrieval', () => {
    it('should return full matchmaking state', () => {
      const state = matchmaking.getState();
      
      expect(state.status).toBe(MatchmakingStatus.Idle);
      expect(state.queue).toBeNull();
      expect(state.match).toBeNull();
      expect(state.lastError).toBeNull();
    });

    it('should return zero queue time when not in queue', () => {
      expect(matchmaking.getQueueTime()).toBe(0);
    });

    it('should return zero accept time remaining when no match', () => {
      expect(matchmaking.getAcceptTimeRemaining()).toBe(0);
    });
  });

  describe('waiting for opponent', () => {
    it('should not be waiting for opponent when idle', () => {
      expect(matchmaking.isWaitingForOpponent()).toBe(false);
    });
  });

  describe('event subscriptions', () => {
    it('should subscribe to status changes', () => {
      const handler = jest.fn();
      const unsubscribe = matchmaking.onStatusChange(handler);
      
      // Handler called immediately with current status
      expect(handler).toHaveBeenCalledWith(MatchmakingStatus.Idle);
      
      unsubscribe();
    });

    it('should subscribe to queue changes', () => {
      const handler = jest.fn();
      const unsubscribe = matchmaking.onQueueChange(handler);
      
      // Handler called immediately with null
      expect(handler).toHaveBeenCalledWith(null);
      
      unsubscribe();
    });

    it('should subscribe to match changes', () => {
      const handler = jest.fn();
      const unsubscribe = matchmaking.onMatchChange(handler);
      
      // Handler called immediately with null
      expect(handler).toHaveBeenCalledWith(null);
      
      unsubscribe();
    });

    it('should subscribe to matchmaking events', () => {
      const handler = jest.fn();
      const unsubscribe = matchmaking.onEvent(handler);
      
      unsubscribe();
    });
  });
});

// ============================================================================
// Integration Tests
// ============================================================================

describe('Multiplayer Integration', () => {
  describe('message serialization roundtrip', () => {
    it('should roundtrip ping message', () => {
      const original: PingMessage = {
        ...createBaseMessage(MessageType.Ping),
        type: MessageType.Ping,
      };
      
      const serialized = serializeMessage(original);
      const deserialized = deserializeMessage(serialized);
      
      expect(deserialized?.type).toBe(original.type);
      expect(deserialized?.id).toBe(original.id);
    });

    it('should roundtrip room state in message', () => {
      const roomState: RoomState = {
        id: 'room-123',
        code: 'ABC123',
        name: 'Test Room',
        hostId: 'player-1',
        settings: {
          name: 'Test Room',
          format: GameFormat.Standard,
          isPrivate: false,
          maxPlayers: 2,
          allowSpectators: false,
        },
        players: [
          {
            id: 'player-1',
            name: 'Player One',
            isReady: false,
            isHost: true,
            joinedAt: Date.now(),
          },
        ],
        spectators: [],
        status: RoomStatus.Waiting,
        createdAt: Date.now(),
      };

      const serialized = JSON.stringify(roomState);
      const deserialized = JSON.parse(serialized);
      
      expect(deserialized.id).toBe(roomState.id);
      expect(deserialized.code).toBe(roomState.code);
      expect(deserialized.players).toHaveLength(1);
    });
  });

  describe('error codes', () => {
    it('should have all expected error codes', () => {
      expect(ErrorCode.Unknown).toBe('unknown');
      expect(ErrorCode.InvalidMessage).toBe('invalid_message');
      expect(ErrorCode.Unauthorized).toBe('unauthorized');
      expect(ErrorCode.RoomNotFound).toBe('room_not_found');
      expect(ErrorCode.RoomFull).toBe('room_full');
      expect(ErrorCode.InvalidAction).toBe('invalid_action');
      expect(ErrorCode.NotYourTurn).toBe('not_your_turn');
      expect(ErrorCode.GameNotFound).toBe('game_not_found');
    });
  });

  describe('queue types', () => {
    it('should have casual and ranked queue types', () => {
      expect(QueueType.Casual).toBe('casual');
      expect(QueueType.Ranked).toBe('ranked');
    });
  });

  describe('room statuses', () => {
    it('should have all room status values', () => {
      expect(RoomStatus.Waiting).toBe('waiting');
      expect(RoomStatus.Starting).toBe('starting');
      expect(RoomStatus.InGame).toBe('in_game');
      expect(RoomStatus.Finished).toBe('finished');
      expect(RoomStatus.Closed).toBe('closed');
    });
  });

  describe('sync statuses', () => {
    it('should have all sync status values', () => {
      expect(SyncStatus.Synced).toBe('synced');
      expect(SyncStatus.Pending).toBe('pending');
      expect(SyncStatus.Conflict).toBe('conflict');
      expect(SyncStatus.Desynced).toBe('desynced');
      expect(SyncStatus.Offline).toBe('offline');
    });
  });

  describe('matchmaking statuses', () => {
    it('should have all matchmaking status values', () => {
      expect(MatchmakingStatus.Idle).toBe('idle');
      expect(MatchmakingStatus.Searching).toBe('searching');
      expect(MatchmakingStatus.MatchFound).toBe('match_found');
      expect(MatchmakingStatus.Accepting).toBe('accepting');
      expect(MatchmakingStatus.Confirmed).toBe('confirmed');
      expect(MatchmakingStatus.Cancelled).toBe('cancelled');
      expect(MatchmakingStatus.Error).toBe('error');
    });
  });

  describe('connection states', () => {
    it('should have all connection state values', () => {
      expect(ConnectionState.Disconnected).toBe('disconnected');
      expect(ConnectionState.Connecting).toBe('connecting');
      expect(ConnectionState.Connected).toBe('connected');
      expect(ConnectionState.Reconnecting).toBe('reconnecting');
      expect(ConnectionState.Failed).toBe('failed');
    });
  });

  describe('lobby event types', () => {
    it('should have all lobby event type values', () => {
      expect(LobbyEventType.RoomCreated).toBe('room_created');
      expect(LobbyEventType.RoomJoined).toBe('room_joined');
      expect(LobbyEventType.RoomLeft).toBe('room_left');
      expect(LobbyEventType.PlayerJoined).toBe('player_joined');
      expect(LobbyEventType.PlayerLeft).toBe('player_left');
      expect(LobbyEventType.GameStarting).toBe('game_starting');
    });
  });
});
