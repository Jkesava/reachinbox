import { env } from '../config/env.js';

export async function ensureCollection() {
  const res = await fetch(`${env.qdrantUrl}/collections/${env.qdrantCollection}`);
  if (res.ok) return;

  await fetch(`${env.qdrantUrl}/collections/${env.qdrantCollection}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      vectors: { size: 768, distance: 'Cosine' } // size must match embedding model
    })
  });
}

export async function upsertDocs(docs: { id: string; text: string; vector: number[]; meta?: any }[]) {
  await fetch(`${env.qdrantUrl}/collections/${env.qdrantCollection}/points`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      points: docs.map(d => ({ id: d.id, vector: d.vector, payload: { text: d.text, ...d.meta } }))
    })
  });
}

export async function querySimilar(vector: number[], topK = 3) {
  const res = await fetch(`${env.qdrantUrl}/collections/${env.qdrantCollection}/points/search`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ vector, limit: topK })
  });
  const json = await res.json();
  return (json?.result || []).map((r: any) => r.payload?.text as string);
}
