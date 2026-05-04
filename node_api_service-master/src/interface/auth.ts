import { ObjectId } from 'mongodb';

export interface IRefreshToken {
  _id?: ObjectId;
  userId: ObjectId;
  token: string;

  userAgent?: string;
  ip?: string;

  expiredAt: Date;
  createdAt?: Date;
}
