

import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import { Context } from 'api';
import { EventApp } from 'app';
import { IEventFilter } from 'interface';
import { AppError, Events } from 'model';
import { isValidId, tryParseJson, validatePagination } from 'utils';

const where = 'Handlers.event';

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
    const data = await Events.sequelize(req.body);

    const result = await new EventApp(ctx).create(data);

    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getPagination(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { limit = 10, page = 1, order, sort } = req.query;
    const filterObject = tryParseJson(req.query.filters);

    const filters: IEventFilter = {
      ...filterObject,
      limit: Number(limit),
      page: Number(page),
      order,
      sort,
    };

    await validatePagination(filters.page, filters.limit);

    const result = await new EventApp(ctx).getPaginate(filters);

    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getAll(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { order, sort } = req.query;
    const filterObject = tryParseJson(req.query.filters);

    const filters: IEventFilter = { ...filterObject, order, sort };

    const result = await new EventApp(ctx).getList(filters);

    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getDetail(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const eventId = req.params.eventId as string;

    if (!isValidId(eventId)) {
      throw new AppError({
        id: `${where}.getDetail`,
        message: 'id không hợp lệ',
        statusCode: StatusCodes.BAD_REQUEST,
      });
    }

    const result = await new EventApp(ctx).getById(eventId);

    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function updateEvent(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const eventId = req.params.eventId as string;

    if (!isValidId(eventId)) {
      throw new AppError({
        id: `${where}.updateEvent`,
        message: 'id không hợp lệ',
        statusCode: StatusCodes.BAD_REQUEST,
      });
    }

    const data = await Events.sequelize(req.body);

    const result = await new EventApp(ctx).update(eventId, data);

    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function deleteEvent(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const eventId = req.params.eventId as string;

    if (!isValidId(eventId)) {
      throw new AppError({
        id: `${where}.deleteEvent`,
        message: 'id không hợp lệ',
        statusCode: StatusCodes.BAD_REQUEST,
      });
    }

    const result = await new EventApp(ctx).delete(eventId);

    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function updateOngoing(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const eventId = req.params.eventId as string;

    const onGoing = req.body.onGoing as boolean;
    if (!isValidId(eventId)) {
      throw new AppError({
        id: `${where}.updateOngoing`,
        message: 'id không hợp lệ',
        statusCode: StatusCodes.BAD_REQUEST,
      });
    }

    await new EventApp(ctx).updateOngoing(eventId, onGoing);

    res.json('ok');
  } catch (error) {
    next(error);
  }
}
