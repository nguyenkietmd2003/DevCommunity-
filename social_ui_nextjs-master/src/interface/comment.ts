import { IPostAuthor } from './post';

export interface IDataComment {
  _id?: string;
  postId: string;
  userId: string;
  content: string;
  createdAt?: string;
  user?: IPostAuthor | null;
}

export interface ICreateCommentPayload {
  postId: string;
  userId: string;
  content: string;
}
