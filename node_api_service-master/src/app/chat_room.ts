import { Chat_Rooms } from 'model/chat_room';
import BaseApp from './base';
import { AppError } from 'model';
import { StatusCodes } from 'http-status-codes';
import { ObjectId } from 'mongodb';

const where = 'App.chat_room';

export class Chat_RoomApp extends BaseApp {
  async create(data: Chat_Rooms) {
    try {
      data.members = data.members.map((id: string | ObjectId) => {
        if (id instanceof ObjectId) return id;

        if (!ObjectId.isValid(id)) {
          throw new Error('Invalid ObjectId');
        }

        return new ObjectId(id);
      });
      const result = await this.getStore().chat_room().createOne(data);
      return result;
    } catch (error) {
      throw new AppError({
        id: `${where}.create`,
        message: 'Create Chat_Room fail',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }

  async delete(chat_roomId: string) {
    try {
      const result = await this.getStore()
        .chat_room()
        .baseDelete({ _id: new ObjectId(chat_roomId) });
      return result;
    } catch (error) {
      throw new AppError({
        id: `${where}.create`,
        message: 'Delete chat_room fail',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }
}
