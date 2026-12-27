import { Router } from 'express';
import pool from '../config/db.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT st.id, st.city_id, c.name AS city_name, st.title, st.item_type,
              st.item_id, st.metadata, st.notes, st.created_at
       FROM saved_trips st
       JOIN cities c ON c.id = st.city_id
       WHERE st.user_id = ?
       ORDER BY st.created_at DESC`,
      [req.user.id]
    );

    const trips = rows.map((row) => ({
      ...row,
      metadata:
        typeof row.metadata === 'string'
          ? JSON.parse(row.metadata || '{}')
          : row.metadata || {},
    }));

    return res.json({ trips });
  } catch (err) {
    return next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { cityId = 1, title, itemType, itemId = null, metadata = {}, notes = '' } =
      req.body || {};
    const validTypes = ['accommodation', 'bus_route', 'nearby_place', 'food_place', 'destination', 'custom_route'];
    if (!title || !itemType || !validTypes.includes(itemType)) {
      return res.status(400).json({
        error: 'Title and valid itemType (accommodation, bus_route, nearby_place, food_place, destination, custom_route) are required.',
      });
    }

    const [result] = await pool.query(
      `INSERT INTO saved_trips (user_id, city_id, title, item_type, item_id, metadata, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        Number(cityId),
        title.trim(),
        itemType,
        itemId ? Number(itemId) : null,
        JSON.stringify(metadata),
        notes,
      ]
    );

    return res.status(201).json({
      trip: {
        id: result.insertId,
        user_id: req.user.id,
        city_id: Number(cityId),
        title: title.trim(),
        item_type: itemType,
        item_id: itemId ? Number(itemId) : null,
        metadata,
        notes,
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const [result] = await pool.query(
      'DELETE FROM saved_trips WHERE id = ? AND user_id = ?',
      [Number(req.params.id), req.user.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Saved trip not found.' });
    }
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
});

export default router;
