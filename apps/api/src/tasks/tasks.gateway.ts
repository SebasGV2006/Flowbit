import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  ConnectedSocket,
  OnGatewayConnection,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { PrismaService } from '../prisma/prisma.service';
import { JwtPayload } from '../auth/types/jwt-payload.type';
import { TaskResponse } from './types/task-response.type';

@Injectable()
@WebSocketGateway({
  namespace: 'tasks',
  cors: {
    origin: process.env.FRONTEND_ORIGIN?.split(',') ?? true,
    credentials: true,
  },
})
export class TasksGateway implements OnGatewayConnection {
  @WebSocketServer()
  private server!: Server;

  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async handleConnection(@ConnectedSocket() client: Socket): Promise<void> {
    try {
      const token = this.extractToken(client);
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token);
      const user = await this.prisma.user.findUnique({
        where: {
          id: payload.sub,
        },
        select: {
          id: true,
        },
      });

      if (!user) {
        client.disconnect(true);
        return;
      }

      client.data.userId = user.id;
      await client.join(this.getUserRoom(user.id));
    } catch {
      client.disconnect(true);
    }
  }

  emitTaskCreated(userId: string, task: TaskResponse): void {
    this.server.to(this.getUserRoom(userId)).emit('task.created', task);
  }

  emitTaskUpdated(userId: string, task: TaskResponse): void {
    this.server.to(this.getUserRoom(userId)).emit('task.updated', task);
  }

  emitTaskDeleted(userId: string, taskId: string): void {
    this.server.to(this.getUserRoom(userId)).emit('task.deleted', { id: taskId });
  }

  emitTasksReordered(userId: string, tasks: TaskResponse[]): void {
    this.server.to(this.getUserRoom(userId)).emit('tasks.reordered', tasks);
  }

  private extractToken(client: Socket): string {
    const authToken = client.handshake.auth.token;

    if (typeof authToken === 'string' && authToken.length > 0) {
      return authToken;
    }

    const header = client.handshake.headers.authorization;

    if (typeof header === 'string' && header.startsWith('Bearer ')) {
      return header.slice(7);
    }

    throw new Error('Missing socket auth token');
  }

  private getUserRoom(userId: string): string {
    return `user:${userId}`;
  }
}
