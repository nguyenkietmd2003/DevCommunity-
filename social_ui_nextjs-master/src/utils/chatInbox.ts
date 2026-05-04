import { IChatMessage, IChatUser } from 'src/interface/chat';
import cookie from 'react-cookies';

export interface IChatInboxItem {
  roomId: string;
  peerId: string;
  peerName: string;
  peerAvatar?: string;
  lastMessage: string;
  lastMessageAt: string;
  members?: string[];
}

const STORAGE_KEY = 'chat_inbox_items';
const EVENT_NAME = 'chat-inbox-updated';

const canUseWindow = () => typeof window !== 'undefined';
const getCurrentUserId = () => `${cookie.load('user_id') || ''}`;
const getStorageKey = () => {
  const currentUserId = getCurrentUserId();
  return currentUserId ? `${STORAGE_KEY}:${currentUserId}` : '';
};

const sortByLatest = (items: IChatInboxItem[]) => {
  return [...items].sort((left, right) => {
    return new Date(right.lastMessageAt).getTime() - new Date(left.lastMessageAt).getTime();
  });
};

export const getChatInboxItems = (): IChatInboxItem[] => {
  if (!canUseWindow()) return [];

  try {
    const storageKey = getStorageKey();
    if (!storageKey) return [];

    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];

    const parsed = JSON.parse(raw) as IChatInboxItem[];
    if (!Array.isArray(parsed)) return [];

    return sortByLatest(parsed);
  } catch (_error) {
    return [];
  }
};

export const saveChatInboxItems = (items: IChatInboxItem[]) => {
  if (!canUseWindow()) return;

  const storageKey = getStorageKey();
  if (!storageKey) return;

  window.localStorage.setItem(storageKey, JSON.stringify(sortByLatest(items)));
  window.dispatchEvent(new CustomEvent(EVENT_NAME));
};

export const upsertChatInboxItem = (peer: IChatUser, roomId: string, message: IChatMessage) => {
  if (!canUseWindow() || !roomId) return;

  const peerId = peer._id || peer.id || '';
  const peerName = peer.fullName || peer.username || peer.email || peerId || 'Unknown author';

  const nextItem: IChatInboxItem = {
    roomId,
    peerId,
    peerName,
    peerAvatar: peer.avatar,
    lastMessage: message.content,
    lastMessageAt: message.createdAt,
    members: [peerId].filter(Boolean),
  };

  const currentItems = getChatInboxItems();
  const nextItems = currentItems.filter((item) => item.roomId !== roomId && item.peerId !== peerId);
  nextItems.unshift(nextItem);
  saveChatInboxItems(nextItems);
};

export const subscribeChatInbox = (callback: () => void) => {
  if (!canUseWindow()) {
    return () => undefined;
  }

  const handler = () => callback();
  window.addEventListener(EVENT_NAME, handler);
  window.addEventListener('storage', handler);

  return () => {
    window.removeEventListener(EVENT_NAME, handler);
    window.removeEventListener('storage', handler);
  };
};
