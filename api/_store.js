// Shared helpers for the API routes.
// Storage: Upstash Redis (add it free from Vercel: Project -> Storage -> Upstash for Redis).
import { Redis } from '@upstash/redis';

const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

export const redis = url && token ? new Redis({ url, token }) : null;

// Optional: put every trip's data under its own prefix by setting TRIP_ID in Vercel.
export const key = (name) => `stayfinder:${process.env.TRIP_ID || 'default'}:${name}`;

export function notReady(res) {
  if (redis) return false;
  res.status(503).json({ error: 'Storage is not connected yet. See README.' });
  return true;
}

// Clean text coming from the browser.
export const str = (v, max = 300) => String(v ?? '').trim().slice(0, max);
export const num = (v) => {
  if (v === '' || v === null || v === undefined) return '';
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 && n < 1e7 ? n : '';
};
export const isId = (v) => typeof v === 'string' && /^[a-z0-9]{4,40}$/i.test(v);

export function body(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(req.body || '{}'); } catch { return {}; }
}
