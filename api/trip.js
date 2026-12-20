// GET  /api/trip  -> { trip: {...} | null }
// POST /api/trip  -> save the group's trip details
import { redis, key, notReady, str, num, body } from './_store.js';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (notReady(res)) return;
  const k = key('trip');

  try {
    if (req.method === 'GET') {
      return res.status(200).json({ trip: (await redis.get(k)) || null });
    }

    if (req.method === 'POST') {
      const b = body(req);
      const trip = {
        dest: str(b.dest, 120),
        near: str(b.near, 120),
        checkin: DATE.test(b.checkin) ? b.checkin : '',
        checkout: DATE.test(b.checkout) ? b.checkout : '',
        ages: str(b.ages, 60),
        king: b.king === true,
        pets: b.pets === true,
      };
      for (const f of ['radius', 'adults', 'kids', 'rooms', 'bedrooms', 'beds', 'baths', 'pmin', 'pmax']) {
        trip[f] = num(b[f]) || 0;
      }
      await redis.set(k, trip);
      return res.status(200).json({ trip });
    }

    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Storage error. Try again in a moment.' });
  }
}
