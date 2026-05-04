import { useEffect, useState } from 'react';
import cookie from 'react-cookies';

import * as chatRoomApi from '@apis/chat_room';
import * as userApi from '@apis/user';
import { getChatInboxItems, IChatInboxItem, saveChatInboxItems, subscribeChatInbox } from 'src/utils/chatInbox';

type RawChatInboxItem = IChatInboxItem & {
  _id?: string;
  members?: string[];
  createdAt?: string;
};

const normalizeInboxItems = async (items: RawChatInboxItem[]) => {
  const currentUserId = `${cookie.load('user_id') || ''}`;

  const normalizedItems = await Promise.all(
    items.map(async (item) => {
      const members = Array.isArray(item.members) ? item.members.filter(Boolean) : [];
      const resolvedRoomId = item.roomId || item._id || '';
      const resolvedPeerId =
        item.peerId || members.find((memberId) => memberId !== currentUserId) || '';

      let resolvedPeerName = item.peerName;
      let resolvedPeerAvatar = item.peerAvatar;

      if ((!resolvedPeerName || resolvedPeerName === 'Unknown author') && resolvedPeerId) {
        try {
          const peer = await userApi.getUserDetail(resolvedPeerId);
          resolvedPeerName = peer.fullName || peer.username || peer.email || resolvedPeerId;
          resolvedPeerAvatar = peer.avatar || resolvedPeerAvatar;
        } catch (_error) {
          resolvedPeerName = resolvedPeerName || resolvedPeerId || 'Unknown author';
        }
      }

      return {
        roomId: resolvedRoomId,
        peerId: resolvedPeerId,
        peerName: resolvedPeerName || resolvedPeerId || 'Unknown author',
        peerAvatar: resolvedPeerAvatar,
        lastMessage: item.lastMessage || '',
        lastMessageAt: item.lastMessageAt || item.createdAt || new Date().toISOString(),
        members,
      } satisfies IChatInboxItem;
    }),
  );

  return normalizedItems.filter((item) => item.roomId);
};

export function useChatInbox() {
  const [items, setItems] = useState<IChatInboxItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setItems(getChatInboxItems());

    const bootstrapInbox = async () => {
      setLoading(true);

      try {
        const response = await chatRoomApi.getMyRooms();
        const normalizedItems = await normalizeInboxItems((response || []) as RawChatInboxItem[]);
        saveChatInboxItems(normalizedItems);
        setItems(getChatInboxItems());
      } catch (_error) {
        setItems(getChatInboxItems());
      } finally {
        setLoading(false);
      }
    };

    bootstrapInbox();

    return subscribeChatInbox(() => {
      setItems(getChatInboxItems());
    });
  }, []);

  return {
    items,
    loading,
    unreadCount: items.length,
  };
}
