import { IComment } from 'interface/comment';
import { BaseStore } from './base';
import { ClientSession, Db, ObjectId } from 'mongodb';
import { Comments } from 'model/comment';

export class MongoComment extends BaseStore<IComment> {
  constructor(db: Db) {
    super(db, 'comments');
  }

  async getOne() {
    return this.collection.findOne<IComment>();
  }

  async createOne(data: Comments, session?: ClientSession) {
    data.preSave();
    const result = await this.collection.insertOne({ ...data }, { session });
    data._id = result.insertedId;
    return data;
  }

  async updateOne(id: string, data: Comments, session?: ClientSession) {
    data.preUpdate();
    await this.baseUpdate({ _id: new ObjectId(id) }, { $set: data }, { session });
    data._id = new ObjectId(id);
    return data;
  }

  async getByIdWithUser(commentId: string) {
    const [comment] = await this.collection
      .aggregate<
        IComment & {
          user?: {
            _id?: ObjectId;
            id?: string;
            fullName?: string;
            username?: string;
            email?: string;
            avatar?: string;
          };
        }
      >([
        {
          $match: {
            _id: new ObjectId(commentId),
          },
        },
        {
          $addFields: {
            normalizedUserId: {
              $cond: [
                { $eq: [{ $type: '$userId' }, 'objectId'] },
                '$userId',
                {
                  $convert: {
                    input: '$userId',
                    to: 'objectId',
                    onError: null,
                    onNull: null,
                  },
                },
              ],
            },
          },
        },
        {
          $lookup: {
            from: 'users',
            localField: 'normalizedUserId',
            foreignField: '_id',
            as: 'user',
          },
        },
        {
          $unwind: {
            path: '$user',
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $addFields: {
            userId: {
              $cond: [
                { $ifNull: ['$normalizedUserId', false] },
                { $toString: '$normalizedUserId' },
                { $toString: '$userId' },
              ],
            },
            postId: { $toString: '$postId' },
            user: {
              _id: '$user._id',
              id: { $toString: '$user._id' },
              fullName: '$user.fullName',
              username: '$user.username',
              email: '$user.email',
              avatar: '$user.avatar',
            },
          },
        },
      ])
      .toArray();

    return comment || null;
  }

  // get list comment by post id join with info account user 

  async getByPostId(postId: string) {
    return this.collection
      .aggregate<
        IComment & {
          user?: {
            _id?: ObjectId;
            id?: string;
            fullName?: string;
            username?: string;
            email?: string;
            avatar?: string;
          };
        }
      >([
        {
          $match: {
            postId: new ObjectId(postId),
          },
        },
        {
          $addFields: {
            normalizedUserId: {
              $cond: [
                { $eq: [{ $type: '$userId' }, 'objectId'] },
                '$userId',
                {
                  $convert: {
                    input: '$userId',
                    to: 'objectId',
                    onError: null,
                    onNull: null,
                  },
                },
              ],
            },
          },
        },
        {
          $lookup: {
            from: 'users',
            localField: 'normalizedUserId',
            foreignField: '_id',
            as: 'user',
          },
        },
        {
          $unwind: {
            path: '$user',
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $addFields: {
            userId: {
              $cond: [
                { $ifNull: ['$normalizedUserId', false] },
                { $toString: '$normalizedUserId' },
                { $toString: '$userId' },
              ],
            },
            postId: { $toString: '$postId' },
            user: {
              _id: '$user._id',
              id: { $toString: '$user._id' },
              fullName: '$user.fullName',
              username: '$user.username',
              email: '$user.email',
              avatar: '$user.avatar',
            },
          },
        },
        {
          $sort: {
            createdAt: 1,
          },
        },
      ])
      .toArray();
  }
}
