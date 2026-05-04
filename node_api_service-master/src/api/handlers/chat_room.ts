import { Context } from 'api';
import { Chat_RoomApp } from 'app/chat_room';
import { NextFunction, Request, Response } from 'express';
import { Chat_Rooms } from 'model/chat_room';
import { ObjectId } from 'mongodb';

const where = 'Handlers.chat_room';

const getCurrentUserId = (req: Request) => {
  const headerUserId = req.headers['x-user-id'];

  if (typeof headerUserId === 'string') {
    return headerUserId;
  }

  if (Array.isArray(headerUserId)) {
    return headerUserId[0] || '';
  }

  return '';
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

export async function create(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = req.body;

    const data = await Chat_Rooms.sequelize(body);
    const result = await new Chat_RoomApp(ctx).create(data);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function findPrivateRoom(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const currentUserId = getCurrentUserId(req);
    const targetUserId = `${req.query.targetUserId || ''}`;

    if (!ObjectId.isValid(currentUserId) || !ObjectId.isValid(targetUserId)) {
      res.json(null);
      return;
    }

    const currentObjectId = new ObjectId(currentUserId);
    const targetObjectId = new ObjectId(targetUserId);

    const room = await ctx
      .getStore()
      .chat_room()
      .findOne({
        members: { $all: [currentObjectId, targetObjectId], $size: 2 },
      });

    res.json(room);
  } catch (error) {
    next(error);
  }
}

export async function createPrivateRoom(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const currentUserId = getCurrentUserId(req);
    const { targetUserId } = req.body;

    if (!ObjectId.isValid(currentUserId) || !ObjectId.isValid(targetUserId)) {
      throw new Error('Invalid user id');
    }

    const currentObjectId = new ObjectId(currentUserId);
    const targetObjectId = new ObjectId(targetUserId);

    const existedRoom = await ctx
      .getStore()
      .chat_room()
      .findOne({
        members: { $all: [currentObjectId, targetObjectId], $size: 2 },
      });

    if (existedRoom) {
      res.json(existedRoom);
      return;
    }

    const data = await Chat_Rooms.sequelize({
      members: [currentObjectId, targetObjectId],
    });

    const result = await new Chat_RoomApp(ctx).create(data);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getMyRooms(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const currentUserId = getCurrentUserId(req);

    if (!ObjectId.isValid(currentUserId)) {
      res.json([]);
      return;
    }

    const result = await ctx.getStore().chat_room().getInboxByUserId(currentUserId);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function Delete(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { chatroomId } = req.body;

    const result = await new Chat_RoomApp(ctx).delete(chatroomId);
    res.json(result);
  } catch (error) {
    next(error);
  }
}
