import { ObjectId } from 'mongodb';

export interface Ichat_room {
  _id?: ObjectId;
  members: ObjectId[];
  lastMessage?: {
    content: string;
    senderId: ObjectId;
    createAt: Date;
  };
  createdAt?: Date;
}
