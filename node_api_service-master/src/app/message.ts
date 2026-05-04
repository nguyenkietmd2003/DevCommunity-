import { Messages } from 'model/message';
import BaseApp from './base';
import { AppError } from 'model';
import { StatusCodes } from 'http-status-codes';
import { ObjectId } from 'mongodb';

const where = 'App.message';

export class MessageApp extends BaseApp {
  async create(data: Messages) {
    try {
      data.roomId = new ObjectId(data.roomId);
      data.senderId = new ObjectId(data.senderId);
      console.log(data);
      const result = await this.getStore().message().createOne(data);
      return result;
    } catch (error) {
      throw new AppError({
        id: `${where}.create`,
        message: 'Create Message fail',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }

  async delete(messageId: string) {
    try {
      const result = await this.getStore()
        .message()
        .baseDelete({ _id: new ObjectId(messageId) });
      return result;
    } catch (error) {
      throw new AppError({
        id: `${where}.create`,
        message: 'delete Message fail',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }
}
