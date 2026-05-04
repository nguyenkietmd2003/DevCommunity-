import { PostApp } from 'app/post';
import { CommentApp } from './../../app/comment';
import { Context } from 'api';
import { NextFunction, Request, Response } from 'express';
import { Comments } from 'model/comment';
import { ObjectId } from 'mongodb';
import { taoVaGuiThongBaoChoNguoiDung } from 'socket/events/notification.event';

const where = 'Handlers.comment';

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

export async function Comment(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = req.body;
    const currentUserId = getCurrentUserId(req);

    if (!ObjectId.isValid(currentUserId)) {
      throw new Error('Invalid userId');
    }

    const data = await Comments.sequelize({
      ...body,
      userId: currentUserId,
    });
    const comment = await new CommentApp(ctx).create(data);
    await new PostApp(ctx).addComment(data.postId.toString());
    const result = await new CommentApp(ctx).getByidWithUser(comment._id?.toString() || '');
    const post = await ctx.getStore().post().findById(data.postId.toString());
    const chuBaiVietId = post?.authorId?.toString() || '';

    if (chuBaiVietId && chuBaiVietId !== currentUserId) {
      await taoVaGuiThongBaoChoNguoiDung(ctx, chuBaiVietId, {
          loai: 'comment',
          tieuDe: 'Co binh luan moi',
          noiDung: data.content,
          nguoiGuiId: currentUserId,
          nguoiGuiTen: result?.user?.fullName || result?.user?.username || result?.user?.email,
          postId: data.postId.toString(),
      });
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getComments(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const postId = `${req.query.postId || ''}`;

    if (!ObjectId.isValid(postId)) {
      res.json([]);
      return;
    }

    const result = await new CommentApp(ctx).getByPostId(postId);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function Update(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = req.body;

    const data = await Comments.sequelize(body);
    const result = await new CommentApp(ctx).update(body._id, data);
    res.json(result);
  } catch (error) {
    next(error);
  }
}
