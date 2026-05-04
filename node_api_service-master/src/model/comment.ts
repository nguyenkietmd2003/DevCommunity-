import { IComment } from 'interface/comment';
import { ObjectId } from 'mongodb';

const where = 'Model.comment';

export class Comments implements IComment {
  _id?: ObjectId;
  userId: ObjectId;
  postId: ObjectId;
  content: string;
  createdAt?: Date;

  constructor(data: IComment) {
    this._id = data._id;
    this.userId = data.userId;
    this.postId = data.postId;
    this.content = data.content;
    this.createdAt = data.createdAt;
  }

  static async sequelize(data: any) {
    return new Comments(data);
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
