import 'dotenv/config';
import { es } from '../src/search/esClient';
const index = process.env.ELASTICSEARCH_INDEX || 'emails';

const docs = [
  { id: '1', accountId: 'demo@acct', folder: 'INBOX', subject: 'Interested in a demo', body: 'Can we book a call?', from: 'lead@example.com', to: ['you@example.com'], date: new Date().toISOString(), aiCategory: 'Interested', indexedAt: new Date().toISOString() },
  { id: '2', accountId: 'demo@acct', folder: 'INBOX', subject: 'Out of office', body: 'OOO until next week', from: 'x@example.com', to: ['you@example.com'], date: new Date().toISOString(), aiCategory: 'Out of Office', indexedAt: new Date().toISOString() }
];

(async () => {
  for (const d of docs) {
    await es.index({ index, id: d.id, body: d, refresh: 'true' });
  }
  console.log('Seeded sample emails');
})();
