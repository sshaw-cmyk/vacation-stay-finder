// GET  /api/votes  -> { votes: { voterId: { name, ids: [...] } } }
// POST /api/votes  -> save one person's votes { voter, name, ids }
import { redis, key, notReady, str, isId, body } from './_store.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (notReady(res)) return;
  const k = key('votes');

  try {
    if (req.method === 'GET') {
      return res.status(200).json({ votes: (await redis.hgetall(k)) || {} });
    }

    if (req.method === 'POST') {
      const b = body(req);
      if (!isId(b.voter)) return res.status(400).json({ error: 'Missing voter.' });
      const ids = Array.isArray(b.ids) ? [...new Set(b.ids.filter(isId))].slice(0, 300) : [];
      await redis.hset(k, { [b.voter]: { name: str(b.name, 40), ids } });
      return res.status(200).json({ ok: true });
    }

    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Storage error. Try again in a moment.' });
  }
}
