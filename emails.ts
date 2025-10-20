import { Router } from 'express';
import { es } from '../search/esClient';
const index = process.env.ELASTICSEARCH_INDEX || 'emails';
export const emails = Router();

emails.get('/', async (req, res) => {
  const from = Number(req.query.from || 0);
  const size = Number(req.query.size || 20);
  const r = await es.search({ index, from, size, body: { query: { match_all: {} }, sort: [{ date: { order: 'desc' } }] } });
  // @ts-ignore elastic v8 types
  res.json(r.hits.hits.map((h: any) => ({ id: h._id, ...h._source })));
});