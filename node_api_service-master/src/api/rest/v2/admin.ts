import { API } from 'api';
import * as handlers from 'api/handlers/admin';

export function initAdmin(api: API) {
  api.baseRoutes.admin.get('/dashboard', api.handler(handlers.dashboard));
  api.baseRoutes.admin.post('/notifications/broadcast', api.handler(handlers.broadcastNotification));
}
