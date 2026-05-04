import { API } from 'api';
import * as handlers from 'api/handlers/comment';
export function initComment(api: API) {
  api.baseRoutes.comment.get('/test', api.handler(handlers.test));
  api.baseRoutes.comment.get('/', api.handler(handlers.getComments));
  api.baseRoutes.comment.post('/create', api.handler(handlers.Comment));
  api.baseRoutes.comment.post('/post', api.handler(handlers.Update));
}
