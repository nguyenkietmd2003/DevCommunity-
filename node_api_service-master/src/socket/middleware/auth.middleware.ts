import { ExtendedError, Socket } from 'socket.io';

import { AuthApp } from 'app/auth';
import { Server } from 'server';

type SocketNext = (err?: ExtendedError) => void;

const getAuthorizationToken = (socket: Socket) => {
  const authToken = socket.handshake.auth?.token;

  if (typeof authToken === 'string' && authToken.trim()) {
    return authToken.startsWith('Bearer ') ? authToken : `Bearer ${authToken}`;
  }

  const headerToken = socket.handshake.headers.authorization;

  if (typeof headerToken === 'string' && headerToken.trim()) {
    return headerToken;
  }

  return '';
};

export const socketAuthMiddleware =
  (server: Server) => async (socket: Socket, next: SocketNext) => {
    try {
      const token = getAuthorizationToken(socket);

      if (!token) {
        return next(new Error('Unauthorized: No token'));
      }

      const authApp = new AuthApp(server);
      const user = await authApp.authenticate(token);

      socket.data.user = user;
      return next();
    } catch (error) {
      return next(new Error('Unauthorized'));
    }
  };
