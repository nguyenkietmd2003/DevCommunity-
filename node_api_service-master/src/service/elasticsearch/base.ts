import { elasticManager } from './elastic.client';

export class ElasticBase {
  protected get client() {
    return elasticManager.getClient();
  }

  async index(index: string, id: string, body: any) {
    try {
      return await this.client.index({
        index,
        id,
        document: body,
        refresh: 'wait_for',
      });
    } catch (err) {
      // 🔥 handle error tại đây (production cần)
      throw new Error('Elastic index failed');
    }
  }

  async search(index: string, query: any) {
    try {
      return await this.client.search({
        index,
        ...query,
      });
    } catch (err) {
      throw new Error('Elastic search failed');
    }
  }

  async delete(index: string, id: string) {
    try {
      return await this.client.delete({
        index,
        id,
      });
    } catch (err) {
      throw new Error('Elastic delete failed');
    }
  }
}
