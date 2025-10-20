import { env } from '../config/env.js';
import { withBackoff } from '../utils/backoff.js';

export async function embed(texts: string[]): Promise<number[][]> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${env.geminiEmbedModel}:embedContent?key=${env.geminiKey}`;
  const vectors: number[][] = [];

  for (const t of texts) {
    const v = await withBackoff(async () => {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: { parts: [{ text: t }] } })
      });
      if (!res.ok) throw new Error(`Embed failed ${res.status}`);
      const json = await res.json();
      return json?.embedding?.values as number[];
    });
    vectors.push(v);
  }
  return vectors;
}
