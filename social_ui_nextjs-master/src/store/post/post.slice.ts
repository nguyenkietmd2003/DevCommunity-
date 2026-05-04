import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '@store/reducer';
import { Post } from 'src/models/post';

export interface IState {
  dataList: Post[];
  totalData: number;
  loadingGetList: boolean;
  post: Post;
  postId: string;
}

export const initialState: IState = {
  dataList: [],
  loadingGetList: false,
  post: new Post(),
  totalData: 0,
  postId: '',
};

export const postSlice = createSlice({
  name: 'post',
  initialState,
  reducers: {
    getListDataPost: (state, { payload }) => {
      state.dataList = payload;
    },

    createPost: (state, { payload }: PayloadAction<Post>) => {
      state.post = payload;
      state.postId = payload?._id;
      state.dataList = [payload, ...state.dataList];
    },

    detailPost: (state, { payload }) => {
      state.post = payload;
    },
    updatePost: (state, { payload }) => {
      state.post = payload;
      state.dataList = state.dataList.map((item) => {
        if (item._id === payload._id) {
          return payload;
        } else return item;
      });
    },
    removePost: (state, { payload }) => {
      state.dataList = state.dataList.filter((item) => item._id !== payload);
    },
  },
});

export const postAction = postSlice.actions;
export const postReducer = postSlice.reducer;
export const postSelector = (state: RootState) => state.post;
