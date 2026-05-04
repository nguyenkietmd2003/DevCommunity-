import to from 'await-to-js';
import { ObjectId } from 'mongodb';
import * as yup from 'yup';

import { IUser } from 'interface';
import { invalidInformation, validateWithYup } from 'utils';

const where = 'model.user';
export class Users implements IUser {
  _id?: ObjectId;
  username: string;
  email: string;
  password: string;
  createdAt?: Date;

  constructor(data: IUser) {
    this._id = data._id;
    this.username = data.username;
    this.email = data.email;
    this.password = data.password;
    this.createdAt = data.createdAt;
  }

  static async sequelize(data: any) {
    const schema = yup.object().shape({
      username: yup.string().trim().required('vui lòng điền tên'),
      email: yup.string().trim().required('Vui lòng điền email'),
      password: yup.string().trim().required('vui lòng điền mật khẩu'),
    });

    const [error, result] = await to(validateWithYup(schema, data));
    if (error || !result) {
      throw invalidInformation(`${where}.validate `, 'thông tin không hợp lệ', error);
    }
    return new Users(result);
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
