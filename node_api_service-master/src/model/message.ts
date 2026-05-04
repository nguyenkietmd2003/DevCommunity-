import { IMessage } from 'interface/message';
import { ObjectId } from 'mongodb';

export class Messages implements IMessage {
  _id?: ObjectId;
  roomId: ObjectId;
  senderId: ObjectId;
  content: string;
  type: 'text' | 'image';
  createdAt?: Date;
  constructor(data: IMessage) {
    this._id = data._id;
    this.roomId = data.roomId;
    this.senderId = data.senderId;
    this.content = data.content;
    this.type = data.type;
    this.createdAt = data.createdAt;
  }

  static async sequelize(data: any) {
    return new Messages(data);
  }
  preSave() {
    if (!this._id) delete this._id;
    if (!this.createdAt) this.createdAt = new Date();
  }
  preUpdate() {
    delete this._id;
    delete this.createdAt;
  }
}
