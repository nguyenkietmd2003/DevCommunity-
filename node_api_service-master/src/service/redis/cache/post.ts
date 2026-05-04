import { BaseCache } from './base';
import { cacheKey } from './key';

export class PostCache extends BaseCache {
  async getList<T>() {
    return this.get<T[]>(cacheKey.post.listAll());
  }

  async setList<T>(data: T[]) {
    return this.set(cacheKey.post.listAll(), data, 30);
  }

  async invalidateList() {
    return this.delete(cacheKey.post.listAll());
  }
}
