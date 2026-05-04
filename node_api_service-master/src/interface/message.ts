import { ObjectId } from 'mongodb';

export interface IMessage {
  _id?: ObjectId;
  roomId: ObjectId;
  senderId: ObjectId;
  content: string;
  type: 'text' | 'image';
  createdAt?: Date;
}
