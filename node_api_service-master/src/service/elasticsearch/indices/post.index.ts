import { logger } from 'logger';
import { elasticManager } from '../elastic.client';

const INDEX = 'posts';

export const initPostIndex = async () => {
  const client = elasticManager.getClient();

  try {
    const exists = await client.indices.exists({ index: INDEX });

    if (!exists) {
      logger.info(`Creating index: ${INDEX}`);

      await client.indices.create({
        index: INDEX,
        settings: {
          number_of_shards: 1,
          number_of_replicas: 1,
        },
        mappings: {
          properties: {
            title: { type: 'text' },
            content: { type: 'text' },
            tags: { type: 'keyword' },
            userId: { type: 'keyword' },
            createdAt: { type: 'date' },
          },
        },
      });

      logger.info(`Index ${INDEX} created`);
    } else {
      logger.info(`Index ${INDEX} already exists`);
    }
  } catch (err) {
    logger.error('Init index failed', err);
    throw err;
  }
};
