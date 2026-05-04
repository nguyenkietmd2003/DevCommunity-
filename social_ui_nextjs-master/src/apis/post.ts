import { IDataPost } from 'src/interface/post';
import { baseApi } from './constant';

const postDetailRequests = new Map<string, { time: number; promise: Promise<IDataPost> }>();

export const POST_API = {
  urlCreatePost: '/posts/create',
  urlUpdatePost: '/posts/update',
  urlDeletePost: '/posts/delete',
  urlGetListPost: '/posts',
  urlGetDetailPost: '/posts',
  urlToggleLike: '/posts',
};

export function createPost(data: IDataPost) {
  return baseApi({
    method: 'POST',
    url: POST_API.urlCreatePost,
    data,
  });
}

export function updatePost(data: IDataPost) {
  return baseApi({
    method: 'POST',
    url: POST_API.urlUpdatePost,
    data,
  });
}

export function deletePost(postId: string) {
  return baseApi<{ success?: boolean }>({
    method: 'POST',
    url: POST_API.urlDeletePost,
    data: { postId },
  });
}

export function getlist(params?: {
  authorId?: string;
  tagId?: string;
  keyword?: string;
  sortBy?: 'createdAt' | 'likesCount' | 'viewCount';
  sortOrder?: 'asc' | 'desc';
}) {
  return baseApi<IDataPost[]>({
    method: 'GET',
    url: POST_API.urlGetListPost,
    params,
  });
}

export function getTrendingTags() {
  return baseApi<Array<{ _id: string; id: string; name: string; slug?: string; postsCount: number }>>({
    method: 'GET',
    url: `${POST_API.urlGetListPost}/trending-tags`,
  });
}

export function getDetail(postId: string) {
  const now = Date.now();
  const cached = postDetailRequests.get(postId);

  if (cached && now - cached.time < 1500) {
    return cached.promise;
  }

  const promise = baseApi<IDataPost>({
    method: 'GET',
    url: `${POST_API.urlGetDetailPost}/${postId}`,
  });

  postDetailRequests.set(postId, { time: now, promise });
  promise.finally(() => {
    setTimeout(() => postDetailRequests.delete(postId), 1500);
  });

  return promise;
}

export function toggleLike(postId: string) {
  return baseApi<{ isLikedByMe: boolean; likesCount: number }>({
    method: 'POST',
    url: `${POST_API.urlToggleLike}/${postId}/like`,
  });
}
