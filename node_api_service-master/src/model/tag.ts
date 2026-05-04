import { ITag } from 'interface/tag';
import { ObjectId } from 'mongodb';

export class Tags implements ITag {
  _id?: ObjectId;
  name: string;
  slug?: string | undefined;
  createdAt?: Date;

  constructor(data: ITag) {
    this._id = data._id;
    this.name = data.name;
    this.slug = data.slug;
  }

  static async sequelize(data: any) {
    return new Tags(data);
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
