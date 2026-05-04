import { Client } from '@elastic/elasticsearch';
import { logger } from 'logger';

class ElasticSearch {
  private client: Client;
  private isReady = false;

  constructor() {
    this.client = new Client({
      node: process.env.ELASTIC_NODE || 'http://localhost:9200',
      maxRetries: 5,
      requestTimeout: 60000,
      sniffOnStart: true,
      sniffInterval: 60000,
    });
  }

  async init() {
    try {
      logger.info('Connecting Elasticsearch...');

      await this.client.ping();

      this.isReady = true;
      logger.info('Elasticsearch connected!');
    } catch (err) {
      logger.error('Elasticsearch connection failed', err);
      throw err;
    }
  }

  getClient() {
    if (!this.isReady) {
      throw new Error('Elasticsearch not initialized');
    }
    return this.client;
  }

  async health() {
    try {
      const res = await this.client.cluster.health();
      return res;
    } catch (err) {
      logger.error('Elastic health check failed', err);
      throw err;
    }
  }

  async close() {
    try {
      logger.info('Closing Elasticsearch...');
      await this.client.close();
      this.isReady = false;
    } catch (err) {
      logger.error('Error closing Elasticsearch', err);
    }
  }
}

export const elasticManager = new ElasticSearch();
