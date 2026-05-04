import { Server, Socket } from 'socket.io';

import { Server as AppServer } from 'server';
import { registerChatEvents } from './events/chat.event';
import { registerPresenceEvents } from './events/presence.event';

export const registerConnection = (io: Server, server: AppServer) => {
  io.on('connection', (socket: Socket) => {
    console.log('New connection :::: ', socket.id);
    socket.on('disconnect', () => {
      console.log('Disconnected ::::', socket.id);
    });
    //
    socket.on('ping', (data) => {
      console.log('ping :::::');
      socket.emit('pong', data);
    });

    registerPresenceEvents(socket, io);
    registerChatEvents(socket, io, server);
  });
};
