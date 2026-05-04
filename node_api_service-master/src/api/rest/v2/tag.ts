import { API } from 'api';
import * as handlers from 'api/handlers/tag';

export function initTag(api: API) {
  api.baseRoutes.tag.get('/test', api.handler(handlers.test));
  api.baseRoutes.tag.get('/t', api.handler(handlers.Tesssttt));
  api.baseRoutes.tag.get('/', api.handler(handlers.getList));
  api.baseRoutes.tag.post('/create', api.handler(handlers.create));
  api.baseRoutes.tag.post('/delete', api.handler(handlers.Delete));
}
