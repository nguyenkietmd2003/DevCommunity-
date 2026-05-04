import { IPostLike } from 'interface/post_like';
import { ObjectId } from 'mongodb';

export class PostLikes implements IPostLike {
  _id?: ObjectId;
  postId: ObjectId;
  userId: ObjectId;
  createdAt?: Date;

  constructor(data: IPostLike) {
    this._id = data._id;
    this.postId = data.postId;
    this.userId = data.userId;
    this.createdAt = data.createdAt;
  }

  static async sequelize(data: any) {
    return new PostLikes(data);
  }

  preSave() {
    if (!this._id) delete this._id;
    if (!this.createdAt) this.createdAt = new Date();
  }
}
