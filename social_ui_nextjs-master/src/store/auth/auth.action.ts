import { AppThunk } from '..';
import cookie from 'react-cookies';
import { sliceActions } from './auth.slice';
import Router from 'next/router';
import { alertActions } from '@store/action';
import { authApi } from '@apis/index';

const authSuccess =
  (response: any): AppThunk =>
  async (dispatch) => {
    if (response?.accessToken) {
      cookie.save('access_token', response.accessToken, { path: '/' });
      cookie.save('refresh_token', response.refreshToken, { path: '/' });
      cookie.save('user_id', response.userId, { path: '/' });
    } else {
      console.log('response authSucess', response);
    }
    dispatch(
      sliceActions.loginSuccess({
        loginFailed: null,
        loginSuccess: 'Login Success',
      })
    );
  };

export const login =
  (email: string, password: string): AppThunk =>
  async (dispatch) => {
    try {
      dispatch(sliceActions.loadingLogin());
      const data = await authApi.login({ email, password });
      dispatch(authSuccess(data));
      Router.push('/');
    } catch (error) {
      dispatch(
        sliceActions.loginFailed({
          loginFailed: 'Login Failed',
          loginSuccess: null,
        })
      );
    }
  };

export const authenticate = (): AppThunk => async (dispacth) => {
  try {
    dispacth(sliceActions.loadedAuth(true));
    const response = await authApi.authenticate();
    console.log(response);
    dispacth(sliceActions.setAuthLogin(true));
  } catch (error) {
    dispacth(sliceActions.setAuthLogin(false));
    if (error?.statusCode == 401) {
      const c = cookie.loadAll();
      const keys = Object.keys(c);
      keys.forEach((key) => cookie.remove(key));
      localStorage.clear();
    }
  } finally {
    dispacth(sliceActions.loadedAuth(false));
  }
};

export const logoutUser = (): AppThunk => async (dispatch) => {
  // authAPI.logout().catch(()=>{})
  cookie.remove('access_token');
  cookie.remove('refresh_token');
  cookie.remove('user_id');
  localStorage.clear();
  dispatch(sliceActions.resetState());
};

export const forgotPassword =
  (
    data: {
      email: string;
    },
    onSuccess: () => void,
    onError?: (error: any) => void
  ): AppThunk =>
  async (dispatch) => {
    try {
      // await authAPI.forgotPassword(data.email)
      dispatch(
        alertActions.alertSuccess(
          'System has sent a confirmation email regarding your request. Please check your inbox'
        )
      );
      onSuccess();
    } catch (error) {
      error?.message && dispatch(alertActions.alertError(error?.message));
      onError(error);
    }
  };

export const setMessage = sliceActions.setMessage;
export const preLoginSuccess = sliceActions.preLoginSuccess;
