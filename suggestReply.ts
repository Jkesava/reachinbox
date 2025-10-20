import { env } from '../config/env.js';
import { embed } from '../vector/embeddings.js';
import { querySimilar } from '../vector/qdrantClient.js';

export async function suggestReply(originalEmail: string) {
  const [qVec] = await embed([originalEmail]);
  const contextPieces = await querySimilar(qVec, 3);

  const systemInstruction =
    'You are a helpful assistant that writes concise, professional email replies using ONLY the provided context and the original email.';

  const prompt = [
    'Context:',
    ...contextPieces.map((c, i) => `#${i + 1}: ${c}`),
    '',
    'Original Email:',
    originalEmail,
    '',
    'Instruction: Based ONLY on the context provided and the original email, draft a professional and helpful reply. Be concise.'
  ].join('\n');

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${env.geminiModel}:generateContent?key=${env.geminiKey}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { role: 'system', parts: [{ text: systemInstruction }] },
      contents: [{ role: 'user', parts: [{ text: prompt }] }]
    })
  });
  if (!res.ok) throw new Error(`Gemini generate failed ${res.status}`);
  const json = await res.json();
  return json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
}
