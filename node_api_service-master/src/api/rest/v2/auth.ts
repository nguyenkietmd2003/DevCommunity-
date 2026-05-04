import { API } from 'api';
import * as handlers from 'api/handlers/auth';

export function initAuth(api: API) {
  api.baseRoutes.auths.get('/test', api.handler(handlers.test));
  api.baseRoutes.auths.post('/login', api.handler(handlers.Login));
  api.baseRoutes.auths.post('/verify', api.handler(handlers.checkVerifyPayload));
  api.baseRoutes.auths.post('/test2', api.handler(handlers.test2));
  api.baseRoutes.auths.post('/refresh_token', api.handler(handlers.refresh_token));
  api.baseRoutes.auths.post('/me', api.handler(handlers.authenticate));

}
