import { Socket, Server } from 'socket.io';
import {
  addUser,
  getOnlineConnectionsCount,
  getOnlineUsers,
  removeUser,
} from 'socket/stores/online.store';

const emitOnlineStatus = (io: Server) => {
  io.emit('user:online', getOnlineUsers());
  io.emit('user:online-summary', {
    userIds: getOnlineUsers(),
    totalUsers: getOnlineUsers().length,
    totalConnections: getOnlineConnectionsCount(),
  });
};

export const registerPresenceEvents = (socket: Socket, io: Server) => {
  const user = socket.data.user;

  // khi connect
  addUser(user._id.toString(), socket.id);

  emitOnlineStatus(io);

  socket.on('presence:get-online-users', () => {
    socket.emit('user:online', getOnlineUsers());
    socket.emit('user:online-summary', {
      userIds: getOnlineUsers(),
      totalUsers: getOnlineUsers().length,
      totalConnections: getOnlineConnectionsCount(),
    });
  });

  socket.on('disconnect', () => {
    removeUser(user._id.toString(), socket.id);
    emitOnlineStatus(io);
  });
};
