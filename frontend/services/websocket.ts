/**
 * WebSocket Service for Real-time Match Updates using socket.io
 */
import { io, Socket } from 'socket.io-client';

type MessageHandler = (data: any) => void;

interface WebSocketMessage {
  userId: number;
  fromTeam?: number;
  fromPosition?: number;
  toTeam?: number;
  toPosition?: number;
  isReady?: boolean;
  timestamp: number;
}

class MatchWebSocketService {
  private socket: Socket | null = null;
  private messageHandlers: Map<string, MessageHandler[]> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 3000;

  connect(matchId: number, token: string): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        // Use the same IP and port as the API backend
        const baseUrl = 'http://192.168.0.152:3000';
        
        this.socket = io(baseUrl, {
          query: {
            token,
            matchId: matchId.toString(),
          },
          transports: ['websocket', 'polling'],
          reconnection: true,
          reconnectionDelay: this.reconnectDelay,
          reconnectionDelayMax: 5000,
          reconnectionAttempts: this.maxReconnectAttempts,
          forceNew: true,
          upgrade: false,
        });

        // Set a timeout for initial connection
        const connectionTimeout = setTimeout(() => {
          if (!this.socket?.connected) {
            // Log warning but don't reject - WebSocket is optional
            console.warn('⚠️ WebSocket connection timeout');
            resolve();
          }
        }, 10000);

        this.socket.on('connect', () => {
          clearTimeout(connectionTimeout);
          this.reconnectAttempts = 0;
        });

        this.socket.on('POSITION_SWAP', (data: any) => {
          this.handleMessage('POSITION_SWAP', data);
        });

        this.socket.on('READY_STATUS', (data: any) => {
          this.handleMessage('READY_STATUS', data);
        });

        this.socket.on('PLAYER_JOINED', (data: any) => {
          this.handleMessage('PLAYER_JOINED', data);
        });

        this.socket.on('PLAYER_LEFT', (data: any) => {
          this.handleMessage('PLAYER_LEFT', data);
        });

        this.socket.on('connect_error', (error: any) => {
          console.error('❌ WebSocket error:', error?.message || error);
        });

        this.socket.on('disconnect', (reason: string) => {
          if (reason !== 'io client namespace disconnect') {
            console.warn('⚠️ WebSocket disconnected:', reason);
          }
        });

        this.socket.on('error', (error: any) => {
          console.error('❌ WebSocket error event:', error?.message || error);
        });
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : String(error);
        console.error('WebSocket connection setup error:', errorMsg);
        reject(error);
      }
    });
  }

  private handleMessage(type: string, data: any) {
    const handlers = this.messageHandlers.get(type) || [];
    handlers.forEach((handler) => handler(data));

    // Also emit 'all' type handlers
    const allHandlers = this.messageHandlers.get('*') || [];
    allHandlers.forEach((handler) => handler({ type, data }));
  }

  on(type: string, handler: MessageHandler): void {
    if (!this.messageHandlers.has(type)) {
      this.messageHandlers.set(type, []);
    }
    this.messageHandlers.get(type)!.push(handler);
  }

  off(type: string, handler: MessageHandler): void {
    const handlers = this.messageHandlers.get(type) || [];
    const index = handlers.indexOf(handler);
    if (index !== -1) {
      handlers.splice(index, 1);
    }
  }

  sendPositionSwap(
    matchId: number,
    userId: number,
    fromTeam: number,
    fromPosition: number,
    toTeam: number,
    toPosition: number
  ): void {
    if (this.socket && this.socket.connected) {
      this.socket.emit('POSITION_SWAP', {
        userId,
        fromTeam,
        fromPosition,
        toTeam,
        toPosition,
        timestamp: Date.now(),
      });
    } else {
      console.warn('WebSocket is not connected');
    }
  }

  sendReadyStatus(matchId: number, userId: number, isReady: boolean): void {
    if (this.socket && this.socket.connected) {
      this.socket.emit('READY_STATUS', {
        userId,
        isReady,
        timestamp: Date.now(),
      });
    } else {
      console.warn('WebSocket is not connected');
    }
  }

  sendPing(): void {
    if (this.socket && this.socket.connected) {
      this.socket.emit('PING', { timestamp: Date.now() });
    }
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.messageHandlers.clear();
  }

  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }
}

export const matchWebSocketService = new MatchWebSocketService();
export type { WebSocketMessage };
