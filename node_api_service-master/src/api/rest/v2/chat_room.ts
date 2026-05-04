import { API } from 'api';
import * as handlers from 'api/handlers/chat_room';

export function initChat_Room(api: API) {
  api.baseRoutes.chat_room.get('/test', api.handler(handlers.test));
  api.baseRoutes.chat_room.get('/my', api.handler(handlers.getMyRooms));
  api.baseRoutes.chat_room.get('/private', api.handler(handlers.findPrivateRoom));
  api.baseRoutes.chat_room.post('/create', api.handler(handlers.create));
  api.baseRoutes.chat_room.post('/create_private', api.handler(handlers.createPrivateRoom));
  api.baseRoutes.chat_room.post('/delete', api.handler(handlers.Delete));
}
