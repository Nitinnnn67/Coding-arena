import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { app } from './app';
import { env } from './config/env';

const server = http.createServer(app);

export const io = new SocketIOServer(server, {
  cors: {
    origin: env.clientUrl,
    credentials: true,
  },
});

io.on('connection', (socket) => {
  socket.on('join:user', (userId: string) => {
    if (userId) socket.join(`user:${userId}`);
  });

  socket.on('join:contest', (contestId: string) => {
    if (contestId) socket.join(`contest:${contestId}`);
  });
});

server.listen(env.port, () => {
  console.log(`[CodeArena Backend] Running on http://localhost:${env.port}`);
});
