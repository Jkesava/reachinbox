import { Router } from 'express';
export const accounts = Router();
accounts.get('/', (_req, res) => {
  const a = [];
  if (process.env.IMAP_USER_1) a.push({ accountId: process.env.IMAP_USER_1 });
  if (process.env.IMAP_USER_2) a.push({ accountId: process.env.IMAP_USER_2 });
  res.json(a);
});