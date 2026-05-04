import { ObjectId } from 'mongodb';

export interface ITag {
  _id?: ObjectId;
  name: string;
  slug?: string;
  createdAt?: Date;
}
