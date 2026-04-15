import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

interface AuthenticatedSocket extends Socket {
  userId?: number;
  matchId?: number;
}

// This gateway handles WebSocket connections at /match/:matchId?token=...
@WebSocketGateway({
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
    credentials: false,
  },
  transports: ['websocket', 'polling'],
  allowEIO3: true,
  // Use dynamic namespace to handle /match/:matchId paths
})
@Injectable()
export class MatchGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private logger = new Logger('MatchGateway');
  private matchConnections = new Map<number, Set<string>>();

  constructor(private jwtService: JwtService) {}

  async handleConnection(@ConnectedSocket() client: AuthenticatedSocket) {
    try {
      // Extract token from query params
      const token = client.handshake.query.token as string;

      if (!token) {
        this.logger.warn('Missing token in WebSocket handshake');
        client.disconnect();
        return;
      }

      // Verify JWT token
      const payload = this.jwtService.verify(token);
      const userId = payload.userId;

      // Extract matchId from query params
      const matchIdQuery = client.handshake.query.matchId as string | undefined;
      
      if (!matchIdQuery) {
        this.logger.warn(`Could not determine matchId from request. Query: ${JSON.stringify(client.handshake.query)}`);
        client.disconnect();
        return;
      }

      const matchId = parseInt(matchIdQuery, 10);
      if (!userId || isNaN(matchId)) {
        this.logger.warn(`Invalid userId ${userId} or matchId ${matchId}`);
        client.disconnect();
        return;
      }

      // Store user info on socket
      client.userId = userId;
      client.matchId = matchId;

      // Join socket to match room
      client.join(`match:${matchId}`);

      // Track connection
      if (!this.matchConnections.has(matchId)) {
        this.matchConnections.set(matchId, new Set());
      }
      const sockets = this.matchConnections.get(matchId);
      if (sockets) {
        sockets.add(client.id);
      }

      this.logger.log(
        `User ${userId} connected to match ${matchId} (socket: ${client.id})`
      );

      // Notify others that player joined
      this.server.to(`match:${matchId}`).emit('PLAYER_JOINED', {
        userId,
        timestamp: Date.now(),
      });
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      this.logger.error('Connection error:', errorMsg);
      client.disconnect();
    }
  }

  handleDisconnect(@ConnectedSocket() client: AuthenticatedSocket) {
    if (client.userId && client.matchId) {
      this.logger.log(
        `User ${client.userId} disconnected from match ${client.matchId}`
      );

      // Remove from connections tracker
      const matchSockets = this.matchConnections.get(client.matchId);
      if (matchSockets) {
        matchSockets.delete(client.id);
        if (matchSockets.size === 0) {
          this.matchConnections.delete(client.matchId);
        }
      }

      // Notify others that player left
      this.server.to(`match:${client.matchId}`).emit('PLAYER_LEFT', {
        userId: client.userId,
        timestamp: Date.now(),
      });
    }
  }

  @SubscribeMessage('POSITION_SWAP')
  handlePositionSwap(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody()
    data: {
      userId: number;
      fromTeam: number;
      fromPosition: number;
      toTeam: number;
      toPosition: number;
    }
  ) {
    if (!client.matchId) {
      this.logger.warn('No matchId on socket');
      return;
    }

    this.logger.log(
      `Position swap in match ${client.matchId}: User ${data.userId} from team ${data.fromTeam}:${data.fromPosition} to team ${data.toTeam}:${data.toPosition}`
    );

    // Broadcast to all clients in this match (including sender)
    this.server.to(`match:${client.matchId}`).emit('POSITION_SWAP', {
      userId: data.userId,
      fromTeam: data.fromTeam,
      fromPosition: data.fromPosition,
      toTeam: data.toTeam,
      toPosition: data.toPosition,
      timestamp: Date.now(),
    });
  }

  @SubscribeMessage('READY_STATUS')
  handleReadyStatus(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody()
    data: {
      userId: number;
      isReady: boolean;
    }
  ) {
    if (!client.matchId) {
      this.logger.warn('No matchId on socket');
      return;
    }

    this.logger.log(
      `Ready status in match ${client.matchId}: User ${data.userId} is ${data.isReady ? 'ready' : 'waiting'}`
    );

    // Broadcast to all clients in this match
    this.server.to(`match:${client.matchId}`).emit('READY_STATUS', {
      userId: data.userId,
      isReady: data.isReady,
      timestamp: Date.now(),
    });
  }

  @SubscribeMessage('PING')
  handlePing(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: any
  ) {
    this.logger.debug(`Ping from user ${client.userId}`);
    client.emit('PONG', { timestamp: Date.now() });
  }
}
