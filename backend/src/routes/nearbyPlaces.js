import { Router } from 'express';
import pool from '../config/db.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const { cityId = 1, category, q } = req.query;
    const conditions = ['city_id = ?'];
    const params = [Number(cityId)];

    if (category && category !== 'all') {
      conditions.push('category = ?');
      params.push(category);
    }
    if (q && q.trim()) {
      conditions.push('(name LIKE ? OR address LIKE ? OR note LIKE ?)');
      const pattern = `%${q.trim()}%`;
      params.push(pattern, pattern, pattern);
    }

    const [places] = await pool.query(
      `SELECT id, city_id, name, category, address, lat, lng, note, is_sample
       FROM nearby_places
       WHERE ${conditions.join(' AND ')}
       ORDER BY category ASC, name ASC`,
      params
    );

    return res.json({ places });
  } catch (err) {
    return next(err);
  }
});

export default router;
