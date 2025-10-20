import ImapClient from 'mailjs-imap-client';
import { env } from '../config/env.js';
import { logger } from '../logger/logger.js';
import { indexEmail } from './pipelineIndex.js';

const SINCE_DAYS = 30;

function sinceDateHeader(days: number) {
  const d = new Date(Date.now() - days * 86400_000);
  return d.toUTCString();
}

async function ensureIdle(client: any, mailbox = 'INBOX') {
  await client.selectMailbox(mailbox);
  await client.idle();
}

async function initialSync(client: any, accountId: string, mailbox = 'INBOX') {
  await client.selectMailbox(mailbox);
  const sinceHeader = sinceDateHeader(SINCE_DAYS);
  const uids = await client.search({ since: sinceHeader }); // server-side
  for (const uid of uids) {
    const messages = await client.listMessages(uid, ['uid', 'envelope', 'bodystructure', 'body[]'], { byUid: true });
    for (const msg of messages) {
      // Only metadata + body text extract; avoid attachments for Phase 0-2
      const subject = msg.envelope?.subject || '';
      const from = msg.envelope?.from?.[0]?.address || '';
      const to = (msg.envelope?.to || []).map((x: any) => x.address);
      const dateISO = new Date(msg.envelope?.date || Date.now()).toISOString();

      const raw = msg['body[]']?.toString?.() || '';
      const contentType = (msg.bodystructure?.type || '').toLowerCase();
      const body = contentType.includes('html') ? raw : raw; // sanitize downstream

      await indexEmail({
        id: String(msg.uid),
        accountId,
        folder: mailbox,
        subject,
        body,
        from,
        to,
        date: dateISO,
        aiCategory: 'Uncategorized',
        indexedAt: new Date().toISOString()
      });
    }
  }
}

export async function startImapForAccount(account: { user: string; pass: string }) {
  const client = new ImapClient(env.imap.host, env.imap.port, {
    useSecureTransport: env.imap.tls,
    auth: { user: account.user, pass: account.pass }
  });

  client.logLevel = client.LOG_LEVEL_NONE;

  client.onerror = (err: any) => {
    logger.error({ err, user: account.user }, 'IMAP error');
  };

  client.onclose = () => {
    logger.warn({ user: account.user }, 'IMAP connection closed, reconnecting…');
    setTimeout(() => startImapForAccount(account).catch(() => {}), 2000);
  };

  await client.connect();

  // Initial sync for INBOX (extend to Sent etc. if needed)
  await initialSync(client, account.user, 'INBOX');

  // Real-time IDLE
  client.onupdate = async (path: string, type: string, value: any) => {
    if (type === 'exists') {
      try {
        const seq = value; // new message sequence
        const msgs = await client.listMessages('INBOX', seq, ['uid', 'envelope', 'bodystructure', 'body[]']);
        for (const msg of msgs) {
          const subject = msg.envelope?.subject || '';
          const from = msg.envelope?.from?.[0]?.address || '';
          const to = (msg.envelope?.to || []).map((x: any) => x.address);
          const dateISO = new Date(msg.envelope?.date || Date.now()).toISOString();
          const raw = msg['body[]']?.toString?.() || '';
          await indexEmail({
            id: String(msg.uid),
            accountId: account.user,
            folder: 'INBOX',
            subject,
            body: raw,
            from,
            to,
            date: dateISO,
            aiCategory: 'Uncategorized',
            indexedAt: new Date().toISOString()
          });
        }
      } catch (e) {
        logger.error(e, 'Failed processing new mail');
      }
    }
  };

  // Watchdog: refresh IDLE every ~29 minutes
  const refresh = async () => {
    try {
      await ensureIdle(client, 'INBOX');
    } catch (e) {
      logger.error(e, 'IDLE refresh failed');
      try { await client.close(); } catch {}
    }
    setTimeout(refresh, 29 * 60 * 1000);
  };
  await ensureIdle(client, 'INBOX');
  setTimeout(refresh, 29 * 60 * 1000);

  logger.info({ user: account.user }, 'IMAP IDLE started');
}

export async function startAllImap() {
  for (const acc of env.imap.accounts) {
    startImapForAccount(acc).catch(err => logger.error(err, 'Failed IMAP start'));
  }
}
