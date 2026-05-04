import { ObjectId } from 'mongodb';

export interface IPostLike {
  _id?: ObjectId;
  postId: ObjectId;
  userId: ObjectId;
  createdAt?: Date;
}
