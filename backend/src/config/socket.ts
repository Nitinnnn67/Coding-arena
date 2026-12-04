import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { env } from './env';

let ioInstance: SocketIOServer | null = null;

export function initSocket(server: http.Server): SocketIOServer {
  ioInstance = new SocketIOServer(server, {
    cors: {
      origin: env.clientOrigins,
      credentials: true,
    },
  });

  ioInstance.on('connection', (socket) => {
    socket.on('join:user', (userId: string) => {
      if (userId) socket.join(`user:${userId}`);
    });

    socket.on('join:contest', (contestId: string) => {
      if (contestId) socket.join(`contest:${contestId}`);
    });
  });

  return ioInstance;
}

export function getIO(): SocketIOServer | null {
  return ioInstance;
}
