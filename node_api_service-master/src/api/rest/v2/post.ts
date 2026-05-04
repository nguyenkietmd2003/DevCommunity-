import { API } from 'api';
import * as handlers from 'api/handlers/post';

export function initPost(api: API) {
  api.baseRoutes.post.get('/test', api.handler(handlers.test));
  api.baseRoutes.post.get('/trending-tags', api.handler(handlers.getTrendingTags));
  api.baseRoutes.post.get('/', api.handler(handlers.getList));
  api.baseRoutes.post.post('/:postId/like', api.handler(handlers.toggleLike));
  api.baseRoutes.post.get('/:postId', api.handler(handlers.getDetail));
  api.baseRoutes.post.post('/create', api.handler(handlers.create));
  api.baseRoutes.post.post('/update', api.handler(handlers.Update));
  api.baseRoutes.post.post('/delete', api.handler(handlers.Delete));
}
