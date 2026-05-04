import { StatusCodes } from 'http-status-codes';
import to from 'await-to-js';
import { ObjectId } from 'mongodb';

import { IEventFilter, IEvent } from 'interface';
import { AppError, Events } from 'model';
import BaseApp from './base';

const where = 'App.event';

export class EventApp extends BaseApp {
  async getPaginate(filters: IEventFilter) {
    const [error, result] = await to(this.getStore().event().getPaginate(filters));

    if (error) {
      throw new AppError({
        id: `${where}.getPaginate`,
        message: 'Lấy danh sách sự kiện thất bại',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
    return result;
  }

  async getList(filters: IEventFilter) {
    const [error, result] = await to(this.getStore().event().getList(filters));

    if (error) {
      throw new AppError({
        id: `${where}.getList`,
        message: 'Lấy danh sách sự kiện thất bại',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }

    return result;
  }

  async getById(id: string) {
    const [error, data] = await to(this.getStore().event().findById(id));

    if (error) {
      throw new AppError({
        id: `${where}.getById`,
        message: 'Lấy dữ liệu sự kiện không thành công',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }

    if (!data) {
      throw new AppError({
        id: `${where}.getById`,
        message: 'sự kiện không có hoặc chưa tồn tại',
        statusCode: StatusCodes.NOT_FOUND,
      });
    }

    return data;
  }

  async getByOnGoing(isOngoing: boolean) {
    const [error, data] = await to(
      this.getStore().event().findOne<IEvent>({
        isOngoing,
        deletedAt: null,
      }),
    );

    if (error) {
      throw new AppError({
        id: `${where}.getByOnGoing`,
        message: 'Lấy dữ liệu sự kiện không thành công',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }

    if (!data) {
      throw new AppError({
        id: `${where}.getByOnGoing`,
        message: 'sự kiện không có hoặc chưa tồn tại',
        statusCode: StatusCodes.NOT_FOUND,
      });
    }

    return data;
  }

  async create(data: Events) {
    try {
      const result = await this.getStore().event().createOne(data);

      return result;
    } catch (error: any) {
      throw new AppError({
        id: `${where}.create`,
        message: 'Tạo sự kiện thất bại',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }

  async update(eventId: string, data: Events) {
    try {
      await this.getById(eventId);

      const result = await this.getStore().event().updateOne(eventId, data);

      return result;
    } catch (error: any) {
      throw new AppError({
        id: `${where}.update`,
        message: 'Cập nhật sự kiện thất bại',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }

  async delete(eventId: string) {
    try {
      await this.getById(eventId);

      await this.getStore()
        .event()
        .baseUpdate({ _id: new ObjectId(eventId) }, { $set: { deletedAt: new Date() } });
    } catch (error: any) {
      throw new AppError({
        id: `${where}.delete`,
        message: 'Cập nhật sự kiện thất bại',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }

  async updateOngoing(eventId: string, onGoing: boolean) {
    try {
      await this.getStore().event().updateGoing(eventId, onGoing);
    } catch (error: any) {
      throw new AppError({
        id: `${where}.updateOngoing`,
        message: 'Cập nhật sự kiện thất bại',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }
}
