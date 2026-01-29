/**
 * Network Layer
 * 
 * Handles WebSocket connection management, reconnection, heartbeat,
 * and message transport for the multiplayer system.
 */

import {
  Message,
  ClientMessage,
  ServerMessage,
  MessageType,
  PingMessage,
  PongMessage,
  ConnectMessage,
  DisconnectMessage,
  ReconnectMessage,
  ErrorMessage,
  ErrorCode,
  createBaseMessage,
  serializeMessage,
  deserializeMessage,
} from './messages';

// ============================================================================
// Types
// ============================================================================

export enum ConnectionState {
  Disconnected = 'disconnected',
  Connecting = 'connecting',
  Connected = 'connected',
  Reconnecting = 'reconnecting',
  Failed = 'failed',
}

export interface NetworkConfig {
  serverUrl: string;
  reconnectAttempts: number;
  reconnectDelay: number;
  reconnectDelayMax: number;
  heartbeatInterval: number;
  heartbeatTimeout: number;
  messageTimeout: number;
  clientVersion: string;
  deviceId: string;
}

export interface ConnectionInfo {
  state: ConnectionState;
  latency: number;
  lastConnected: number | null;
  reconnectAttempt: number;
  serverTime: number | null;
}

export type MessageHandler = (message: ServerMessage) => void;
export type ConnectionHandler = (info: ConnectionInfo) => void;
export type ErrorHandler = (error: NetworkError) => void;

export interface NetworkError {
  code: string;
  message: string;
  recoverable: boolean;
  originalError?: Error;
}

interface PendingMessage {
  message: ClientMessage;
  resolve: (value: boolean) => void;
  reject: (error: NetworkError) => void;
  timeout: NodeJS.Timeout;
  sentAt: number;
}

// ============================================================================
// Default Configuration
// ============================================================================

const DEFAULT_CONFIG: NetworkConfig = {
  serverUrl: 'wss://game.example.com/ws',
  reconnectAttempts: 5,
  reconnectDelay: 1000,
  reconnectDelayMax: 30000,
  heartbeatInterval: 30000,
  heartbeatTimeout: 10000,
  messageTimeout: 30000,
  clientVersion: '1.0.0',
  deviceId: 'unknown',
};

// ============================================================================
// Network Manager
// ============================================================================

export class NetworkManager {
  private config: NetworkConfig;
  private socket: WebSocket | null = null;
  private connectionState: ConnectionState = ConnectionState.Disconnected;
  private reconnectAttempt = 0;
  private reconnectTimeout: NodeJS.Timeout | null = null;
  private heartbeatTimer: NodeJS.Timeout | null = null;
  private heartbeatTimeout: NodeJS.Timeout | null = null;
  private lastPongTime: number = 0;
  private latency: number = 0;
  private lastConnectedTime: number | null = null;
  private serverTimeOffset: number = 0;
  
  private messageHandlers: Set<MessageHandler> = new Set();
  private connectionHandlers: Set<ConnectionHandler> = new Set();
  private errorHandlers: Set<ErrorHandler> = new Set();
  private typeHandlers: Map<MessageType, Set<MessageHandler>> = new Map();
  
  private pendingMessages: Map<string, PendingMessage> = new Map();
  private messageQueue: ClientMessage[] = [];
  
  private sessionToken: string | null = null;
  private playerId: string | null = null;
  private isOfflineMode: boolean = false;

  constructor(config: Partial<NetworkConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  // ==========================================================================
  // Connection Management
  // ==========================================================================

  /**
   * Connect to the game server
   */
  async connect(): Promise<boolean> {
    if (this.connectionState === ConnectionState.Connected) {
      return true;
    }

    if (this.connectionState === ConnectionState.Connecting) {
      return this.waitForConnection();
    }

    this.setConnectionState(ConnectionState.Connecting);

    try {
      await this.createConnection();
      return true;
    } catch (error) {
      this.handleConnectionError(error as Error);
      return false;
    }
  }

  /**
   * Disconnect from the server
   */
  disconnect(reason?: string): void {
    this.stopHeartbeat();
    this.clearReconnectTimeout();
    this.rejectAllPending('Connection closed');

    if (this.socket) {
      if (this.connectionState === ConnectionState.Connected) {
        const disconnectMsg: DisconnectMessage = {
          ...createBaseMessage(MessageType.Disconnect),
          type: MessageType.Disconnect,
          reason,
        };
        this.sendRaw(disconnectMsg);
      }
      this.socket.close(1000, reason);
      this.socket = null;
    }

    this.setConnectionState(ConnectionState.Disconnected);
    this.sessionToken = null;
  }

  /**
   * Attempt to reconnect with session restoration
   */
  async reconnect(sessionToken: string, gameId?: string, lastKnownVersion?: number): Promise<boolean> {
    this.sessionToken = sessionToken;
    this.setConnectionState(ConnectionState.Reconnecting);

    try {
      await this.createConnection();
      
      const reconnectMsg: ReconnectMessage = {
        ...createBaseMessage(MessageType.Reconnect),
        type: MessageType.Reconnect,
        sessionToken,
        gameId,
        lastKnownVersion,
      };
      
      return await this.sendWithAck(reconnectMsg);
    } catch (error) {
      this.handleConnectionError(error as Error);
      return false;
    }
  }

  /**
   * Enable offline mode (for single player / testing)
   */
  enableOfflineMode(): void {
    this.isOfflineMode = true;
    this.setConnectionState(ConnectionState.Connected);
  }

  /**
   * Disable offline mode
   */
  disableOfflineMode(): void {
    this.isOfflineMode = false;
    this.setConnectionState(ConnectionState.Disconnected);
  }

  // ==========================================================================
  // Message Sending
  // ==========================================================================

  /**
   * Send a message (queues if not connected)
   */
  send(message: ClientMessage): boolean {
    if (this.isOfflineMode) {
      // In offline mode, just emit the message back for local processing
      this.emitMockResponse(message);
      return true;
    }

    if (this.connectionState !== ConnectionState.Connected) {
      this.messageQueue.push(message);
      return false;
    }

    return this.sendRaw(message);
  }

  /**
   * Send a message and wait for acknowledgment
   */
  sendWithAck(message: ClientMessage, timeout?: number): Promise<boolean> {
    return new Promise((resolve, reject) => {
      const actualTimeout = timeout ?? this.config.messageTimeout;
      
      const timeoutId = setTimeout(() => {
        const pending = this.pendingMessages.get(message.id);
        if (pending) {
          this.pendingMessages.delete(message.id);
          reject({
            code: 'timeout',
            message: 'Message acknowledgment timed out',
            recoverable: true,
          });
        }
      }, actualTimeout);

      this.pendingMessages.set(message.id, {
        message,
        resolve,
        reject,
        timeout: timeoutId,
        sentAt: Date.now(),
      });

      if (!this.send(message)) {
        // Message queued, don't reject yet - will send on reconnect
      }
    });
  }

  /**
   * Send raw message without queueing
   */
  private sendRaw(message: ClientMessage): boolean {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
      return false;
    }

    try {
      const data = serializeMessage(message);
      this.socket.send(data);
      return true;
    } catch (error) {
      this.emitError({
        code: 'send_failed',
        message: 'Failed to send message',
        recoverable: true,
        originalError: error as Error,
      });
      return false;
    }
  }

  /**
   * Flush queued messages
   */
  private flushQueue(): void {
    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift()!;
      this.sendRaw(message);
    }
  }

  // ==========================================================================
  // Event Handlers
  // ==========================================================================

  /**
   * Subscribe to all messages
   */
  onMessage(handler: MessageHandler): () => void {
    this.messageHandlers.add(handler);
    return () => this.messageHandlers.delete(handler);
  }

  /**
   * Subscribe to specific message type
   */
  onMessageType<T extends MessageType>(
    type: T,
    handler: (message: Extract<ServerMessage, { type: T }>) => void
  ): () => void {
    if (!this.typeHandlers.has(type)) {
      this.typeHandlers.set(type, new Set());
    }
    const handlers = this.typeHandlers.get(type)!;
    const wrappedHandler = handler as MessageHandler;
    handlers.add(wrappedHandler);
    return () => handlers.delete(wrappedHandler);
  }

  /**
   * Subscribe to connection state changes
   */
  onConnectionChange(handler: ConnectionHandler): () => void {
    this.connectionHandlers.add(handler);
    // Immediately emit current state
    handler(this.getConnectionInfo());
    return () => this.connectionHandlers.delete(handler);
  }

  /**
   * Subscribe to errors
   */
  onError(handler: ErrorHandler): () => void {
    this.errorHandlers.add(handler);
    return () => this.errorHandlers.delete(handler);
  }

  // ==========================================================================
  // Getters
  // ==========================================================================

  get isConnected(): boolean {
    return this.connectionState === ConnectionState.Connected;
  }

  get isOffline(): boolean {
    return this.isOfflineMode;
  }

  get state(): ConnectionState {
    return this.connectionState;
  }

  get currentLatency(): number {
    return this.latency;
  }

  get serverTime(): number {
    return Date.now() + this.serverTimeOffset;
  }

  getConnectionInfo(): ConnectionInfo {
    return {
      state: this.connectionState,
      latency: this.latency,
      lastConnected: this.lastConnectedTime,
      reconnectAttempt: this.reconnectAttempt,
      serverTime: this.serverTimeOffset ? Date.now() + this.serverTimeOffset : null,
    };
  }

  setPlayerId(id: string): void {
    this.playerId = id;
  }

  setSessionToken(token: string): void {
    this.sessionToken = token;
  }

  // ==========================================================================
  // Private Methods
  // ==========================================================================

  private createConnection(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.socket = new WebSocket(this.config.serverUrl);

        const connectionTimeout = setTimeout(() => {
          if (this.socket && this.socket.readyState === WebSocket.CONNECTING) {
            this.socket.close();
            reject(new Error('Connection timeout'));
          }
        }, 10000);

        this.socket.onopen = () => {
          clearTimeout(connectionTimeout);
          this.handleOpen();
          resolve();
        };

        this.socket.onclose = (event) => {
          clearTimeout(connectionTimeout);
          this.handleClose(event);
        };

        this.socket.onerror = (event) => {
          clearTimeout(connectionTimeout);
          this.handleSocketError(event);
          reject(new Error('WebSocket error'));
        };

        this.socket.onmessage = (event) => {
          this.handleMessage(event);
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  private handleOpen(): void {
    this.reconnectAttempt = 0;
    this.lastConnectedTime = Date.now();
    this.setConnectionState(ConnectionState.Connected);
    
    // Send connect message
    const connectMsg: ConnectMessage = {
      ...createBaseMessage(MessageType.Connect),
      type: MessageType.Connect,
      clientVersion: this.config.clientVersion,
      deviceId: this.config.deviceId,
    };
    this.sendRaw(connectMsg);
    
    this.startHeartbeat();
    this.flushQueue();
  }

  private handleClose(event: CloseEvent): void {
    this.socket = null;
    this.stopHeartbeat();

    // Normal closure
    if (event.code === 1000) {
      this.setConnectionState(ConnectionState.Disconnected);
      return;
    }

    // Attempt reconnection
    if (this.reconnectAttempt < this.config.reconnectAttempts) {
      this.scheduleReconnect();
    } else {
      this.setConnectionState(ConnectionState.Failed);
      this.emitError({
        code: 'connection_failed',
        message: 'Failed to establish connection after max retries',
        recoverable: false,
      });
    }
  }

  private handleSocketError(_event: Event): void {
    this.emitError({
      code: 'socket_error',
      message: 'WebSocket error occurred',
      recoverable: true,
    });
  }

  private handleMessage(event: MessageEvent): void {
    const message = deserializeMessage(event.data);
    if (!message) {
      this.emitError({
        code: 'invalid_message',
        message: 'Received invalid message format',
        recoverable: true,
      });
      return;
    }

    // Handle special message types
    if (message.type === MessageType.Pong) {
      this.handlePong(message as PongMessage);
      return;
    }

    if (message.type === MessageType.Error) {
      this.handleErrorMessage(message as ErrorMessage);
    }

    // Resolve pending messages
    this.resolvePending(message);

    // Emit to handlers
    this.emitMessage(message as ServerMessage);
  }

  private handlePong(message: PongMessage): void {
    this.lastPongTime = Date.now();
    this.latency = this.lastPongTime - message.timestamp;
    this.serverTimeOffset = message.serverTime - this.lastPongTime;
    
    if (this.heartbeatTimeout) {
      clearTimeout(this.heartbeatTimeout);
      this.heartbeatTimeout = null;
    }
  }

  private handleErrorMessage(message: ErrorMessage): void {
    this.emitError({
      code: message.code,
      message: message.message,
      recoverable: this.isRecoverableError(message.code),
    });
  }

  private handleConnectionError(error: Error): void {
    this.emitError({
      code: 'connection_error',
      message: error.message,
      recoverable: true,
      originalError: error,
    });

    if (this.reconnectAttempt < this.config.reconnectAttempts) {
      this.scheduleReconnect();
    } else {
      this.setConnectionState(ConnectionState.Failed);
    }
  }

  private isRecoverableError(code: ErrorCode | string): boolean {
    const unrecoverable = [
      ErrorCode.Unauthorized,
      ErrorCode.InvalidDeck,
      'invalid_token',
    ];
    return !unrecoverable.includes(code as ErrorCode);
  }

  // ==========================================================================
  // Heartbeat
  // ==========================================================================

  private startHeartbeat(): void {
    this.stopHeartbeat();
    
    this.heartbeatTimer = setInterval(() => {
      if (this.connectionState !== ConnectionState.Connected) {
        return;
      }

      const pingMsg: PingMessage = {
        ...createBaseMessage(MessageType.Ping),
        type: MessageType.Ping,
      };
      
      this.sendRaw(pingMsg);

      this.heartbeatTimeout = setTimeout(() => {
        // Heartbeat timeout - connection may be dead
        this.emitError({
          code: 'heartbeat_timeout',
          message: 'Server heartbeat timeout',
          recoverable: true,
        });
        
        // Force reconnection
        if (this.socket) {
          this.socket.close(4000, 'Heartbeat timeout');
        }
      }, this.config.heartbeatTimeout);
    }, this.config.heartbeatInterval);
  }

  private stopHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    if (this.heartbeatTimeout) {
      clearTimeout(this.heartbeatTimeout);
      this.heartbeatTimeout = null;
    }
  }

  // ==========================================================================
  // Reconnection
  // ==========================================================================

  private scheduleReconnect(): void {
    this.setConnectionState(ConnectionState.Reconnecting);
    this.reconnectAttempt++;

    const delay = Math.min(
      this.config.reconnectDelay * Math.pow(2, this.reconnectAttempt - 1),
      this.config.reconnectDelayMax
    );

    this.reconnectTimeout = setTimeout(async () => {
      try {
        await this.createConnection();
        
        // If we have a session token, send reconnect message
        if (this.sessionToken) {
          const reconnectMsg: ReconnectMessage = {
            ...createBaseMessage(MessageType.Reconnect),
            type: MessageType.Reconnect,
            sessionToken: this.sessionToken,
          };
          this.sendRaw(reconnectMsg);
        }
      } catch {
        // handleConnectionError will schedule another attempt if needed
      }
    }, delay);
  }

  private clearReconnectTimeout(): void {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
    this.reconnectAttempt = 0;
  }

  // ==========================================================================
  // Event Emission
  // ==========================================================================

  private setConnectionState(state: ConnectionState): void {
    if (this.connectionState === state) return;
    
    this.connectionState = state;
    const info = this.getConnectionInfo();
    
    for (const handler of this.connectionHandlers) {
      try {
        handler(info);
      } catch (error) {
        console.error('Connection handler error:', error);
      }
    }
  }

  private emitMessage(message: ServerMessage): void {
    // Emit to general handlers
    for (const handler of this.messageHandlers) {
      try {
        handler(message);
      } catch (error) {
        console.error('Message handler error:', error);
      }
    }

    // Emit to type-specific handlers
    const typeHandlers = this.typeHandlers.get(message.type);
    if (typeHandlers) {
      for (const handler of typeHandlers) {
        try {
          handler(message);
        } catch (error) {
          console.error('Type handler error:', error);
        }
      }
    }
  }

  private emitError(error: NetworkError): void {
    for (const handler of this.errorHandlers) {
      try {
        handler(error);
      } catch (e) {
        console.error('Error handler error:', e);
      }
    }
  }

  // ==========================================================================
  // Pending Messages
  // ==========================================================================

  private resolvePending(message: Message): void {
    // Check if this is a response to a pending message
    const pending = this.pendingMessages.get(message.id);
    if (pending) {
      clearTimeout(pending.timeout);
      this.pendingMessages.delete(message.id);
      
      if (message.type === MessageType.Error) {
        pending.reject({
          code: (message as ErrorMessage).code,
          message: (message as ErrorMessage).message,
          recoverable: this.isRecoverableError((message as ErrorMessage).code),
        });
      } else {
        pending.resolve(true);
      }
    }
  }

  private rejectAllPending(reason: string): void {
    for (const [id, pending] of this.pendingMessages) {
      clearTimeout(pending.timeout);
      pending.reject({
        code: 'connection_lost',
        message: reason,
        recoverable: true,
      });
    }
    this.pendingMessages.clear();
  }

  // ==========================================================================
  // Offline Mode / Mocking
  // ==========================================================================

  private async waitForConnection(): Promise<boolean> {
    return new Promise((resolve) => {
      const checkInterval = setInterval(() => {
        if (this.connectionState === ConnectionState.Connected) {
          clearInterval(checkInterval);
          resolve(true);
        } else if (this.connectionState === ConnectionState.Failed || 
                   this.connectionState === ConnectionState.Disconnected) {
          clearInterval(checkInterval);
          resolve(false);
        }
      }, 100);

      // Timeout after 10 seconds
      setTimeout(() => {
        clearInterval(checkInterval);
        resolve(false);
      }, 10000);
    });
  }

  private emitMockResponse(message: ClientMessage): void {
    // For offline mode, generate mock responses
    // This allows the app to function for testing without a server
    
    setTimeout(() => {
      const mockResponse = this.createMockResponse(message);
      if (mockResponse) {
        this.emitMessage(mockResponse);
      }
    }, 50); // Simulate network delay
  }

  private createMockResponse(message: ClientMessage): ServerMessage | null {
    // Basic mock responses for offline testing
    switch (message.type) {
      case MessageType.Ping:
        return {
          ...createBaseMessage(MessageType.Pong),
          serverTime: Date.now(),
        } as PongMessage;
      
      default:
        return null;
    }
  }
}

// ============================================================================
// Singleton Instance
// ============================================================================

let networkInstance: NetworkManager | null = null;

export function getNetwork(): NetworkManager {
  if (!networkInstance) {
    networkInstance = new NetworkManager();
  }
  return networkInstance;
}

export function initNetwork(config: Partial<NetworkConfig>): NetworkManager {
  networkInstance = new NetworkManager(config);
  return networkInstance;
}

export function destroyNetwork(): void {
  if (networkInstance) {
    networkInstance.disconnect();
    networkInstance = null;
  }
}
