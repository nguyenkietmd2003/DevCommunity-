export class Post {
  _id: string;
  authorId: string;
  tags: { id: string; name?: string; slug?: string }[];

  content: string;
  images: string[];

  likes: string[];
  commentsCount: number;

  createdAt: string;
  updatedAt: string;

  constructor();
  constructor(data?: Post);
  constructor(data?: Post) {
    this._id = data?._id || null;
    this.authorId = data?.authorId || null;
    this.tags = data?.tags || [];

    this.content = data?.content || '';
    this.images = data?.images || [];

    this.likes = data?.likes || [];
    this.commentsCount = data?.commentsCount || 0;

    this.createdAt = data?.createdAt || null;
    this.updatedAt = data?.updatedAt || null;
  }
}
