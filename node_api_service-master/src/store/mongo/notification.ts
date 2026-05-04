import { ClientSession, Db, ObjectId } from 'mongodb';

import { INotification } from 'interface/notification';
import { Notifications } from 'model/notification';
import { BaseStore } from './base';

export class MongoNotification extends BaseStore<INotification> {
  constructor(db: Db) {
    super(db, 'notifications');
  }

  async createOne(data: Notifications, session?: ClientSession) {
    data.preSave();
    const result = await this.collection.insertOne({ ...data }, { session });
    data._id = result.insertedId;
    return data;
  }

  async getByNguoiNhanId(nguoiNhanId: string) {
    return this.collection
      .aggregate<
        INotification & {
          nguoiGui?: {
            _id?: ObjectId;
            id?: string;
            username?: string;
            email?: string;
            avatar?: string;
          };
        }
      >([
        {
          $match: {
            nguoiNhanId: new ObjectId(nguoiNhanId),
          },
        },
        {
          $lookup: {
            from: 'users',
            localField: 'nguoiGuiId',
            foreignField: '_id',
            as: 'nguoiGui',
          },
        },
        {
          $unwind: {
            path: '$nguoiGui',
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $addFields: {
            id: { $toString: '$_id' },
            nguoiNhanId: { $toString: '$nguoiNhanId' },
            nguoiGuiId: { $toString: '$nguoiGuiId' },
            postId: {
              $cond: [{ $ifNull: ['$postId', false] }, { $toString: '$postId' }, null],
            },
            roomId: {
              $cond: [{ $ifNull: ['$roomId', false] }, { $toString: '$roomId' }, null],
            },
            nguoiGuiTen: {
              $ifNull: ['$nguoiGui.username', '$nguoiGui.email'],
            },
          },
        },
        {
          $sort: {
            createdAt: -1,
          },
        },
        {
          $limit: 50,
        },
      ])
      .toArray();
  }

  async markRead(nguoiNhanId: string, notificationId?: string) {
    const filters: Record<string, any> = {
      nguoiNhanId: new ObjectId(nguoiNhanId),
      daDoc: false,
    };

    if (notificationId) {
      filters._id = new ObjectId(notificationId);
    }

    await this.collection.updateMany(filters, {
      $set: {
        daDoc: true,
        readAt: new Date(),
      },
    });
  }

  async deleteById(nguoiNhanId: string, notificationId: string) {
    await this.collection.deleteOne({
      _id: new ObjectId(notificationId),
      nguoiNhanId: new ObjectId(nguoiNhanId),
    });
  }
}
