import { IUserFilter } from 'interface';
import BaseApp from './base';
import { AppError, AuthorVotes, Users } from 'model';
import { StatusCodes } from 'http-status-codes';
import to from 'await-to-js';
import { UserResponseDTO } from 'interface/DTOS/user.dto';
import { ObjectId } from 'mongodb';

const where = 'App.user';
export class UserApp extends BaseApp {
  async getPaginate(filters: IUserFilter) {
    const [error, result] = await to(this.getStore().user().getPaginate(filters));
    if (error) {
      throw new AppError({
        id: `${where}.getPaginate`,
        message: 'Lấy danh sách User thất bại',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
    return result;
  }
  async getByEmail(email: string) {
    const [error, data] = await to(this.getStore().user().findOne({ email }));
    if (error) {
      throw new AppError({
        id: `${where}.getByEmail`,
        message: 'Get data user is not success',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
    if (!data) {
      throw new AppError({
        id: `${where}.getByEmail`,
        message: 'User is not available',
        statusCode: StatusCodes.NOT_FOUND,
      });
    }
    return data;
  }

  async getById(id: string): Promise<UserResponseDTO> {
    const [error, data] = await to(this.getStore().user().findById(id));
    if (error) {
      throw new AppError({
        id: `${where}.getById`,
        message: 'Get data user is not success',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
    if (!data) {
      throw new AppError({
        id: `${where}.getById`,
        message: `User is a not a vailable`,
        statusCode: StatusCodes.NOT_FOUND,
      });
    }
    return {
      id: data?._id?.toString()!,
      email: data.email,
      username: data.username,
      createdAt: new Date(),
    };
  }

  async getProfile(id: string, currentUserId?: string) {
    const user = await this.getById(id);
    const voteCount = await this.getStore().author_vote().countByAuthor(id);
    const isVotedByMe =
      !!currentUserId &&
      ObjectId.isValid(currentUserId) &&
      !!(await this.getStore().author_vote().findByAuthorAndVoter(id, currentUserId));

    return {
      ...user,
      _id: user.id,
      voteCount,
      isVotedByMe,
    };
  }

  async toggleVote(authorId: string, voterId: string) {
    try {
      if (authorId === voterId) {
        return {
          isVotedByMe: false,
          voteCount: await this.getStore().author_vote().countByAuthor(authorId),
        };
      }

      const voted = await this.getStore().author_vote().findByAuthorAndVoter(authorId, voterId);

      if (voted) {
        await this.getStore().author_vote().deleteByAuthorAndVoter(authorId, voterId);

        return {
          isVotedByMe: false,
          voteCount: await this.getStore().author_vote().countByAuthor(authorId),
        };
      }

      await this.getStore().author_vote().createOne(
        new AuthorVotes({
          authorId: new ObjectId(authorId),
          voterId: new ObjectId(voterId),
        }),
      );

      return {
        isVotedByMe: true,
        voteCount: await this.getStore().author_vote().countByAuthor(authorId),
      };
    } catch (error: any) {
      throw new AppError({
        id: `${where}.toggleVote`,
        message: 'Vote User fail',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }
  async create(data: Users): Promise<UserResponseDTO> {
    try {
      const result = await this.getStore().user().createOne(data);
      return {
        id: result?._id?.toString()!,
        email: result.email,
        username: result.username,
        createdAt: new Date(),
      };
    } catch (error: any) {
      throw new AppError({
        id: `${where}.create`,
        message: 'Create User fail',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }

  async update(userid: string, data: Users): Promise<UserResponseDTO> {
    try {
      await this.getById(userid);

      const result = await this.getStore().user().updateOne(userid, data);
      return {
        id: result?._id?.toString()!,
        email: result.email,
        username: result.username,
        createdAt: new Date(),
      };
    } catch (error: any) {
      throw new AppError({
        id: `${where}.update`,
        message: 'Update user is fail',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }
}
