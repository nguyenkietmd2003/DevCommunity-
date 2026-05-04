import { baseApi } from './constant/axios-config';
import { IChatMessage, ICreateMessagePayload } from 'src/interface/chat';

export const MESSAGE_API = {
  urlGetMessages: '/messages',
  urlCreateMessage: '/messages/create',
};

export function getMessages(chatRoomId: string) {
  return baseApi<IChatMessage[]>({
    method: 'GET',
    url: MESSAGE_API.urlGetMessages,
    params: { chatRoomId },
  });
}

export function createMessage(data: ICreateMessagePayload) {
  return baseApi<IChatMessage>({
    method: 'POST',
    url: MESSAGE_API.urlCreateMessage,
    data,
  });
}
