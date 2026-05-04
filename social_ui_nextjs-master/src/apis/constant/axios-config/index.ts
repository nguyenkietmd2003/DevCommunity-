import axios, { Method } from 'axios';
import cookie from 'react-cookies';

import store from '@store/index';
import { logoutUser } from '@store/auth/auth.action';
import { IResponseError } from 'src/interface/auth';
import { authApi } from '@apis/index';

const apiEndpoint = process.env.ENDPOINT;
const axiosInstance = axios.create({
  baseURL: apiEndpoint,
});

let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

async function refreshAccessToken() {
  try {
    const refreshToken = cookie.load('refresh_token');
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    //
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      });
    }
    isRefreshing = true;

    //
    const data = await authApi.refreshToken({ refresh_token: refreshToken });
    const accessToken = data.access_token;
    cookie.save('access_token', accessToken, { path: '/' });
    processQueue(null, accessToken);
    return accessToken;
  } catch (error) {
    cookie.remove('access_token');
    cookie.remove('refresh_token');
    cookie.remove('user_id');
    localStorage.clear();
    store.dispatch(logoutUser() as any);
    processQueue(error, null);
    throw error;
  } finally {
    isRefreshing = false;
  }
}

axiosInstance.interceptors.request.use(
  (config) => {
    const token = cookie.load('access_token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`; // for Node.js Express back-end
    }
    const fullUrl = `${config.baseURL}${config.url}`;
    console.log(`[API] ${config.method?.toUpperCase()} ${fullUrl}`, {
      params: config.params,
      data: config.data,
    });
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle token expiration and refresh
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;

    if (error.response && error.response.status === 401 && !config._retry) {
      config._retry = true;
      const accessToken = await refreshAccessToken();
      if (!accessToken) {
        return Promise.reject(error);
      }

      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${accessToken}`,
      };

      return axiosInstance(config);
    }

    return Promise.reject(error);
  }
);

const ErrorResponse = (e): IResponseError => {
  return { ...e.response?.data, statusCode: e.response?.status };
};

interface IPramsRequest {
  url: string;
  method: Method;
  headers?;
  data?;
  params?;
  onUploadProgress?: (progressEvent: any) => void;
}

export async function baseApi<T>({
  url,
  method,
  headers,
  data,
  params,
  onUploadProgress,
}: IPramsRequest): Promise<T> {
  return new Promise((resolve, reject) => {
    let lang = localStorage.getItem('locate');
    if (!lang) lang = 'vi';
    axiosInstance({
      url: url,
      method,
      headers: {
        Authorization: `Bearer ${cookie.load('access_token')}`,
        'x-user-id': cookie.load('user_id') || '',
        'Accept-language': lang,
        'Cache-Control': 'no-cache',
        Pragma: 'no-cache',
        Expires: '0',
        ...headers,
      },
      params,
      data,
      onUploadProgress,
    })
      .then(({ data }: { data: T }) => {
        resolve(data);
      })
      .catch((e) => reject(ErrorResponse(e)));
  });
}
