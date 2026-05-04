import { logger } from 'logger';
import RedisService from 'redis';

export abstract class BaseCache {
  protected client = RedisService.get();
  private PREFIX = 'myapp';

  protected buildKey(key: string): string {
    return `${this.PREFIX}:${key}`;
  }

  protected async get<T>(key: string): Promise<T | null> {
    try {
      const data = await this.client.get(this.buildKey(key));

      if (!data) return null;

      try {
        return JSON.parse(data) as T;
      } catch {
        return null;
      }
    } catch (err) {
      logger.error('Redis GET error:', err);
      return null;
    }
  }

  protected async set<T>(key: string, value: T, ttl = 60): Promise<void> {
    try {
      await this.client.set(this.buildKey(key), JSON.stringify(value), 'EX', ttl);
    } catch (err) {
      logger.error('Redis SET error:', err);
    }
  }

  protected async delete(key: string): Promise<void> {
    try {
      await this.client.del(this.buildKey(key));
    } catch (err) {
      logger.error('Redis DEL error:', err);
    }
  }
}
