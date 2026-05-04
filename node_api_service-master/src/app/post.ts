import { Posts } from 'model/post';
import BaseApp from './base';
import { StatusCodes } from 'http-status-codes';
import { AppError } from 'model';
import { PostLikes } from 'model/post_like';
import { ObjectId } from 'mongodb';

const where = 'App.post';

type CreatePostData = Posts & {
  tagNames?: string[];
};

type PostListFilters = {
  authorId?: string;
  tagId?: string;
  keyword?: string;
  sortBy?: 'createdAt' | 'likesCount' | 'viewCount';
  sortOrder?: 'asc' | 'desc';
};

export class PostApp extends BaseApp {
  async create(data: CreatePostData) {
    try {
      if (data.tags?.length) {
        data.tags = data.tags.map((item) => new ObjectId(item));
      }
      if (data.tagNames?.length) {
        const tags = await Promise.all(
          data.tagNames.map((name) => this.getStore().tag().findOrCreateByName(name)),
        );

        data.tags = tags.map((tag) => tag?._id).filter((id): id is ObjectId => !!id);
      }
      delete data.tagNames;
      data.authorId = new ObjectId(data.authorId);
      const result = await this.getStore().post().createOne(data);
      return result;
    } catch (error) {
      throw new AppError({
        id: `${where}.create`,
        message: 'Create Post fail',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }

  async update(postId: string, data: Posts) {
    try {
      const result = await this.getStore().post().updateOne(postId, data);
      return result;
    } catch (error) {
      throw new AppError({
        id: `${where}.update`,
        message: 'Update Post fail',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }

  async delete(postId: string) {
    try {
      const result = await this.getStore()
        .post()
        .baseDelete({ _id: new ObjectId(postId) });
      return result;
    } catch (error) {
      throw new AppError({
        id: `${where}.create`,
        message: 'Delete Post fail',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }

  async addComment(postid: string) {
    try {
      const result = await this.getStore().post().addComment(postid);
      return result;
    } catch (error) {
      throw new AppError({
        id: `${where}.create`,
        message: 'AddComment Post fail',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }

  // async getALl() {
  //   try {
  //     const cached = await new PostCache().getList<any>();
  //     if (cached) {
  //       console.log('cache duoc call');
  //       return cached;
  //     }
  //     console.log('cache khong duoc call');

  //     const result = await this.getStore().post().getAll();
  //     await new PostCache().setList(result);
  //     return result;
  //   } catch (error) {
  //     throw new AppError({
  //       id: `${where}.create`,
  //       message: 'getALL Post fail',
  //       statusCode: StatusCodes.BAD_REQUEST,
  //       detail: error,
  //     });
  //   }
  // }

  async getALl(currentUserId?: string, filters: PostListFilters = {}) {
    try {
      const result = await this.getStore().post().getAll(currentUserId, filters);
      return result;
    } catch (error) {
      throw new AppError({
        id: `${where}.create`,
        message: 'getALL Post fail',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }

  async getDetail(postId: string, currentUserId?: string) {
    try {
      const result = await this.getStore().post().getDetailById(postId, currentUserId);
      return result;
    } catch (error) {
      throw new AppError({
        id: `${where}.getDetail`,
        message: 'getDetail Post fail',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }

  async getTrendingTags() {
    try {
      return await this.getStore().post().getTrendingTags(12);
    } catch (error) {
      throw new AppError({
        id: `${where}.getTrendingTags`,
        message: 'getTrendingTags fail',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }

  async toggleLike(postId: string, userId: string) {
    try {
      const liked = await this.getStore().post_like().findByPostAndUser(postId, userId);

      if (liked) {
        await this.getStore().post_like().deleteByPostAndUser(postId, userId);
        await this.getStore()
          .post()
          .baseUpdate(
            { _id: new ObjectId(postId), likesCount: { $gt: 0 } as any },
            { $inc: { likesCount: -1 } as any },
          );

        return {
          isLikedByMe: false,
          likesCount: await this.getStore().post_like().countByPost(postId),
        };
      }

      await this.getStore()
        .post_like()
        .createOne(
          new PostLikes({
            postId: new ObjectId(postId),
            userId: new ObjectId(userId),
          }),
        );
      await this.getStore()
        .post()
        .baseUpdate({ _id: new ObjectId(postId) }, { $inc: { likesCount: 1 } as any });

      return {
        isLikedByMe: true,
        likesCount: await this.getStore().post_like().countByPost(postId),
      };
    } catch (error) {
      throw new AppError({
        id: `${where}.toggleLike`,
        message: 'Toggle like Post fail',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }
}
