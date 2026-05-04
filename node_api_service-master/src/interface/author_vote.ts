import { ObjectId } from 'mongodb';

export interface IAuthorVote {
  _id?: ObjectId;
  authorId: ObjectId;
  voterId: ObjectId;
  createdAt?: Date;
}
