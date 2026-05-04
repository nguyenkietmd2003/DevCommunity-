import { baseApi } from './constant/axios-config';
import { IChatUser } from 'src/interface/chat';

export function getUserDetail(userId: string) {
  return baseApi<IChatUser>({
    method: 'GET',
    url: `/users/${userId}`,
  });
}

export function toggleVote(userId: string) {
  return baseApi<{ isVotedByMe: boolean; voteCount: number }>({
    method: 'POST',
    url: `/users/${userId}/vote`,
  });
}
