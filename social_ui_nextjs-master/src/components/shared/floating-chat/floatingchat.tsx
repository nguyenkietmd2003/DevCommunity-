import { FormEvent, useEffect, useMemo, useState } from 'react';
import cookie from 'react-cookies';

import { useChatSocket } from '@hooks/useChatSocket';

const STATUS_LABELS = {
  idle: 'Idle',
  connecting: 'Connecting',
  connected: 'Connected',
  disconnected: 'Disconnected',
  error: 'Error',
};

export default function FloatingChat() {
  const [open, setOpen] = useState(false);
  const [draftMessage, setDraftMessage] = useState('');
  const [draftRoomId, setDraftRoomId] = useState('global');
  const currentUserId = useMemo(() => cookie.load('user_id') || '', []);
  const { roomId, messages, status, error, isConnected, joinRoom, sendMessage } = useChatSocket('global');

  useEffect(() => {
    setDraftRoomId(roomId);
  }, [roomId]);

  const unread = useMemo(
    () => messages.filter((message) => !message.isSelf).length,
    [messages]
  );
  const roomMessages = useMemo(
    () => messages.filter((message) => !message.roomId || message.roomId === roomId),
    [messages, roomId]
  );

  const handleJoinRoom = () => {
    if (!draftRoomId.trim()) return;
    joinRoom(draftRoomId);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draftMessage.trim()) return;
    sendMessage(draftMessage);
    setDraftMessage('');
  };

  if (!currentUserId) return null;

  return (
    <>
      {open && (
        <div className="fixed bottom-24 right-6 z-50 flex h-[30rem] w-[22rem] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-slate-900 px-4 py-3 text-white">
            <div>
              <div className="text-sm font-semibold">Chat Socket</div>
              <div className="text-xs text-slate-300">{STATUS_LABELS[status]}</div>
            </div>
            <button type="button" onClick={() => setOpen(false)} className="text-sm text-slate-300">
              Close
            </button>
          </div>

          <div className="border-b border-gray-200 px-3 py-3">
            <label htmlFor="chat-room-id" className="mb-1 block text-xs font-medium text-gray-600">
              Room ID
            </label>
            <div className="flex gap-2">
              <input
                id="chat-room-id"
                value={draftRoomId}
                onChange={(event) => setDraftRoomId(event.target.value)}
                className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none"
                placeholder="Enter room id"
              />
              <button
                type="button"
                onClick={handleJoinRoom}
                disabled={!isConnected}
                className="rounded-lg bg-slate-900 px-3 py-2 text-sm text-white disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                Join
              </button>
            </div>
            <div className="mt-2 text-[11px] text-gray-500">
              User: {currentUserId} | Active room: {roomId || '-'}
            </div>
            {error && <div className="mt-2 text-xs text-red-500">{error}</div>}
          </div>

          <div className="flex-1 space-y-3 overflow-auto bg-slate-50 px-3 py-3">
            {!roomMessages.length && (
              <div className="rounded-xl border border-dashed border-gray-300 bg-white p-3 text-sm text-gray-500">
                No messages yet. Join a room and send the first message.
              </div>
            )}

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
                  {new Date(message.createdAt).toLocaleTimeString()}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="border-t border-gray-200 bg-white p-3">
            <div className="flex gap-2">
              <input
                value={draftMessage}
                onChange={(event) => setDraftMessage(event.target.value)}
                className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none"
                placeholder="Enter message"
              />
              <button
                type="submit"
                disabled={!isConnected || !roomId.trim()}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-blue-300"
              >
                Send
              </button>
            </div>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white shadow-lg transition hover:bg-slate-800"
      >
        Chat

        {unread > 0 && !open && (
          <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs text-white">
            {unread}
          </span>
        )}
      </button>
    </>
  );
}
