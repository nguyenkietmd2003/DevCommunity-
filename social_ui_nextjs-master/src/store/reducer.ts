import { combineReducers } from 'redux';
import { alertReducer } from './alert/alert.slice';
import { authReducer } from './auth/auth.slice';
import { modalReducer } from './modal/modal.slice';
import { postReducer } from './post/post.slice';

const rootReducer = combineReducers({
  alert: alertReducer,
  auth: authReducer,
  modal: modalReducer,
  post: postReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
export default rootReducer;
