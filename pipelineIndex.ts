import { EmailDocument } from '../types/email.js';
import { es } from '../search/esClient.js';
import { env } from '../config/env.js';
import { logger } from '../logger/logger.js';
import { classifyEmail } from '../ai/classify.js';
import { triggerInterested } from '../webhooks/triggers.js';
import { htmlToPlain } from '../utils/htmlToText.js';

export async function indexEmail(doc: EmailDocument) {
  const bodyPlain = htmlToPlain(doc.body || '');
  const base: EmailDocument = { ...doc, body: bodyPlain, indexedAt: new Date().toISOString() };

  // Index first
  await es.index({ index: env.esIndex, id: base.id, body: base, refresh: 'true' });

  // Classify with LLM (with backoff inside)
  const category = await classifyEmail(`${base.subject}\n\n${base.body}`);
  await es.update({
    index: env.esIndex,
    id: base.id,
    body: { doc: { aiCategory: category } },
    refresh: 'true'
  });

  if (category === 'Interested') {
    await triggerInterested(base).catch(err => logger.error(err, 'Webhook triggers failed'));
  }

  logger.info({ id: base.id, category }, 'Indexed and categorized');
}
