import BaseApp from './base';
import { AppError } from 'model';
import { StatusCodes } from 'http-status-codes';
import { ObjectId } from 'mongodb';
import { Tags } from 'model/tag';

const where = 'App.Tag';

export class TagApp extends BaseApp {
  async getAll() {
    try {
      return await this.getStore().tag().getAll();
    } catch (error) {
      throw new AppError({
        id: `${where}.getAll`,
        message: 'Get tag fail',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }

  async create(data: Tags) {
    try {
      const result = await this.getStore().tag().findOrCreateByName(data.name);
      return result;
    } catch (error) {
      throw new AppError({
        id: `${where}.create`,
        message: 'Create tag fail',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }

  async delete(tag_id: string) {
    try {
      const result = await this.getStore()
        .tag()
        .baseDelete({ _id: new ObjectId(tag_id) });
      return result;
    } catch (error) {
      throw new AppError({
        id: `${where}.create`,
        message: 'Delete tag fail',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }
  async tesssst() {
    try {
      const result = await this.getStore().tag().test();
      return result;
    } catch (error) {
      console.log(error);
    }
  }
}
