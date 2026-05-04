import { IRefreshToken } from 'interface/auth';
import { ObjectId } from 'mongodb';
import * as yup from 'yup';

const where = 'Model.auth';
export class Auths implements IRefreshToken {
  _id?: ObjectId;
  userId: ObjectId;
  token: string;
  userAgent?: string;
  ip?: string;
  expiredAt: Date;
  createdAt?: Date;
  constructor(data: IRefreshToken) {
    this._id = data._id;
    this.userId = data.userId;
    this.token = data.token;
    this.userAgent = data.userAgent;
    this.ip = data.ip;
    this.expiredAt = data.expiredAt;
    this.createdAt = data.createdAt;
  }

  static async sequelize(data: any) {
    return new Auths(data);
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
