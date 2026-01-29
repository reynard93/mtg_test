/**
 * Multiplayer Store
 * 
 * Central state management for multiplayer functionality using Zustand.
 * Integrates with NetworkManager, GameSyncManager, LobbyManager, and MatchmakingManager.
 */

import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { 
  ConnectionState, 
  ConnectionInfo,
  getNetwork, 
  NetworkManager 
} from '../multiplayer/network';
import { 
  GameSyncManager, 
  SyncState, 
  SyncStatus,
  getGameSync 
} from '../multiplayer/gameSync';
import { 
  LobbyManager, 
  LobbyState, 
  ChatMessage,
  getLobby 
} from '../multiplayer/lobby';
import { 
  MatchmakingManager, 
  MatchmakingState, 
  MatchmakingStatus,
  getMatchmaking 
} from '../multiplayer/matchmaking';
import {
  RoomState,
  RoomPlayer,
  QueueType,
  SerializableGameState,
  OpponentInfo,
} from '../multiplayer/messages';
import { Deck, GameFormat } from '../types';

// ============================================================================
// Types
// ============================================================================

export interface MultiplayerStore {
  // Connection state
  isConnected: boolean;
  isConnecting: boolean;
  isOfflineMode: boolean;
  connectionState: ConnectionState;
  connectionInfo: ConnectionInfo | null;
  latency: number;
  
  // Authentication
  playerId: string | null;
  playerName: string | null;
  sessionToken: string | null;
  isAuthenticated: boolean;
  
  // Lobby state
  currentRoom: RoomState | null;
  isInRoom: boolean;
  isRoomHost: boolean;
  chatHistory: ChatMessage[];
  
  // Matchmaking state
  matchmakingStatus: MatchmakingStatus;
  isSearching: boolean;
  queuePosition: number | null;
  estimatedWait: number | null;
  pendingMatch: {
    matchId: string;
    opponent: OpponentInfo;
    acceptDeadline: number;
  } | null;
  
  // Game sync state
  syncStatus: SyncStatus;
  currentGameId: string | null;
  gameState: SerializableGameState | null;
  opponentInfo: OpponentInfo | null;
  pendingActionsCount: number;
  
  // Actions
  connect: () => Promise<boolean>;
  disconnect: () => void;
  enableOfflineMode: () => void;
  disableOfflineMode: () => void;
  
  authenticate: (playerId: string, playerName: string, token?: string) => void;
  logout: () => void;
  
  createRoom: (name: string, format: GameFormat, isPrivate?: boolean) => void;
  joinRoom: (roomCode: string, password?: string) => void;
  leaveRoom: () => void;
  setReady: () => void;
  setUnready: () => void;
  selectDeck: (deck: Deck) => void;
  sendChat: (message: string) => void;
  startGame: () => void;
  
  joinQueue: (queueType: QueueType, deck: Deck) => void;
  leaveQueue: () => void;
  acceptMatch: () => void;
  declineMatch: () => void;
  
  initGame: (gameId: string, initialState?: SerializableGameState) => void;
  endGame: () => void;
  
  // Internal actions (for manager updates)
  _setConnectionInfo: (info: ConnectionInfo) => void;
  _setLobbyState: (state: LobbyState) => void;
  _setMatchmakingState: (state: MatchmakingState) => void;
  _setSyncState: (state: SyncState) => void;
  _setGameState: (state: SerializableGameState | null) => void;
  _addChatMessage: (message: ChatMessage) => void;
}

// ============================================================================
// Store Creation
// ============================================================================

export const useMultiplayerStore = create<MultiplayerStore>()(
  subscribeWithSelector((set, get) => {
    // Get manager references
    let network: NetworkManager | null = null;
    let gameSync: GameSyncManager | null = null;
    let lobby: LobbyManager | null = null;
    let matchmaking: MatchmakingManager | null = null;
    
    // Cleanup functions
    const cleanupFns: Array<() => void> = [];

    // Initialize managers and set up subscriptions
    const initializeManagers = () => {
      network = getNetwork();
      gameSync = getGameSync();
      lobby = getLobby();
      matchmaking = getMatchmaking();

      // Subscribe to network changes
      cleanupFns.push(
        network.onConnectionChange((info) => {
          get()._setConnectionInfo(info);
        })
      );

      // Subscribe to lobby changes
      cleanupFns.push(
        lobby.onRoomChange((room) => {
          set({
            currentRoom: room,
            isInRoom: room !== null,
            isRoomHost: room?.hostId === get().playerId,
          });
        })
      );

      cleanupFns.push(
        lobby.onChat((message) => {
          get()._addChatMessage(message);
        })
      );

      // Subscribe to matchmaking changes
      cleanupFns.push(
        matchmaking.onStatusChange((status) => {
          set({
            matchmakingStatus: status,
            isSearching: status === MatchmakingStatus.Searching,
          });
        })
      );

      cleanupFns.push(
        matchmaking.onQueueChange((queue) => {
          set({
            queuePosition: queue?.position ?? null,
            estimatedWait: queue?.estimatedWait ?? null,
          });
        })
      );

      cleanupFns.push(
        matchmaking.onMatchChange((match) => {
          set({
            pendingMatch: match ? {
              matchId: match.matchId,
              opponent: match.opponent,
              acceptDeadline: match.acceptDeadline,
            } : null,
          });
        })
      );

      // Subscribe to sync changes
      cleanupFns.push(
        gameSync.onSyncStateChange((state) => {
          get()._setSyncState(state);
        })
      );

      cleanupFns.push(
        gameSync.onStateChange((state) => {
          get()._setGameState(state);
        })
      );
    };

    // Initialize on store creation
    setTimeout(initializeManagers, 0);

    return {
      // Initial state
      isConnected: false,
      isConnecting: false,
      isOfflineMode: false,
      connectionState: ConnectionState.Disconnected,
      connectionInfo: null,
      latency: 0,
      
      playerId: null,
      playerName: null,
      sessionToken: null,
      isAuthenticated: false,
      
      currentRoom: null,
      isInRoom: false,
      isRoomHost: false,
      chatHistory: [],
      
      matchmakingStatus: MatchmakingStatus.Idle,
      isSearching: false,
      queuePosition: null,
      estimatedWait: null,
      pendingMatch: null,
      
      syncStatus: SyncStatus.Synced,
      currentGameId: null,
      gameState: null,
      opponentInfo: null,
      pendingActionsCount: 0,

      // Connection actions
      connect: async () => {
        set({ isConnecting: true });
        const success = await getNetwork().connect();
        set({ 
          isConnecting: false,
          isConnected: success,
        });
        return success;
      },

      disconnect: () => {
        getNetwork().disconnect();
        set({
          isConnected: false,
          connectionState: ConnectionState.Disconnected,
        });
      },

      enableOfflineMode: () => {
        getNetwork().enableOfflineMode();
        getGameSync().enableOfflineMode();
        set({
          isOfflineMode: true,
          isConnected: true,
          connectionState: ConnectionState.Connected,
        });
      },

      disableOfflineMode: () => {
        getNetwork().disableOfflineMode();
        getGameSync().disableOfflineMode();
        set({
          isOfflineMode: false,
          isConnected: false,
          connectionState: ConnectionState.Disconnected,
        });
      },

      // Authentication actions
      authenticate: (playerId, playerName, token) => {
        const sessionToken = token || `session_${Date.now()}`;
        
        getNetwork().setPlayerId(playerId);
        getNetwork().setSessionToken(sessionToken);
        getLobby().setPlayerId(playerId);
        getMatchmaking().setPlayerId(playerId);
        
        set({
          playerId,
          playerName,
          sessionToken,
          isAuthenticated: true,
        });
      },

      logout: () => {
        getLobby().destroy();
        getMatchmaking().destroy();
        getNetwork().disconnect();
        
        set({
          playerId: null,
          playerName: null,
          sessionToken: null,
          isAuthenticated: false,
          currentRoom: null,
          isInRoom: false,
          chatHistory: [],
        });
      },

      // Lobby actions
      createRoom: (name, format, isPrivate = false) => {
        getLobby().createRoom({ name, format, isPrivate });
      },

      joinRoom: (roomCode, password) => {
        getLobby().joinRoom(roomCode, password);
      },

      leaveRoom: () => {
        getLobby().leaveRoom();
        set({ chatHistory: [] });
      },

      setReady: () => {
        getLobby().setReady();
      },

      setUnready: () => {
        getLobby().setUnready();
      },

      selectDeck: (deck) => {
        getLobby().selectDeck(deck.id, deck);
      },

      sendChat: (message) => {
        getLobby().sendChat(message);
      },

      startGame: () => {
        getLobby().startGame();
      },

      // Matchmaking actions
      joinQueue: (queueType, deck) => {
        getMatchmaking().joinQueue(queueType, deck);
      },

      leaveQueue: () => {
        getMatchmaking().leaveQueue();
      },

      acceptMatch: () => {
        getMatchmaking().acceptMatch();
      },

      declineMatch: () => {
        getMatchmaking().declineMatch();
      },

      // Game sync actions
      initGame: (gameId, initialState) => {
        const { playerId } = get();
        if (!playerId) return;
        
        getGameSync().initGame(gameId, playerId, initialState);
        
        // Extract opponent info from state
        let opponentInfo: OpponentInfo | null = null;
        if (initialState) {
          const opponent = initialState.players.find(p => p.id !== playerId);
          if (opponent) {
            opponentInfo = {
              id: opponent.id,
              name: opponent.name,
            };
          }
        }
        
        set({
          currentGameId: gameId,
          gameState: initialState || null,
          opponentInfo,
        });
      },

      endGame: () => {
        getGameSync().endGame();
        set({
          currentGameId: null,
          gameState: null,
          opponentInfo: null,
          syncStatus: SyncStatus.Synced,
          pendingActionsCount: 0,
        });
      },

      // Internal actions
      _setConnectionInfo: (info) => {
        set({
          connectionState: info.state,
          isConnected: info.state === ConnectionState.Connected,
          isConnecting: info.state === ConnectionState.Connecting || 
                        info.state === ConnectionState.Reconnecting,
          latency: info.latency,
          connectionInfo: info,
        });
      },

      _setLobbyState: (state) => {
        set({
          currentRoom: state.currentRoom,
          isInRoom: state.currentRoom !== null,
          isRoomHost: state.isHost,
          chatHistory: state.chatHistory,
        });
      },

      _setMatchmakingState: (state) => {
        set({
          matchmakingStatus: state.status,
          isSearching: state.status === MatchmakingStatus.Searching,
          queuePosition: state.queue?.position ?? null,
          estimatedWait: state.queue?.estimatedWait ?? null,
          pendingMatch: state.match ? {
            matchId: state.match.matchId,
            opponent: state.match.opponent,
            acceptDeadline: state.match.acceptDeadline,
          } : null,
        });
      },

      _setSyncState: (state) => {
        set({
          syncStatus: state.status,
          pendingActionsCount: state.pendingActions,
        });
      },

      _setGameState: (state) => {
        set({ gameState: state });
      },

      _addChatMessage: (message) => {
        set((prev) => ({
          chatHistory: [...prev.chatHistory.slice(-99), message],
        }));
      },
    };
  })
);

// ============================================================================
// Selectors
// ============================================================================

export const selectConnectionState = (state: MultiplayerStore) => ({
  isConnected: state.isConnected,
  isConnecting: state.isConnecting,
  isOfflineMode: state.isOfflineMode,
  connectionState: state.connectionState,
  latency: state.latency,
});

export const selectAuthState = (state: MultiplayerStore) => ({
  playerId: state.playerId,
  playerName: state.playerName,
  isAuthenticated: state.isAuthenticated,
});

export const selectLobbyState = (state: MultiplayerStore) => ({
  currentRoom: state.currentRoom,
  isInRoom: state.isInRoom,
  isRoomHost: state.isRoomHost,
  chatHistory: state.chatHistory,
});

export const selectMatchmakingState = (state: MultiplayerStore) => ({
  status: state.matchmakingStatus,
  isSearching: state.isSearching,
  queuePosition: state.queuePosition,
  estimatedWait: state.estimatedWait,
  pendingMatch: state.pendingMatch,
});

export const selectGameState = (state: MultiplayerStore) => ({
  currentGameId: state.currentGameId,
  gameState: state.gameState,
  opponentInfo: state.opponentInfo,
  syncStatus: state.syncStatus,
  pendingActionsCount: state.pendingActionsCount,
});

// ============================================================================
// Hooks
// ============================================================================

/**
 * Hook for connection-related state and actions
 */
export function useMultiplayerConnection() {
  const state = useMultiplayerStore(selectConnectionState);
  const connect = useMultiplayerStore((s) => s.connect);
  const disconnect = useMultiplayerStore((s) => s.disconnect);
  const enableOfflineMode = useMultiplayerStore((s) => s.enableOfflineMode);
  const disableOfflineMode = useMultiplayerStore((s) => s.disableOfflineMode);

  return {
    ...state,
    connect,
    disconnect,
    enableOfflineMode,
    disableOfflineMode,
  };
}

/**
 * Hook for authentication state and actions
 */
export function useMultiplayerAuth() {
  const state = useMultiplayerStore(selectAuthState);
  const authenticate = useMultiplayerStore((s) => s.authenticate);
  const logout = useMultiplayerStore((s) => s.logout);

  return {
    ...state,
    authenticate,
    logout,
  };
}

/**
 * Hook for lobby state and actions
 */
export function useMultiplayerLobby() {
  const state = useMultiplayerStore(selectLobbyState);
  const createRoom = useMultiplayerStore((s) => s.createRoom);
  const joinRoom = useMultiplayerStore((s) => s.joinRoom);
  const leaveRoom = useMultiplayerStore((s) => s.leaveRoom);
  const setReady = useMultiplayerStore((s) => s.setReady);
  const setUnready = useMultiplayerStore((s) => s.setUnready);
  const selectDeck = useMultiplayerStore((s) => s.selectDeck);
  const sendChat = useMultiplayerStore((s) => s.sendChat);
  const startGame = useMultiplayerStore((s) => s.startGame);

  return {
    ...state,
    createRoom,
    joinRoom,
    leaveRoom,
    setReady,
    setUnready,
    selectDeck,
    sendChat,
    startGame,
  };
}

/**
 * Hook for matchmaking state and actions
 */
export function useMultiplayerMatchmaking() {
  const state = useMultiplayerStore(selectMatchmakingState);
  const joinQueue = useMultiplayerStore((s) => s.joinQueue);
  const leaveQueue = useMultiplayerStore((s) => s.leaveQueue);
  const acceptMatch = useMultiplayerStore((s) => s.acceptMatch);
  const declineMatch = useMultiplayerStore((s) => s.declineMatch);

  return {
    ...state,
    joinQueue,
    leaveQueue,
    acceptMatch,
    declineMatch,
  };
}

/**
 * Hook for game state and sync
 */
export function useMultiplayerGame() {
  const state = useMultiplayerStore(selectGameState);
  const initGame = useMultiplayerStore((s) => s.initGame);
  const endGame = useMultiplayerStore((s) => s.endGame);

  return {
    ...state,
    initGame,
    endGame,
  };
}
