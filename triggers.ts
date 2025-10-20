import { env } from '../config/env.js';
import { EmailDocument } from '../types/email.js';

export async function triggerInterested(email: EmailDocument) {
  const tasks: Promise<any>[] = [];

  if (env.slackWebhook) {
    tasks.push(fetch(env.slackWebhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: `Interested lead\n• Subject: ${email.subject}\n• From: ${email.from}\n• Account: ${email.accountId}`
      })
    }));
  }

  if (env.webhookSite) {
    tasks.push(fetch(env.webhookSite, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'InterestedLead', email })
    }));
  }

  await Promise.all(tasks);
}
