import Redis, { Redis as RedisClient } from 'ioredis';
import { logger } from 'logger';

const REDIS_CONNECT_TIMEOUT = 10000;

class RedisService {
  private static instance: RedisClient;
  private static isInitialized = false;

  private constructor() {}

  static init(): RedisClient {
    if (this.isInitialized) return this.instance;

    this.instance = new Redis({
      host: process.env.REDIS_HOST || '127.0.0.1',
      port: Number(process.env.REDIS_PORT) || 6379,
      maxRetriesPerRequest: 3,
      retryStrategy(times) {
        return Math.min(times * 50, 2000);
      },
    });

    this.handleEvents(this.instance);

    this.isInitialized = true;
    return this.instance;
  }

  static get(): RedisClient {
    if (!this.instance) {
      throw new Error('Redis chưa được khởi tạo');
    }
    return this.instance;
  }

  static async close(): Promise<void> {
    if (this.instance) {
      await this.instance.quit();
      this.isInitialized = false;
    }
  }

  private static handleEvents(client: RedisClient) {
    client.on('connect', () => logger.info('✅ Redis connected'));
    client.on('end', () => logger.info('❌ Redis disconnected'));
    client.on('reconnecting', () => logger.info('🔄 Redis reconnecting'));
    client.on('error', (err) => logger.error('🚨 Redis error:', err));
  }

  private static handleTimeout() {
    setTimeout(() => {
      if (!this.instance || this.instance.status !== 'ready') {
        logger.error('⛔ Redis connection timeout');
      }
    }, REDIS_CONNECT_TIMEOUT);
  }
}

export default RedisService;
