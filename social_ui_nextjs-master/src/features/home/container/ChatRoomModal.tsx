import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Avatar, Button, Empty, Input, Modal, Spin } from 'antd';
import cookie from 'react-cookies';

import * as chatRoomApi from '@apis/chat_room';
import * as messageApi from '@apis/message';
import { useChatSocket } from '@hooks/useChatSocket';
import { IChatMessage, IChatRoom, IChatUser } from 'src/interface/chat';
import { IResponseError } from 'src/interface/auth';
import { upsertChatInboxItem } from 'src/utils/chatInbox';

interface IProps {
  open: boolean;
  author: IChatUser | null;
  onClose: () => void;
}

const resolveRoomId = (room?: IChatRoom | null) => {
  if (!room) return '';
  return room._id || room.id || room.roomId || '';
};

const resolveUserId = (user?: IChatUser | null) => {
  if (!user) return '';
  return user._id || user.id || '';
};

const resolveAuthorRoomId = (user?: IChatUser | null) => {
  if (!user) return '';
  return user.roomId || '';
};

const resolveUserName = (user?: IChatUser | null) => {
  if (!user) return 'Unknown author';
  return user.fullName || user.username || user.email || resolveUserId(user) || 'Unknown author';
};

const normalizeMessage = (
  message: Partial<IChatMessage> & {
    _id?: string;
    userId?: string;
    authorId?: string;
    chatRoomId?: string;
    senderName?: string;
    message?: string;
    text?: string;
    sender?: Record<string, unknown>;
  },
  currentUserId: string,
  roomId: string,
  authorName: string
): IChatMessage => {
  const sender = message?.sender as Record<string, unknown> | undefined;
  const senderId =
    (message?.senderId || message?.userId || message?.authorId || sender?._id || sender?.id || '') as string;
  const normalizedRoomId = message?.roomId || message?.chatRoomId || roomId;
  const id = message?._id || message?.id || `${senderId || 'anonymous'}-${message?.createdAt || Date.now()}`;
  const resolvedSenderName =
    (message?.senderName || sender?.fullName || sender?.username || '') as string;

  return {
    id: id as string,
    roomId: normalizedRoomId as string,
    senderId,
    senderName: resolvedSenderName || (senderId === currentUserId ? 'You' : authorName),
    content: (message?.content || message?.message || message?.text || '') as string,
    createdAt: (message?.createdAt || new Date().toISOString()) as string,
    isSelf: !!currentUserId && senderId === currentUserId,
  };
};

const getInitials = (name: string) => {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
};

export default function ChatRoomModal({ open, author, onClose }: IProps) {
  const currentUserId = useMemo(() => cookie.load('user_id') || '', []);
  const [draftMessage, setDraftMessage] = useState('');
  const [activeRoomId, setActiveRoomId] = useState('');
  const [loadingRoom, setLoadingRoom] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const {
    messages,
    status,
    error: socketError,
    joinRoom,
    leaveRoom,
    clearMessages,
    setInitialMessages,
    sendMessage,
    appendMessage,
  } = useChatSocket();

  const authorId = resolveUserId(author);
  const authorRoomId = resolveAuthorRoomId(author);
  const authorName = resolveUserName(author);
  const roomMessages = useMemo(
    () => messages.filter((message) => !activeRoomId || message.roomId === activeRoomId),
    [messages, activeRoomId]
  );

  useEffect(() => {
    if (!open || !authorId || !currentUserId) return;

    let mounted = true;

    const bootstrapRoom = async () => {
      setLoadingRoom(true);
      setError('');
      setDraftMessage('');
      setActiveRoomId(authorRoomId);
      clearMessages();

      try {
        let foundRoomId = authorRoomId;

        if (!foundRoomId) {
          const room = await chatRoomApi.findPrivateRoom({ targetUserId: authorId });
          foundRoomId = resolveRoomId(room);
        }

        if (!mounted || !foundRoomId) {
          setInitialMessages([]);
          return;
        }

        setActiveRoomId(foundRoomId);
        await joinRoom(foundRoomId);

        const history = await messageApi.getMessages(foundRoomId);
        if (!mounted) return;

        setInitialMessages(
          (history || []).map((message) => normalizeMessage(message, currentUserId, foundRoomId, authorName))
        );
      } catch (apiError: unknown) {
        const responseError = apiError as IResponseError;
        if (!mounted) return;
        setInitialMessages([]);
        setError(responseError?.message || 'Can not load chat room');
      } finally {
        if (mounted) {
          setLoadingRoom(false);
        }
      }
    };

    bootstrapRoom();

    return () => {
      mounted = false;
    };
  }, [open, authorId, currentUserId]);

  useEffect(() => {
    if (open) return;

    if (activeRoomId) {
      leaveRoom(activeRoomId);
    }
    clearMessages();
    setInitialMessages([]);
    setActiveRoomId('');
    setDraftMessage('');
    setError('');
  }, [open]);

  const handleClose = () => {
    if (activeRoomId) {
      leaveRoom(activeRoomId);
    }
    clearMessages();
    setInitialMessages([]);
    setActiveRoomId('');
    setDraftMessage('');
    setError('');
    onClose();
  };

  const handleSendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedMessage = draftMessage.trim();

    if (!trimmedMessage || !authorId || sending) return;

    setSending(true);
    setError('');

    try {
      let roomId = activeRoomId;

      if (!roomId) {
        const createdRoom = await chatRoomApi.createPrivateRoom({ targetUserId: authorId });
        roomId = resolveRoomId(createdRoom);
        setActiveRoomId(roomId);
        await joinRoom(roomId);
      }

      const sentMessage = await sendMessage(trimmedMessage, roomId);
      if (!sentMessage) {
        throw new Error('Can not send message');
      }

      appendMessage({
        ...sentMessage,
        roomId,
        senderName: sentMessage.senderName || 'You',
        isSelf: true,
      });
      upsertChatInboxItem(author, roomId, sentMessage);
      setDraftMessage('');
    } catch (apiError: unknown) {
      const responseError = apiError as IResponseError;
      setError(responseError?.message || 'Can not send message');
    } finally {
      setSending(false);
    }
  };

  return (
    <Modal open={open} onCancel={handleClose} footer={null} title={null} width={480} destroyOnClose>
      <div className="flex h-[34rem] flex-col overflow-hidden">
        <div className="flex items-center gap-3 border-b border-gray-200 pb-4">
          <Avatar size={44} src={author?.avatar}>
            {getInitials(authorName)}
          </Avatar>

          <div className="min-w-0">
            <div className="truncate text-base font-semibold text-gray-900">{authorName}</div>
            <div className="text-xs text-gray-500">Socket: {status}</div>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-slate-50 py-4">
          {loadingRoom ? (
            <div className="flex h-full items-center justify-center">
              <Spin />
            </div>
          ) : roomMessages.length ? (
            <div className="space-y-3 px-1">
              {roomMessages.map((message) => (
                <div
                  key={message.id}
                  className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm shadow-sm ${
                    message.isSelf ? 'ml-auto bg-slate-900 text-white' : 'bg-white text-gray-800'
                  }`}
                >
                  <div className="mb-1 text-[11px] opacity-70">
                    {message.senderName || message.senderId || 'Unknown'}
                  </div>
                  <div>{message.content}</div>
                  <div className="mt-1 text-[10px] opacity-60">
                    {new Date(message.createdAt).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-full items-center justify-center">
              <Empty description="Chưa có tin nhắn. Gửi tin đầu tiên để tạo chat room." />
            </div>
          )}
        </div>

        <div className="border-t border-gray-200 pt-4">
          {(error || socketError) && <div className="mb-3 text-sm text-red-500">{error || socketError}</div>}

          <form onSubmit={handleSendMessage} className="flex gap-2">
            <Input
              value={draftMessage}
              onChange={(event) => setDraftMessage(event.target.value)}
              placeholder={`Nhắn cho ${authorName}...`}
              disabled={!authorId}
            />
            <Button type="primary" htmlType="submit" loading={sending} disabled={!draftMessage.trim()}>
              Gửi
            </Button>
          </form>
        </div>
      </div>
    </Modal>
  );
}
