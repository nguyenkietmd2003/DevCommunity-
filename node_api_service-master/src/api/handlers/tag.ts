import { Context } from 'api';
import { Chat_RoomApp } from 'app/chat_room';
import { TagApp } from 'app/tag';
import { NextFunction, Request, Response } from 'express';
import { Tags } from 'model/tag';

const where = 'Handlers.tag';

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

export async function getList(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await new TagApp(ctx).getAll();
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
    const body = req.body;

    const data = await Tags.sequelize(body);
    const result = await new TagApp(ctx).create(data);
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
    const { tag_id } = req.body;

    const result = await new TagApp(ctx).delete(tag_id);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function Tesssttt(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {

    const result = await new TagApp(ctx).tesssst();
    res.json(result);
  } catch (error) {
    next(error);
  }
}
