import to from 'await-to-js';
import { ObjectId } from 'mongodb';
import * as yup from 'yup';

import { IEvent } from 'interface';
import { invalidInformation, validateWithYup } from 'utils';

const where = 'model.event';

export class Events implements IEvent {
  _id?: ObjectId;
  logo: string[];
  name: string;
  CTATitle: string;
  registerButton: string;
  isOngoing: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;

  constructor(data: IEvent) {
    this._id = data._id;
    this.logo = data.logo;
    this.name = data.name;
    this.CTATitle = data.CTATitle;
    this.registerButton = data.registerButton;
    this.isOngoing = data.isOngoing;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
    this.deletedAt = data.deletedAt;
  }

  static async sequelize(data: any) {
    const schema = yup.object().shape({
      logo: yup
        .array(yup.string().trim().required('Vui lòng thêm ảnh logo'))
        .min(1, 'Vui thông thêm ít nhất 1 logo')
        .max(3, 'Tối đa 3 logo')
        .default([]),
      name: yup.string().trim().required('Vui lòng nhập tên sự kiện'),
      CTATitle: yup.string().trim().required('Vui lòng nhập tiêu đề CTA'),
      registerButton: yup.string().default(''),
      isOngoing: yup.boolean().default(false),
    });

    const [errors, result] = await to(validateWithYup(schema, data));

    if (errors || !result) {
      throw invalidInformation(`${where}.validate`, 'Thông tin không hợp lệ', errors);
    }

    return new Events(result);
  }

  preSave() {
    if (!this._id) delete this._id;
    if (!this.createdAt) this.createdAt = new Date();
    this.updatedAt = this.createdAt;
  }

  preUpdate() {
    delete this._id;
    delete this.createdAt;
    this.updatedAt = new Date();
  }
}
