import { ObjectId } from 'mongodb';

export interface IComment {
  _id?: ObjectId;
  postId: ObjectId;
  userId: ObjectId;
  content: string;
  createdAt?: Date;
}
