import { Context } from 'api';
import { MessageApp } from 'app/message';
import { NextFunction, Request, Response } from 'express';
import { Messages } from 'model/message';
import { ObjectId } from 'mongodb';

const where = 'Handlers.message';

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

export async function SendMessage(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = req.body;

    const data = await Messages.sequelize(body);
    const result = await new MessageApp(ctx).create(data);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getMessages(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const chatRoomId = `${req.query.chatRoomId || ''}`;

    if (!ObjectId.isValid(chatRoomId)) {
      res.json([]);
      return;
    }

    const result = await ctx
      .getStore()
      .message()
      .find(
        { roomId: new ObjectId(chatRoomId) },
        {},
        {
          sort: { createdAt: 1 },
        },
      );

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
    const { messageId } = req.body;

    const result = await new MessageApp(ctx).delete(messageId);
    res.json(result);
  } catch (error) {
    next(error);
  }
}
