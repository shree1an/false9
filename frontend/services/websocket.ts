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
        const baseUrl = 'http://192.168.1.138:3000';
        
        console.log(`Connecting to WebSocket at ${baseUrl} for match ${matchId}...`);
        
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
          console.warn('WebSocket connection timeout after 10s');
          if (!this.socket?.connected) {
            reject(new Error('WebSocket connection timeout'));
          }
        }, 10000);

        this.socket.on('connect', () => {
          clearTimeout(connectionTimeout);
          console.log('✓ WebSocket connected to match:', matchId);
          this.reconnectAttempts = 0;
          resolve();
        });

        this.socket.on('POSITION_SWAP', (data: any) => {
          console.log('Position swap received:', data);
          this.handleMessage('POSITION_SWAP', data);
        });

        this.socket.on('READY_STATUS', (data: any) => {
          console.log('Ready status received:', data);
          this.handleMessage('READY_STATUS', data);
        });

        this.socket.on('PLAYER_JOINED', (data: any) => {
          console.log('Player joined:', data);
          this.handleMessage('PLAYER_JOINED', data);
        });

        this.socket.on('PLAYER_LEFT', (data: any) => {
          console.log('Player left:', data);
          this.handleMessage('PLAYER_LEFT', data);
        });

        this.socket.on('PONG', (data: any) => {
          console.log('Pong received');
        });

        this.socket.on('connect_error', (error: any) => {
          console.error('WebSocket connection error:', error?.message || error);
          // Don't reject here - let socket.io handle reconnection
        });

        this.socket.on('disconnect', (reason: string) => {
          console.log('WebSocket disconnected:', reason);
        });

        this.socket.on('error', (error: any) => {
          console.error('WebSocket error event:', error?.message || error);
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
