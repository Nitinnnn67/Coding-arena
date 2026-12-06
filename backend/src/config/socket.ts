import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { isAllowedOrigin } from './env';

let ioInstance: SocketIOServer | null = null;

export function initSocket(server: http.Server): SocketIOServer {
  ioInstance = new SocketIOServer(server, {
    cors: {
      origin: (origin, callback) => {
        callback(null, isAllowedOrigin(origin));
      },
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
