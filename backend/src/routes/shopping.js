import { Router } from 'express';
import pool from '../config/db.js';
import { distanceKm, formatDistance } from '../utils/geo.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const {
      cityId = 1,
      category = 'all',
      q,
      lat,
      lng,
      radiusKm,
      includeInactive,
    } = req.query;

    const conditions = ['city_id = ?'];
    const params = [Number(cityId)];

    if (includeInactive !== 'true') {
      conditions.push('is_active = TRUE');
    }
    if (category && category !== 'all') {
      conditions.push('category = ?');
      params.push(category);
    }
    if (q && q.trim()) {
      const pattern = `%${q.trim()}%`;
      conditions.push('(name LIKE ? OR address LIKE ? OR highlights LIKE ?)');
      params.push(pattern, pattern, pattern);
    }

    const [rows] = await pool.query(
      `SELECT id, city_id, name, category, address, lat, lng, contact_number,
              opening_hours, highlights, image_url, image_source, source_url,
              verification_status, last_verified_date, is_active
       FROM shopping_entertainment
       WHERE ${conditions.join(' AND ')}
       ORDER BY category ASC, name ASC`,
      params
    );

    const hasRef =
      lat !== undefined &&
      lng !== undefined &&
      Number.isFinite(Number(lat)) &&
      Number.isFinite(Number(lng));
    const maxRadius =
      radiusKm !== undefined && radiusKm !== 'all' && Number.isFinite(Number(radiusKm))
        ? Number(radiusKm)
        : null;

    let places = rows.map((r) => {
      const d = hasRef ? distanceKm(lat, lng, r.lat, r.lng) : null;
      return {
        ...r,
        distance_km: d !== null ? Number(d.toFixed(2)) : null,
        distance_label: formatDistance(d),
      };
    });

    if (hasRef && maxRadius !== null) {
      places = places.filter(
        (p) => p.distance_km !== null && p.distance_km <= maxRadius
      );
    }

    if (hasRef) {
      places.sort((a, b) => (a.distance_km ?? Infinity) - (b.distance_km ?? Infinity));
    }

    return res.json({ places });
  } catch (err) {
    return next(err);
  }
});

export default router;
