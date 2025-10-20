import { env } from '../config/env.js';
import { withBackoff } from '../utils/backoff.js';

export type Category = 'Interested' | 'Meeting Booked' | 'Not Interested' | 'Spam' | 'Out of Office';

const systemInstruction =
  'You are an expert email classifier. Categorize the email into one of: Interested, Meeting Booked, Not Interested, Spam, Out of Office.';

export async function classifyEmail(text: string): Promise<Category> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${env.geminiModel}:generateContent?key=${env.geminiKey}`;
  const body = {
    contents: [{ role: 'user', parts: [{ text }] }],
    systemInstruction: { role: 'system', parts: [{ text: systemInstruction }] },
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'object',
        properties: {
          category: {
            type: 'string',
            enum: ['Interested', 'Meeting Booked', 'Not Interested', 'Spam', 'Out of Office']
          }
        },
        required: ['category']
      }
    }
  };

  const result = await withBackoff(async () => {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!res.ok) throw new Error(`Gemini classify failed ${res.status}`);
    const json = await res.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = JSON.parse(text);
    return parsed.category as Category;
  });

  return result;
}
