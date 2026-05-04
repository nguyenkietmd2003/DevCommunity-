import { Server as SocketIOServer } from 'socket.io';

import { Server } from 'server';
import { registerConnection } from './connection';
import { socketAuthMiddleware } from './middleware/auth.middleware';

export const initSocket = (httpServer: any, server: Server) => {
  const io = new SocketIOServer(httpServer, {
    cors: { origin: '*' },
  });

  io.use(socketAuthMiddleware(server));
  registerConnection(io, server);

  return io;
};
