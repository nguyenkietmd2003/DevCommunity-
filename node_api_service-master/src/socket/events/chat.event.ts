import { ObjectId } from 'mongodb';
import { Server, Socket } from 'socket.io';

import { Messages } from 'model/message';
import { Server as AppServer } from 'server';
import { getUserSocketIds } from 'socket/stores/online.store';
import { taoVaGuiThongBaoChoNhieuNguoiDung } from './notification.event';

type ChatMessagePayload = {
  roomId: string;
  content: string;
  type?: 'text' | 'image';
};

type SocketAck = (response: {
  success: boolean;
  data?: unknown;
  error?: string;
}) => void;

const emitToRoomMembers = (
  io: Server,
  memberIds: ObjectId[],
  event: string,
  payload: unknown,
  excludedUserId?: string,
) => {
  memberIds.forEach((memberId) => {
    if (excludedUserId && memberId.toString() === excludedUserId) {
      return;
    }

    const socketIds = getUserSocketIds(memberId.toString());

    socketIds.forEach((socketId) => {
      io.to(socketId).emit(event, payload);
    });
  });
};

export const registerChatEvents = (socket: Socket, io: Server, server: AppServer) => {
  socket.on('chat:join-room', async (roomId: string, ack?: SocketAck) => {
    try {
      const user = socket.data.user;

      if (!user?._id) {
        throw new Error('Unauthorized');
      }

      if (!roomId || !ObjectId.isValid(roomId)) {
        throw new Error('Invalid roomId');
      }

      const chatRoom = await server.getStore().chat_room().findById(roomId);

      if (!chatRoom) {
        throw new Error('Chat room not found');
      }

      const isMember = chatRoom.members.some((memberId) => memberId.toString() === user._id.toString());

      if (!isMember) {
        throw new Error('You are not allowed to join this room');
      }

      socket.join(`chat-room:${roomId}`);
      ack?.({ success: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Join room failed';

      ack?.({
        success: false,
        error: message,
      });
    }
  });

  socket.on(
    'chat:send-message',
    async (payload: ChatMessagePayload, ack?: SocketAck): Promise<void> => {
      try {
        const user = socket.data.user;

        if (!user?._id) {
          throw new Error('Unauthorized');
        }

        if (!payload?.roomId || !ObjectId.isValid(payload.roomId)) {
          throw new Error('Invalid roomId');
        }

        if (!payload?.content?.trim()) {
          throw new Error('Message content is required');
        }

        const roomId = new ObjectId(payload.roomId);
        const chatRoom = await server.getStore().chat_room().findById(payload.roomId);

        if (!chatRoom) {
          throw new Error('Chat room not found');
        }

        const isMember = chatRoom.members.some((memberId) => memberId.toString() === user._id.toString());

        if (!isMember) {
          throw new Error('You are not allowed to send messages to this room');
        }

        const message = new Messages({
          roomId,
          senderId: new ObjectId(user._id),
          content: payload.content.trim(),
          type: payload.type ?? 'text',
        }); 

        const createdMessage = await server.getStore().message().createOne(message);

        await server.getStore().chat_room().baseUpdate(
          { _id: roomId },
          {
            $set: {
              lastMessage: {
                content: createdMessage.content,
                senderId: createdMessage.senderId,
                createAt: createdMessage.createdAt ?? new Date(),
              },
            },
          },
        );

        const messagePayload = {
          _id: createdMessage._id?.toString(),
          roomId: createdMessage.roomId.toString(),
          senderId: createdMessage.senderId.toString(),
          content: createdMessage.content,
          type: createdMessage.type,
          createdAt: createdMessage.createdAt,
        };

        socket.join(`chat-room:${payload.roomId}`);
        socket.emit('chat:message:sent', messagePayload);
        emitToRoomMembers(io, chatRoom.members, 'chat:message', messagePayload, user._id.toString());
        await taoVaGuiThongBaoChoNhieuNguoiDung(server, chatRoom.members, {
            loai: 'message',
            tieuDe: 'Co tin nhan moi',
            noiDung: createdMessage.content,
            nguoiGuiId: user._id.toString(),
            nguoiGuiTen: user.fullName || user.username || user.email,
            roomId: payload.roomId,
        });

        ack?.({
          success: true,
          data: messagePayload,
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Send message failed';

        ack?.({
          success: false,
          error: message,
        });

        socket.emit('chat:error', {
          message,
        });
      }
    },
  );
};
