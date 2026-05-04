import { baseApi } from './constant/axios-config';
import { IChatRoom, ICreatePrivateRoomPayload, IFindPrivateRoomPayload } from 'src/interface/chat';
import { IChatInboxItem } from 'src/utils/chatInbox';

export const CHAT_ROOM_API = {
  urlGetMyRooms: '/chat_rooms/my',
  urlFindPrivateRoom: '/chat_rooms/private',
  urlCreatePrivateRoom: '/chat_rooms/create_private',
};

export function getMyRooms() {
  return baseApi<IChatInboxItem[]>({
    method: 'GET',
    url: CHAT_ROOM_API.urlGetMyRooms,
  });
}

export function findPrivateRoom(params: IFindPrivateRoomPayload) {
  return baseApi<IChatRoom | null>({
    method: 'GET',
    url: CHAT_ROOM_API.urlFindPrivateRoom,
    params,
  });
}

export function createPrivateRoom(data: ICreatePrivateRoomPayload) {
  return baseApi<IChatRoom>({
    method: 'POST',
    url: CHAT_ROOM_API.urlCreatePrivateRoom,
    data,
  });
}
