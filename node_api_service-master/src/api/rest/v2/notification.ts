import { API } from 'api';
import * as handlers from 'api/handlers/notification';

export function initNotification(api: API) {
  api.baseRoutes.notification.get('/', api.handler(handlers.getList));
  api.baseRoutes.notification.post('/read', api.handler(handlers.markRead));
  api.baseRoutes.notification.post('/delete', api.handler(handlers.Delete));
}
