import { IDataComment, ICreateCommentPayload } from 'src/interface/comment';
import { baseApi } from './constant';

export const COMMENT_API = {
  urlGetComments: '/comments',
  urlCreateComment: '/comments/create',
};

export function getComments(postId: string) {
  return baseApi<IDataComment[]>({
    method: 'GET',
    url: COMMENT_API.urlGetComments,
    params: { postId },
  });
}

export function createComment(data: ICreateCommentPayload) {
  return baseApi<IDataComment>({
    method: 'POST',
    url: COMMENT_API.urlCreateComment,
    data,
  });
}
