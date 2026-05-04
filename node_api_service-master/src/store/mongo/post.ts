import { IPost, IPost1 } from 'interface/post';
import { BaseStore } from './base';
import { ClientSession, Db, ObjectId } from 'mongodb';
import { Posts } from 'model/post';

type PostListFilters = {
  authorId?: string;
  tagId?: string;
  keyword?: string;
  sortBy?: 'createdAt' | 'likesCount' | 'viewCount';
  sortOrder?: 'asc' | 'desc';
};

export class MongoPost extends BaseStore<IPost1> {
  constructor(db: Db) {
    super(db, 'posts');
  }

  async getOne() {
    return this.collection.findOne<IPost1>();
  }

  async createOne(data: Posts, session?: ClientSession) {
    data.preSave();
    const result = await this.collection.insertOne({ ...data }, { session });
    data._id = result.insertedId;
    return data;
  }

  async updateOne(id: string, data: Posts, session?: ClientSession) {
    data.preUpdate();
    await this.baseUpdate({ _id: new ObjectId(id) }, { $set: data }, { session });
    data._id = new ObjectId(id);
    return data;
  }

  async getAll(currentUserId?: string, filters: PostListFilters = {}) {
    const currentUserObjectId = currentUserId && ObjectId.isValid(currentUserId) ? new ObjectId(currentUserId) : null;
    const match: Record<string, any> = {};
    const sortField = filters.sortBy || 'createdAt';
    const sortOrder = filters.sortOrder === 'asc' ? 1 : -1;

    if (filters.authorId && ObjectId.isValid(filters.authorId)) {
      match.authorId = new ObjectId(filters.authorId);
    }

    if (filters.tagId && ObjectId.isValid(filters.tagId)) {
      match.tags = new ObjectId(filters.tagId);
    }

    return this.collection
      .aggregate<
        IPost & {
          author?: {
            _id?: ObjectId;
            id?: string;
            fullName?: string;
            username?: string;
            email?: string;
            avatar?: string;
          };
        }
      >([
        {
          $match: match,
        },
        {
          $lookup: {
            from: 'users',
            localField: 'authorId',
            foreignField: '_id',
            as: 'author',
          },
        },
        {
          $unwind: {
            path: '$author',
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $lookup: {
            from: 'tags',
            localField: 'tags',
            foreignField: '_id',
            as: 'tags',
          },
        },
        {
          $lookup: {
            from: 'author_votes',
            localField: 'author._id',
            foreignField: 'authorId',
            as: 'authorVotes',
          },
        },
        ...(filters.keyword
          ? [
              {
                $match: {
                  $or: [
                    { title: { $regex: filters.keyword, $options: 'i' } },
                    { content: { $regex: filters.keyword, $options: 'i' } },
                    { 'tags.name': { $regex: filters.keyword, $options: 'i' } },
                    { 'tags.slug': { $regex: filters.keyword, $options: 'i' } },
                  ],
                },
              },
            ]
          : []),
        {
          $lookup: {
            from: 'post_likes',
            localField: '_id',
            foreignField: 'postId',
            as: 'likes',
          },
        },
        {
          $addFields: {
            id: { $toString: '$_id' },
            authorId: { $toString: '$authorId' },
            likesCount: { $size: '$likes' },
            isLikedByMe: currentUserObjectId
              ? {
                  $in: [currentUserObjectId, '$likes.userId'],
                }
              : false,
            author: {
              _id: '$author._id',
              id: { $toString: '$author._id' },
              fullName: '$author.fullName',
              username: '$author.username',
              email: '$author.email',
              avatar: '$author.avatar',
              voteCount: { $size: '$authorVotes' },
              isVotedByMe: currentUserObjectId
                ? {
                    $in: [currentUserObjectId, '$authorVotes.voterId'],
                  }
                : false,
            },
          },
        },
        {
          $sort: {
            [sortField]: sortOrder,
          },
        },
      ])
      .toArray();
  }

  async getDetailById(postId: string, currentUserId?: string) {
    const currentUserObjectId = currentUserId && ObjectId.isValid(currentUserId) ? new ObjectId(currentUserId) : null;

    await this.collection.updateOne(
      { _id: new ObjectId(postId) },
      [
        {
          $set: {
            viewCount: {
              $add: [{ $ifNull: ['$viewCount', 0] }, 1],
            },
          },
        },
      ],
    );

    const [post] = await this.collection
      .aggregate<
        IPost1 & {
          author?: {
            _id?: ObjectId;
            id?: string;
            fullName?: string;
            username?: string;
            email?: string;
            avatar?: string;
          };
        }
      >([
        {
          $match: {
            _id: new ObjectId(postId),
          },
        },
        {
          $lookup: {
            from: 'users',
            localField: 'authorId',
            foreignField: '_id',
            as: 'author',
          },
        },
        {
          $unwind: {
            path: '$author',
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $lookup: {
            from: 'tags',
            localField: 'tags',
            foreignField: '_id',
            as: 'tags',
          },
        },
        {
          $lookup: {
            from: 'author_votes',
            localField: 'author._id',
            foreignField: 'authorId',
            as: 'authorVotes',
          },
        },
        {
          $lookup: {
            from: 'post_likes',
            localField: '_id',
            foreignField: 'postId',
            as: 'likes',
          },
        },
        {
          $addFields: {
            id: { $toString: '$_id' },
            authorId: { $toString: '$authorId' },
            likesCount: { $size: '$likes' },
            isLikedByMe: currentUserObjectId
              ? {
                  $in: [currentUserObjectId, '$likes.userId'],
                }
              : false,
            author: {
              _id: '$author._id',
              id: { $toString: '$author._id' },
              fullName: '$author.fullName',
              username: '$author.username',
              email: '$author.email',
              avatar: '$author.avatar',
              voteCount: { $size: '$authorVotes' },
              isVotedByMe: currentUserObjectId
                ? {
                    $in: [currentUserObjectId, '$authorVotes.voterId'],
                  }
                : false,
            },
          },
        },
      ])
      .toArray();

    return post || null;
  }

  async addComment(id: string) {
    await this.collection.updateOne(
      { _id: new ObjectId(id) },
      {
        $inc: { commentsCount: 1 },
      },
    );
  }

  async getTrendingTags(limit = 12) {
    return this.collection
      .aggregate([
        {
          $unwind: '$tags',
        },
        {
          $group: {
            _id: '$tags',
            postsCount: { $sum: 1 },
            likesCount: { $sum: { $ifNull: ['$likesCount', 0] } },
            viewCount: { $sum: { $ifNull: ['$viewCount', 0] } },
          },
        },
        {
          $lookup: {
            from: 'tags',
            localField: '_id',
            foreignField: '_id',
            as: 'tag',
          },
        },
        {
          $unwind: '$tag',
        },
        {
          $addFields: {
            id: { $toString: '$tag._id' },
            _id: { $toString: '$tag._id' },
            name: '$tag.name',
            slug: '$tag.slug',
            score: {
              $add: ['$postsCount', '$likesCount', '$viewCount'],
            },
          },
        },
        {
          $sort: {
            score: -1,
            postsCount: -1,
            name: 1,
          },
        },
        {
          $limit: limit,
        },
      ])
      .toArray();
  }
}
