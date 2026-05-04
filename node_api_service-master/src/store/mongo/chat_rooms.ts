import { Ichat_room } from 'interface/chat_room';
import { BaseStore } from './base';
import { ClientSession, Db, ObjectId } from 'mongodb';
import { Chat_Rooms } from 'model/chat_room';

export class MongoChat_Room extends BaseStore<Ichat_room> {
  constructor(db: Db) {
    super(db, 'chat_rooms');
  }

  async getOne() {
    return this.collection.findOne<Ichat_room>();
  }

  async createOne(data: Chat_Rooms, session?: ClientSession) {
    data.preSave();
    const result = await this.collection.insertOne({ ...data }, { session });
    data._id = result.insertedId;
    return data;
  }

  async updateOne(id: string, data: Chat_Rooms, session?: ClientSession) {
    data.preUpdate();
    await this.baseUpdate({ _id: new ObjectId(id) }, { $set: data }, { session });
    data._id = new ObjectId(id);
    return data;
  }


  // list phong chat cua userA join voi info user userB
  async getInboxByUserId(userId: string) {
    const currentUserId = new ObjectId(userId);

    return this.collection
      .aggregate<
        Ichat_room & {
          roomId: string;
          peerId: string;
          peerName: string;
          peerAvatar?: string;
          lastMessage: string;
          lastMessageAt?: Date;
        }
      >([
        {
          $match: {
            members: currentUserId,
          },
        },
        {
          $addFields: {
            peerIds: {
              $filter: {
                input: '$members',
                as: 'memberId',
                cond: { $ne: ['$$memberId', currentUserId] },
              },
            },
          },
        },
        {
          $lookup: {
            from: 'users',
            localField: 'peerIds',
            foreignField: '_id',
            as: 'peers',
          },
        },
        {
          $addFields: {
            peer: { $arrayElemAt: ['$peers', 0] },
            fallbackPeerId: {
              $cond: [
                { $gt: [{ $size: '$peerIds' }, 0] },
                { $toString: { $arrayElemAt: ['$peerIds', 0] } },
                '',
              ],
            },
            roomId: { $toString: '$_id' },
            peerId: {
              $cond: [
                { $ifNull: ['$peer._id', false] },
                { $toString: '$peer._id' },
                '$fallbackPeerId',
              ],
            },
            peerName: {
              $ifNull: ['$peer.fullName', { $ifNull: ['$peer.username', { $ifNull: ['$peer.email', '$fallbackPeerId'] }] }],
            },
            peerAvatar: '$peer.avatar',
            lastMessage: { $ifNull: ['$lastMessage.content', ''] },
            lastMessageAt: '$lastMessage.createAt',
          },
        },
        {
          $project: {
            _id: 1,
            members: 1,
            lastMessage: 1,
            createdAt: 1,
            roomId: 1,
            peerId: 1,
            peerName: 1,
            peerAvatar: 1,
            lastMessageAt: 1,
          },
        },
        {
          $sort: {
            lastMessageAt: -1,
            createdAt: -1,
          },
        },
      ])
      .toArray();
  }
}
