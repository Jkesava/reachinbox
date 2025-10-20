import 'dotenv/config';

export const env = {
  port: Number(process.env.PORT || 3000),
  esUrl: process.env.ELASTICSEARCH_URL!,
  esIndex: process.env.ELASTICSEARCH_INDEX || 'emails',
  slackWebhook: process.env.SLACK_WEBHOOK_URL || '',
  webhookSite: process.env.WEBHOOK_SITE_URL || '',
  geminiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
  geminiEmbedModel: process.env.GEMINI_EMBED_MODEL || 'models/embedding-001',
  qdrantUrl: process.env.QDRANT_URL || 'http://localhost:6333',
  qdrantCollection: process.env.QDRANT_COLLECTION || 'product_knowledge',
  imap: {
    host: process.env.IMAP_HOST!,
    port: Number(process.env.IMAP_PORT || 993),
    tls: String(process.env.IMAP_TLS || 'true') === 'true',
    accounts: [
      { user: process.env.IMAP_USER_1!, pass: process.env.IMAP_PASS_1! },
      { user: process.env.IMAP_USER_2!, pass: process.env.IMAP_PASS_2! }
    ].filter(a => a.user && a.pass)
  }
};
