import { PostFile } from 'interface/post';
import { ObjectId } from 'mongodb';

//<-DTO request
export interface CreatePostDTO {
  title: string;
  content: string;
  images?: string[];
  files?: PostFile[];
  tags?: string[];
  authorId: string;
}

export interface UpdatePostDTO {
  title?: string;
  content?: string;
  images?: string[];
  files?: PostFile[];
  tags?: string[];
}

//<-DTO response

export interface PostResponseDTO {
  id: string;
  title: string;
  authorId: string;
  content: string;
  images: string[];
  files: PostFile[];
  tags: {
    id: string;
  }[];
  viewCount: number;
  likesCount: number;
  commentsCount: number;
  isLikedByMe?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
