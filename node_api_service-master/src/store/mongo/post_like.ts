import { ClientSession, Db, ObjectId } from 'mongodb';

import { IPostLike } from 'interface/post_like';
import { PostLikes } from 'model/post_like';
import { BaseStore } from './base';

export class MongoPostLike extends BaseStore<IPostLike> {
  constructor(db: Db) {
    super(db, 'post_likes');
  }

  async createOne(data: PostLikes, session?: ClientSession) {
    data.preSave();
    const result = await this.collection.insertOne({ ...data }, { session });
    data._id = result.insertedId;
    return data;
  }

  async findByPostAndUser(postId: string, userId: string) {
    return this.collection.findOne({
      postId: new ObjectId(postId),
      userId: new ObjectId(userId),
    });
  }

  async deleteByPostAndUser(postId: string, userId: string) {
    await this.collection.deleteOne({
      postId: new ObjectId(postId),
      userId: new ObjectId(userId),
    });
  }

  async countByPost(postId: string) {
    return this.collection.countDocuments({
      postId: new ObjectId(postId),
    });
  }
}
