import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '@store/reducer';
import { IErrorsValidate } from 'src/models/form/errors.model';

interface IRoles {
  [key: string]: string;
}
interface IPermissions {
  [key: string]: string;
}

export interface AuthState {
  authLogin: boolean;
  message?: any;
  loadingLogin: boolean;
  loadingAuth: boolean;
  roles: IRoles;
  permissions: IPermissions;
  loadingPreLogin: boolean;
  payloadLogin: {
    email: string;
    password: string;
    userId: string;
  };
  errorsValidate: IErrorsValidate;
}

export const initialState: AuthState = {
  authLogin: false,
  message: {},
  loadingLogin: false,
  loadingAuth: false,
  roles: {},
  permissions: {},
  loadingPreLogin: false,
  payloadLogin: {
    email: '',
    password: '',
    userId: '',
  },
  errorsValidate: {},
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess: (state, { payload }: PayloadAction<any>) => {
      state.authLogin = true;
      state.message = payload;
      state.loadingLogin = false;
    },
    loginFailed: (state, { payload }: PayloadAction<any>) => {
      state.authLogin = false;
      state.message = payload;
      state.loadingLogin = false;
    },
    setAuthLogin: (state, { payload }: PayloadAction<boolean>) => {
      state.authLogin = payload;
    },
    setMessage: (state, { payload }: PayloadAction<any>) => {
      state.message = payload;
    },
    loadingLogin: (state) => {
      state.loadingLogin = true;
    },
    loadedAuth: (state, { payload }: PayloadAction<boolean>) => {
      state.loadingAuth = payload;
    },
    setRoles: (state, { payload }: PayloadAction<{ roles: IRoles; permissions: IPermissions }>) => {
      state.roles = payload.roles;
      state.permissions = payload.permissions;
    },
    preLoginSuccess: (state, { payload }: PayloadAction<{ email: string; userId: string }>) => {
      state.payloadLogin.email = payload.email;
      state.payloadLogin.userId = payload.userId;
    },
    resetState: () => initialState,
  },
});

export const sliceActions = authSlice.actions;
export const authReducer = authSlice.reducer;
export const authSelector = (state: RootState) => state.auth;
