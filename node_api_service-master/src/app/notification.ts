import { StatusCodes } from 'http-status-codes';
import { ObjectId } from 'mongodb';

import { AppError } from 'model';
import { Notifications } from 'model/notification';
import BaseApp from './base';

const where = 'App.notification';

export class NotificationApp extends BaseApp {
  async create(data: Notifications) {
    try {
      data.nguoiNhanId = new ObjectId(data.nguoiNhanId);
      data.nguoiGuiId = new ObjectId(data.nguoiGuiId);
      if (data.postId) data.postId = new ObjectId(data.postId);
      if (data.roomId) data.roomId = new ObjectId(data.roomId);

      const result = await this.getStore().notification().createOne(data);
      return result;
    } catch (error) {
      throw new AppError({
        id: `${where}.create`,
        message: 'Create notification fail',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }

  async getByNguoiNhanId(nguoiNhanId: string) {
    try {
      return await this.getStore().notification().getByNguoiNhanId(nguoiNhanId);
    } catch (error) {
      throw new AppError({
        id: `${where}.getByNguoiNhanId`,
        message: 'Get notifications fail',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }

  async markRead(nguoiNhanId: string, notificationId?: string) {
    try {
      await this.getStore().notification().markRead(nguoiNhanId, notificationId);
    } catch (error) {
      throw new AppError({
        id: `${where}.markRead`,
        message: 'Read notification fail',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }

  async delete(nguoiNhanId: string, notificationId: string) {
    try {
      await this.getStore().notification().deleteById(nguoiNhanId, notificationId);
    } catch (error) {
      throw new AppError({
        id: `${where}.delete`,
        message: 'Delete notification fail',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }
}
