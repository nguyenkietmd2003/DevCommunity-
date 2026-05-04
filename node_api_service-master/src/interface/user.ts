import { ObjectId } from 'mongodb';
import { ESortOrder } from './enum';

//<- entity
export interface IUser {
  _id?: ObjectId;
  username: string;
  email: string;
  password: string;
  createdAt?: Date;
}

export interface IUser2 {
  _id?: ObjectId;
  username: string;
  email: string;
  avata?: string;
  password: string;
  createdAt?: Date;
}

//<- Filter, query
export interface IUserFilter {
  keyword?: string;
  ids?: string;
  page?: string;
  limit?: number;
  sort?: number;
  order?: ESortOrder;
}

