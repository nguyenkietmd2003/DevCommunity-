import { Context } from 'api';
import { PostApp } from 'app/post';
import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { Posts } from 'model/post';
import { ObjectId } from 'mongodb';
import { taoVaPhatThongBaoBaiVietMoi } from 'socket/events/notification.event';

const where = 'Handlers.post';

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

  if (token) {
    try {
      const decoded = jwt.verify(token, 'jwt_secret') as { _id?: string };
      const userId = decoded?._id?.toString() || '';

      if (ObjectId.isValid(userId)) {
        return userId;
      }
    } catch (_error) {
      return '';
    }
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
    const currentUserId = getCurrentUserId(req);

    if (!ObjectId.isValid(currentUserId)) {
      throw new Error('Invalid authorId');
    }

    const data = await Posts.sequelize({
      ...body,
      authorId: currentUserId,
    });
    const result = await new PostApp(ctx).create(data);

    await taoVaPhatThongBaoBaiVietMoi(ctx, {
        loai: 'post',
        tieuDe: 'Co bai viet moi',
        noiDung: body.content || 'Mot nguoi vua dang bai viet moi',
        nguoiGuiId: currentUserId,
        postId: result._id?.toString(),
    });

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

    const data = await Posts.sequelize(body);
    const result = await new PostApp(ctx).update(body._id, data);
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
    const { postId } = req.body;
    const result = await new PostApp(ctx).delete(postId);
    res.json(result);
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
    const currentUserId = getCurrentUserId(req);
    const result = await new PostApp(ctx).getALl(currentUserId, {
      authorId: `${req.query.authorId || ''}`,
      tagId: `${req.query.tagId || ''}`,
      keyword: `${req.query.keyword || ''}`,
      sortBy: req.query.sortBy as 'createdAt' | 'likesCount' | 'viewCount',
      sortOrder: req.query.sortOrder as 'asc' | 'desc',
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getTrendingTags(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await new PostApp(ctx).getTrendingTags();
    res.json(result);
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
    const postId = req.params.postId as string;
    const currentUserId = getCurrentUserId(req);

    if (!ObjectId.isValid(postId)) {
      throw new Error('Invalid postId');
    }

    const result = await new PostApp(ctx).getDetail(postId, currentUserId);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function toggleLike(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const postId = req.params.postId as string;
    const currentUserId = getCurrentUserId(req);

    if (!ObjectId.isValid(postId) || !ObjectId.isValid(currentUserId)) {
      throw new Error('Invalid like information');
    }

    const result = await new PostApp(ctx).toggleLike(postId, currentUserId);
    res.json(result);
  } catch (error) {
    next(error);
  }
}
