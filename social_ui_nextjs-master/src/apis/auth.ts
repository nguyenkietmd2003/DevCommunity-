import { baseApi } from './constant/axios-config';

export const AUTH_API = {
  urlAuthLogin: '/auths/login',
  urlAuthRefresh_Token: '/auths/refresh_token',
  urlAuthAuthenticate: '/auths/me',
};

export function login(data: { email: string; password: string }) {
  return baseApi({
    method: 'POST',
    url: AUTH_API.urlAuthLogin,
    data,
  });
}

export function refreshToken(data: { refresh_token: string }) {
  return baseApi<{ access_token: string }>({
    method: 'POST',
    url: AUTH_API.urlAuthRefresh_Token,
    data,
  });
}

export function authenticate() {
  return baseApi({
    method: 'POST',
    url: AUTH_API.urlAuthAuthenticate,
  });
}
