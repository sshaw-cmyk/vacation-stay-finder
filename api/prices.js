// GET    /api/prices          -> { prices: { optionId: { checkin, nights, price, site, at } } }
// POST   /api/prices          -> save the best price found for one date option
// DELETE /api/prices?id=...   -> clear a price
import { redis, key, notReady, str, num, isId, body } from './_store.js';

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const MAX = 400;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (notReady(res)) return;
  const k = key('prices');

  try {
    if (req.method === 'GET') {
      return res.status(200).json({ prices: (await redis.hgetall(k)) || {} });
    }

    if (req.method === 'POST') {
      const b = body(req);
      const price = num(b.price);
      if (!isId(b.id) || !DATE.test(b.checkin) || !price) {
        return res.status(400).json({ error: 'A date option and a price are required.' });
      }
      if ((await redis.hlen(k)) >= MAX) {
        return res.status(400).json({ error: 'Too many saved prices. Clear a few first.' });
      }
      const rec = { checkin: b.checkin, nights: num(b.nights) || 1, price: Math.round(price), site: str(b.site, 40), at: Date.now() };
      await redis.hset(k, { [b.id]: rec });
      return res.status(200).json({ ok: true });
    }

    if (req.method === 'DELETE') {
      if (!isId(req.query.id)) return res.status(400).json({ error: 'Missing id.' });
      await redis.hdel(k, req.query.id);
      return res.status(200).json({ ok: true });
    }

    res.setHeader('Allow', 'GET, POST, DELETE');
    return res.status(405).json({ error: 'Method not allowed.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Storage error. Try again in a moment.' });
  }
}
