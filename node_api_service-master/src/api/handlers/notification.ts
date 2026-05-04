import { Context } from 'api';
import { NotificationApp } from 'app/notification';
import { NextFunction, Request, Response } from 'express';
import { ObjectId } from 'mongodb';

const getCurrentUserId = (req: Request) => {
  const headerUserId = req.headers['x-user-id'];

  if (typeof headerUserId === 'string') return headerUserId;
  if (Array.isArray(headerUserId)) return headerUserId[0] || '';
  return '';
};

export async function getList(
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

    const result = await new NotificationApp(ctx).getByNguoiNhanId(currentUserId);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function markRead(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const currentUserId = getCurrentUserId(req);
    const notificationId = req.body?.notificationId || '';

    if (!ObjectId.isValid(currentUserId)) {
      throw new Error('Invalid userId');
    }

    await new NotificationApp(ctx).markRead(currentUserId, notificationId || undefined);
    res.json({ success: true });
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
    const currentUserId = getCurrentUserId(req);
    const notificationId = req.body?.notificationId || '';

    if (!ObjectId.isValid(currentUserId) || !ObjectId.isValid(notificationId)) {
      throw new Error('Invalid notificationId');
    }

    await new NotificationApp(ctx).delete(currentUserId, notificationId);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}
