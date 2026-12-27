import { Router } from 'express';
import pool from '../config/db.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const [cities] = await pool.query(
      'SELECT id, name, state, slug, center_lat, center_lng, description FROM cities WHERE is_active = TRUE ORDER BY id ASC'
    );
    return res.json({ cities });
  } catch (err) {
    return next(err);
  }
});

export default router;
