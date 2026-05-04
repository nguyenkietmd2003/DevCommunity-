import { IDataComment } from './comment';

export interface IPostAuthor {
  _id?: string;
  id?: string;
  fullName?: string;
  username?: string;
  email?: string;
  avatar?: string;
  voteCount?: number;
  isVotedByMe?: boolean;
}

export interface IPostTag {
  id: string;
  _id?: string;
  name?: string;
  slug?: string;
}

export interface IPostFile {
  id?: string;
  url: string;
  name?: string;
  type?: string;
  size?: number;
  width?: number;
  height?: number;
  uploadedAt?: string;
}

export interface IFilterPost {
  authorId: string;
  content: string;
  registerButton?: string;
  isOngoing?: boolean;
}

export interface IFormPost {
  content: string;
  tagInput?: string;
  tagNames?: string[];
}

export interface IDataPost {
  _id?: string;
  id?: string;
  authorId: string;
  title?: string;
  content: string;
  images?: string[];
  files?: IPostFile[];
  likes?: string[];
  likesCount?: number;
  isLikedByMe?: boolean;
  viewCount?: number;
  commentsCount: number;
  createdAt?: string;
  updatedAt?: string;
  tags?: IPostTag[];
  comments?: IDataComment[];
  author?: IPostAuthor;
  user?: IPostAuthor;
}
