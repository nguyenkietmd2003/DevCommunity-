import { API } from 'api';
import * as handlers from 'api/handlers/user';

export function initUser(api: API) {
  api.baseRoutes.users.get('/', api.handler(handlers.test));

  api.baseRoutes.users.get('/:userId', api.handler(handlers.getDetail));
  api.baseRoutes.users.post('/:userId/vote', api.handler(handlers.toggleVote));
  api.baseRoutes.users.post('/', api.handler(handlers.create));
  api.baseRoutes.users.post('/:userId', api.handler(handlers.updateUser));
}
