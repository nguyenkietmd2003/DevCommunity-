import { Context } from 'api';
import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { ObjectId } from 'mongodb';
import { getOnlineStats } from 'socket/stores/online.store';
import { taoVaGuiThongBaoChoNhieuNguoiDung } from 'socket/events/notification.event';

const getCurrentUserId = (req: Request) => {
  const headerUserId = req.headers['x-user-id'];

  if (typeof headerUserId === 'string' && ObjectId.isValid(headerUserId)) {
    return headerUserId;
  }

  if (Array.isArray(headerUserId) && ObjectId.isValid(headerUserId[0])) {
    return headerUserId[0] || '';
  }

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

export async function dashboard(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const [users, posts] = await Promise.all([
      ctx.getStore().user().getAllForAdmin(),
      ctx.getStore().post().getAll(),
    ]);
    const onlineStats = getOnlineStats();
    const onlineSet = new Set(onlineStats.currentUserIds);

    res.json({
      summary: {
        usersCount: users.length,
        postsCount: posts.length,
        onlineUsersCount: onlineStats.totalUsers,
        onlineConnectionsCount: onlineStats.totalConnections,
      },
      users: users.map((user) => ({
        ...user,
        id: user._id?.toString(),
        _id: user._id?.toString(),
        isOnline: onlineSet.has(user._id?.toString() || ''),
      })),
      posts,
      online: onlineStats,
    });
  } catch (error) {
    next(error);
  }
}

export async function broadcastNotification(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const currentUserId = getCurrentUserId(req);
    const { tieuDe, noiDung } = req.body || {};

    if (!ObjectId.isValid(currentUserId)) {
      throw new Error('Invalid admin user');
    }

    if (!`${tieuDe || ''}`.trim() || !`${noiDung || ''}`.trim()) {
      throw new Error('Invalid notification content');
    }

    const userIds = await ctx.getStore().user().getAllIds();

    await taoVaGuiThongBaoChoNhieuNguoiDung(ctx, userIds, {
      loai: 'system',
      tieuDe: `${tieuDe}`.trim(),
      noiDung: `${noiDung}`.trim(),
      nguoiGuiId: currentUserId,
      nguoiGuiTen: 'Admin',
    });

    res.json({
      success: true,
      sentCount: userIds.filter((id) => id.toString() !== currentUserId).length,
    });
  } catch (error) {
    next(error);
  }
}
