import { useEffect, useMemo, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import cookie from 'react-cookies';

import { ChatConnectionStatus, IChatMessage, ISendMessagePayload } from 'src/interface/chat';

const CHAT_EVENTS = {
  connect: 'connect',
  disconnect: 'disconnect',
  connectError: 'connect_error',
  joinRoom: 'chat:join-room',
  leaveRoom: 'chat:leave-room',
  sendMessage: 'chat:send-message',
  receiveMessage: 'chat:message',
  messageSent: 'chat:message:sent',
  error: 'chat:error',
};

type ChatSocketPayload = Record<string, unknown>;
type SocketAckResponse = {
  success: boolean;
  data?: unknown;
  error?: string;
};

const resolveSocketUrl = () => {
  const configuredUrl = process.env.SOCKET_URL;
  if (configuredUrl) return configuredUrl;

  const apiUrl = process.env.ENDPOINT;
  if (!apiUrl) return '';

  try {
    return new URL(apiUrl).origin;
  } catch (_error) {
    return apiUrl;
  }
};

const normalizeMessage = (payload: ChatSocketPayload, currentUserId?: string): IChatMessage => {
  const sender = payload?.sender as Record<string, unknown> | undefined;
  const senderId = (payload?.senderId ||
    payload?.userId ||
    payload?.authorId ||
    sender?._id ||
    sender?.id ||
    '') as string;
  const roomId = (payload?.roomId || payload?.chatRoomId || payload?.conversationId || '') as string;
  const content = (payload?.content || payload?.message || payload?.text || '') as string;
  const createdAt = (payload?.createdAt || payload?.timestamp || new Date().toISOString()) as string;

  return {
    id: (payload?._id || payload?.id || `${senderId || 'anonymous'}-${createdAt}`) as string,
    roomId,
    senderId,
    senderName: (payload?.senderName || sender?.name || sender?.fullName || '') as string,
    content,
    createdAt,
    isSelf: !!currentUserId && senderId === currentUserId,
  };
};

export function useChatSocket(defaultRoomId = 'global') {
  const socketRef = useRef<Socket | null>(null);
  const currentUserId = useMemo(() => cookie.load('user_id') || '', []);
  const accessToken = useMemo(() => cookie.load('access_token') || '', []);
  const [roomId, setRoomId] = useState(defaultRoomId);
  const [messages, setMessages] = useState<IChatMessage[]>([]);
  const [status, setStatus] = useState<ChatConnectionStatus>('idle');
  const [error, setError] = useState('');

  useEffect(() => {
    const socketUrl = resolveSocketUrl();
    if (!socketUrl || !accessToken) {
      setStatus('disconnected');
      return;
    }

    setStatus('connecting');

    const socket = io(socketUrl, {
      transports: ['websocket'],
      autoConnect: true,
      auth: {
        token: accessToken,
        accessToken,
        userId: currentUserId,
      },
      query: {
        userId: currentUserId,
      },
    });

    socketRef.current = socket;

    socket.on(CHAT_EVENTS.connect, () => {
      setStatus('connected');
      setError('');
    });

    socket.on(CHAT_EVENTS.disconnect, () => {
      setStatus('disconnected');
    });

    socket.on(CHAT_EVENTS.connectError, (connectError: Error) => {
      setStatus('error');
      setError(connectError.message || 'Socket connection failed');
    });

    const handleIncomingMessage = (payload: ChatSocketPayload) => {
      const nextMessage = normalizeMessage(payload, currentUserId);
      setMessages((prev) => {
        if (prev.some((message) => message.id === nextMessage.id)) {
          return prev;
        }

        return [...prev, nextMessage];
      });
    };

    socket.on(CHAT_EVENTS.receiveMessage, handleIncomingMessage);
    socket.on(CHAT_EVENTS.messageSent, handleIncomingMessage);
    socket.on(CHAT_EVENTS.error, (payload: ChatSocketPayload) => {
      setError((payload?.message as string) || 'Socket error');
    });

    return () => {
      socket.off(CHAT_EVENTS.connect);
      socket.off(CHAT_EVENTS.disconnect);
      socket.off(CHAT_EVENTS.connectError);
      socket.off(CHAT_EVENTS.receiveMessage, handleIncomingMessage);
      socket.off(CHAT_EVENTS.messageSent, handleIncomingMessage);
      socket.off(CHAT_EVENTS.error);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [accessToken, currentUserId]);

  const joinRoom = async (nextRoomId: string) => {
    const trimmedRoomId = nextRoomId.trim();
    if (!trimmedRoomId || !socketRef.current) return false;

    return new Promise<boolean>((resolve) => {
      socketRef.current?.emit(CHAT_EVENTS.joinRoom, trimmedRoomId, (response?: SocketAckResponse) => {
        if (!response?.success) {
          setError(response?.error || 'Join room failed');
          resolve(false);
          return;
        }

        setError('');
        setRoomId(trimmedRoomId);
        resolve(true);
      });
    });
  };

  const leaveRoom = (targetRoomId?: string) => {
    const activeRoomId = (targetRoomId || roomId).trim();
    if (!activeRoomId) return;
    if (activeRoomId === roomId) {
      setRoomId(defaultRoomId);
    }
  };

  const sendMessage = async (content: string, targetRoomId?: string) => {
    const trimmedContent = content.trim();
    const activeRoomId = (targetRoomId || roomId).trim();
    if (!trimmedContent || !activeRoomId || !socketRef.current) return null;

    const payload: ISendMessagePayload = {
      roomId: activeRoomId,
      content: trimmedContent,
    };

    return new Promise<IChatMessage | null>((resolve) => {
      socketRef.current?.emit(CHAT_EVENTS.sendMessage, payload, (response?: SocketAckResponse) => {
        if (!response?.success) {
          setError(response?.error || 'Send message failed');
          resolve(null);
          return;
        }

        setError('');
        const nextMessage = normalizeMessage((response?.data || payload) as ChatSocketPayload, currentUserId);
        resolve(nextMessage);
      });
    });
  };

  const appendMessage = (message: IChatMessage) => {
    setMessages((prev) => {
      if (prev.some((item) => item.id === message.id)) {
        return prev;
      }

      return [...prev, message];
    });
  };

  const setInitialMessages = (nextMessages: IChatMessage[]) => {
    setMessages(nextMessages);
  };

  const emitMessage = async (payload: Record<string, unknown>) => {
    const content = typeof payload?.content === 'string' ? payload.content : '';
    const nextRoomId = typeof payload?.roomId === 'string' ? payload.roomId : roomId;

    if (nextRoomId && nextRoomId !== roomId) {
      setRoomId(nextRoomId);
    }

    return sendMessage(content, nextRoomId);
  };

  const clearMessages = () => {
    setMessages([]);
  };

  return {
    roomId,
    setRoomId,
    messages,
    status,
    error,
    isConnected: status === 'connected',
    joinRoom,
    leaveRoom,
    sendMessage,
    emitMessage,
    appendMessage,
    setInitialMessages,
    clearMessages,
    eventNames: CHAT_EVENTS,
  };
}
