import { logger } from 'logger';
import { estypes } from '@elastic/elasticsearch';
import { ElasticBase } from '../base';

const INDEX = 'posts';

export class PostElasticRepository extends ElasticBase {
  async searchPost(
    keyword: string,
    page = 1,
    limit = 10
  ): Promise<{
    total: number;
    items: any[];
  }> {
    const query: estypes.SearchRequest = {
      index: INDEX,
      from: (page - 1) * limit,
      size: limit,
      query: {
        multi_match: {
          query: keyword,
          fields: ['title^2', 'content'],
        },
      },
      sort: [{ createdAt: 'desc' }],
      highlight: {
        fields: {
          content: {},
        },
      },
    };

    try {
      const result = await super.search(INDEX, query);

      const total =
        typeof result.hits.total === 'number'
          ? result.hits.total
          : result.hits.total?.value || 0;

      return {
        total,
        items: result.hits.hits.map((hit: any) => ({
          id: hit._id,
          ...hit._source,
          highlight: hit.highlight,
        })),
      };
    } catch (err) {
      logger.error('Elastic search failed', err);
      throw err;
    }
  }
}