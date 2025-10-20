import express from 'express';
import path from 'path';

// Top‑level imports only
import { accounts } from './routes/accounts';
import { emails } from './routes/emails';
import { search } from './routes/search';

export function makeApp() {
  const app = express();
  app.use(express.json());

  // API
  app.use('/api/accounts', accounts);
  app.use('/api/emails', emails);
  app.use('/api', search);

  // Health
  app.get('/health', (_req, res) => res.json({ ok: true }));

  // Static UI (optional)
  app.use(express.static(path.join(__dirname, '..', 'public')));

  // Root
  app.get('/', (_req, res) => {
    res.type('text/plain').send('ReachInbox Onebox API is running. Try /health or the UI in /');
  });

  return app;
}