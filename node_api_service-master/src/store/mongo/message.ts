import { IMessage } from 'interface/message';
import { BaseStore } from './base';
import { ClientSession, Db, ObjectId } from 'mongodb';
import { Messages } from 'model/message';

export class MongoMessage extends BaseStore<IMessage> {
  constructor(db: Db) {
    super(db, 'messages');
  }

  async getOne() {
    return this.collection.findOne<IMessage>();
  }

  async createOne(data: Messages, session?: ClientSession) {
    data.preSave();
    const result = await this.collection.insertOne({ ...data }, { session });
    data._id = result.insertedId;
    return data;
  }

  async updateOne(id: string, data: Messages, session?: ClientSession) {
    data.preUpdate();
    await this.baseUpdate({ _id: new ObjectId(id) }, { $set: data }, { session });
    data._id = new ObjectId(id);
    return data;
  }
}
