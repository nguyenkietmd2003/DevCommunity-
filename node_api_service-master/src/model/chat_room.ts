import { Ichat_room } from 'interface/chat_room';
import { ObjectId } from 'mongodb';

export class Chat_Rooms implements Ichat_room {
  _id?: ObjectId;
  members: ObjectId[];
  lastMessage? : { content: string; senderId: ObjectId; createAt: Date };
  createdAt?: Date;
  constructor(data: Ichat_room) {
    this._id = data._id;
    this.members = data.members;
    this.lastMessage = data.lastMessage;
    this.createdAt = data.createdAt;
  }

  static async sequelize(data: any) {
    return new Chat_Rooms(data);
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
