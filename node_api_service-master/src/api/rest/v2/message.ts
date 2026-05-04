import { API } from 'api';
import * as handlers from 'api/handlers/message';
export function initMessage(api: API) {
  api.baseRoutes.message.get('/test', api.handler(handlers.test));
  api.baseRoutes.message.get('/', api.handler(handlers.getMessages));
  api.baseRoutes.message.post('/create', api.handler(handlers.SendMessage));
  api.baseRoutes.message.post('/post', api.handler(handlers.Delete));
}
