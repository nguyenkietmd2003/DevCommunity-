import { Context } from 'api';
import { UserApp } from 'app';
import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { CreateUserDTO, UpdateUserDTO } from 'interface/DTOS/user.dto';
import { AppError, Users } from 'model';
import { isValidId } from 'utils';
import jwt from 'jsonwebtoken';
import { ObjectId } from 'mongodb';

const where = 'Handlers.user';

const getCurrentUserId = (req: Request) => {
  const headerUserId = req.headers['x-user-id'];

  if (typeof headerUserId === 'string' && ObjectId.isValid(headerUserId)) return headerUserId;
  if (Array.isArray(headerUserId) && ObjectId.isValid(headerUserId[0])) return headerUserId[0] || '';

  const authorization = req.headers.authorization;
  const token = typeof authorization === 'string' ? authorization.split(' ')[1] : '';
  if (!token) return '';

  try {
    const decoded = jwt.verify(token, 'jwt_secret') as { _id?: string };
    const userId = decoded?._id?.toString() || '';
    return ObjectId.isValid(userId) ? userId : '';
  } catch (_error) {
    return '';
  }
};
export async function test(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = { a: 1, b: 2 };

    res.json(data);
  } catch (error) {
    next(error);
  }
}

export async function getDetail(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.params.userId as string;
    if (!isValidId(userId)) {
      throw new AppError({
        id: `${where}.getDetail`,
        message: 'Id is not available',
        statusCode: StatusCodes.BAD_REQUEST,
      });
    }

    //
    const result = await new UserApp(ctx).getProfile(userId, getCurrentUserId(req));
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function toggleVote(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authorId = req.params.userId as string;
    const voterId = getCurrentUserId(req);

    if (!isValidId(authorId) || !isValidId(voterId)) {
      throw new AppError({
        id: `${where}.toggleVote`,
        message: 'Id is not available',
        statusCode: StatusCodes.BAD_REQUEST,
      });
    }

    const result = await new UserApp(ctx).toggleVote(authorId, voterId);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function create(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = req.body as CreateUserDTO;
    const data = await Users.sequelize(body);
    const result = await new UserApp(ctx).create(data);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function updateUser(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.params.userId as string;
    const body = req.body as UpdateUserDTO;
    if (!isValidId(userId)) {
      throw new AppError({
        id: `${where}.updateUser`,
        message: 'Id is not available',
        statusCode: StatusCodes.BAD_REQUEST,
      });
    }
    const data = await Users.sequelize(body);
    const result = await new UserApp(ctx).update(userId, data);
    res.json(result);
  } catch (error: any) {
    next(error);
  }
}
