import { result } from 'lodash';
import { IRefreshToken } from 'interface/auth';
import { BaseStore } from './base';
import { ClientSession, Db, ObjectId } from 'mongodb';
import { Auths } from 'model/auth';

export class MongoAuth extends BaseStore<IRefreshToken> {
  constructor(db: Db) {
    super(db, 'refresh_tokens');
  }

  async getOne() {
    return this.collection.findOne<IRefreshToken>();
  }

  async createOne(data: Auths, session?: ClientSession) {
    data.preSave();
    const result = await this.collection.insertOne({ ...data }, { session });
    data._id = result.insertedId;
    return data;
  }

  async updateOne(id: string, data: Auths, session?: ClientSession) {
    data.preUpdate();
    await this.baseUpdate({ _id: new ObjectId(id) }, { $set: data }, { session });
    data._id = new ObjectId(id);
    return data;
  }
}
