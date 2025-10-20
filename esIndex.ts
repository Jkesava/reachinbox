// src/search/esIndex.ts
import { es } from './esClient';

const index = process.env.ELASTICSEARCH_INDEX || 'emails';

(async () => {
  try {
    // In v8 client, exists returns a boolean
    const exists = await es.indices.exists({ index });
    if (exists) {
      console.log('Elasticsearch index exists:', index);
      return;
    }

    await es.indices.create({
      index,
      mappings: {
        properties: {
          subject:   { type: 'text' },
          body:      { type: 'text' },
          accountId: { type: 'keyword' },
          folder:    { type: 'keyword' },
          date:      { type: 'date' },
          aiCategory:{ type: 'keyword' },
          indexedAt: { type: 'date' }
        }
      }
    });

    console.log('Created index', index);
  } catch (err) {
    console.error('Failed to ensure Elasticsearch index:', err);
    process.exit(1);
  }
})();