import { IPost, IPost1, PostFile } from 'interface/post';
import { ObjectId } from 'mongodb';

export class Posts implements IPost1 {
  _id?: ObjectId;
  authorId: ObjectId;
  title: string;
  content: string;
  images?: string[];
  files?: PostFile[] | undefined;
  tags?: ObjectId[];
  tagNames?: string[];
  likesCount: number;
  viewCount: number;
  commentsCount: number;
  isDeleted: boolean;
  isLikedByMe: boolean;
  createdAt?: Date;
  updatedAt?: Date;

  constructor(data: IPost1) {
    this._id = data._id;
    this.authorId = data.authorId;
    this.title = data.title;
    this.content = data.content;
    this.images = data.images;
    this.files = data.files;
    this.tags = data.tags;
    this.tagNames = data.tagNames;
    this.likesCount = data.likesCount;
    this.viewCount = data.viewCount;
    this.commentsCount = data.commentsCount;
    this.isDeleted = data.isDeleted;
    this.isLikedByMe = data.isLikedByMe;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
  }

  static async sequelize(data: any) {
    return new Posts(data);
  }

  preSave() {
    if (!this._id) delete this._id;
    if (!this.createdAt) this.createdAt = new Date();
    if (this.viewCount === undefined || this.viewCount === null) this.viewCount = 0;
    if (this.likesCount === undefined || this.likesCount === null) this.likesCount = 0;
    if (this.commentsCount === undefined || this.commentsCount === null) this.commentsCount = 0;
  }
  preUpdate() {
    delete this._id;
    delete this.createdAt;
  }
}
