import { Comments } from 'model/comment';
import BaseApp from './base';
import { AppError } from 'model';
import { StatusCodes } from 'http-status-codes';
import { ObjectId } from 'mongodb';

const where = 'App.comment';

export class CommentApp extends BaseApp {
  async create(data: Comments) {
    try {
      data.postId = new ObjectId(data.postId);
      data.userId = new ObjectId(data.userId);
      const result = await this.getStore().comment().createOne(data);
      return result;
    } catch (error) {
      throw new AppError({
        id: `${where}.create`,
        message: 'Create Comment fail',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }

  async update(id: string, data: Comments) {
    try {
      const result = await this.getStore().comment().updateOne(id, data);
      return result;
    } catch (error) {
      throw new AppError({
        id: `${where}.update`,
        message: 'Update Comment fail',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }

  async delete(id: string) {
    try {
      const result = await this.getStore()
        .comment()
        .baseDelete({ _id: new ObjectId(id) });
      return result;
    } catch (error) {
      throw new AppError({
        id: `${where}.delete`,
        message: 'Delete Comment fail',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }

  async getByidWithUser(id: string) {
    try {
      const result = await this.getStore().comment().getByIdWithUser(id);
      return result;
    } catch (error) {
      throw new AppError({
        id: `${where}.delete`,
        message: 'getByIdWithUser Comment fail',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }
  async getByPostId(postId: string) {
    try {
      const result = await this.getStore().comment().getByPostId(postId);
      return result;
    } catch (error) {
      throw new AppError({
        id: `${where}.delete`,
        message: 'getByPostId Comment fail',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }
}
