import { ObjectId } from 'mongodb';
import { ESortOrder } from './enum';

export interface IPost {
  _id?: ObjectId;
  authorId: ObjectId;
  content: string;
  images?: string[];
  likes?: ObjectId[];
  commentsCount: Number;
  createdAt?: Date;
}

export interface IPost1 {
  _id?: ObjectId;
  authorId: ObjectId;
  title: string;
  content: string;
  images?: string[];
  files?: PostFile[];
  tags?: ObjectId[];
  tagNames?: string[];
  viewCount: number;
  likesCount: number;
  commentsCount: number;
  isLikedByMe: boolean;
  isDeleted: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface PostFilter {
  page?: number;
  limit?: number;
  authorId?: string;
  keyword?: string;
  fromDate?: string;
  toDate?: string;
  sortBy?: 'createdAt' | 'likesCount' | 'viewCount';
  sortOrder?: ESortOrder;
}

export interface PostFile {
  id: string;
  url: string;
  name: string;
  type: string;
  size: number;
  width?: number;
  height?: number;
  uploadedAt: Date;
}
