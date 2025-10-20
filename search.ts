import { Router } from 'express';
import { es } from '../search/esClient';
const index = process.env.ELASTICSEARCH_INDEX || 'emails';
export const search = Router();

search.get('/emails/search', async (req, res) => {
  const q = String(req.query.q || '');
  const account = req.query.account ? String(req.query.account) : undefined;
  const folder = req.query.folder ? String(req.query.folder) : undefined;
  const from = Number(req.query.from || 0);
  const size = Number(req.query.size || 20);

  const must: any[] = q ? [{ multi_match: { query: q, fields: ['subject', 'body'] } }] : [{ match_all: {} }];
  const filter: any[] = [];
  if (account) filter.push({ term: { accountId: account } });
  if (folder) filter.push({ term: { folder } });

  const body = { query: { bool: { must, filter } } };
  const r = await es.search({ index, from, size, body });
  // @ts-ignore elastic v8 types
  res.json(r.hits.hits.map((h: any) => ({ id: h._id, ...h._source })));
});