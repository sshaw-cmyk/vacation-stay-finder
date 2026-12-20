// GET    /api/listings          -> { items: [...] }
// POST   /api/listings          -> add a place  (JSON body)
// DELETE /api/listings?id=...   -> remove a place
import { redis, key, notReady, str, num, isId, body } from './_store.js';

const MAX_ITEMS = 300;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (notReady(res)) return;
  const k = key('listings');

  try {
    if (req.method === 'GET') {
      const all = (await redis.hgetall(k)) || {};
      return res.status(200).json({ items: Object.values(all) });
    }

    if (req.method === 'POST') {
      const b = body(req);
      const url = str(b.url, 2000);
      if (!isId(b.id) || !str(b.name) || !/^https:\/\//i.test(url)) {
        return res.status(400).json({ error: 'A name and an https:// link are required.' });
      }
      if ((await redis.hlen(k)) >= MAX_ITEMS) {
        return res.status(400).json({ error: 'The shortlist is full. Remove a few places first.' });
      }
      const item = {
        id: b.id,
        name: str(b.name, 120),
        url,
        site: str(b.site, 60),
        price: num(b.price),
        bedrooms: num(b.bedrooms),
        beds: num(b.beds),
        baths: num(b.baths),
        king: b.king === true,
        pets: b.pets === true,
        notes: str(b.notes, 500),
        byId: isId(b.byId) ? b.byId : '',
        byName: str(b.byName, 40),
        at: Date.now(),
      };
      await redis.hset(k, { [item.id]: item });
      return res.status(200).json({ item });
    }

    if (req.method === 'DELETE') {
      const id = req.query.id;
      if (!isId(id)) return res.status(400).json({ error: 'Missing id.' });
      await redis.hdel(k, id);
      return res.status(200).json({ ok: true });
    }

    res.setHeader('Allow', 'GET, POST, DELETE');
    return res.status(405).json({ error: 'Method not allowed.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Storage error. Try again in a moment.' });
  }
}
