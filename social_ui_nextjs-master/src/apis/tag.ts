import { IPostTag } from 'src/interface/post';
import { baseApi } from './constant';

export function getTags() {
  return baseApi<IPostTag[]>({
    method: 'GET',
    url: '/tags',
  });
}

export function createTag(data: { name: string }) {
  return baseApi<IPostTag>({
    method: 'POST',
    url: '/tags/create',
    data,
  });
}
