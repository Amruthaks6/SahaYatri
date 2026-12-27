import { Router } from 'express';
import pool from '../config/db.js';
import { distanceKm, formatDistance } from '../utils/geo.js';

const router = Router();

function parseJsonField(val, fallback) {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'string') {
    try {
      return JSON.parse(val);
    } catch {
      return fallback;
    }
  }
  return val;
}

router.get('/', async (req, res, next) => {
  try {
    const {
      cityId = 1,
      budget,
      priceRange,
      type,
      q,
      lat,
      lng,
      sort = 'price_asc',
      includeInactive,
    } = req.query;

    const conditions = ['city_id = ?'];
    const params = [Number(cityId)];

    if (includeInactive !== 'true') {
      conditions.push('is_active = TRUE');
    }

    if (budget && budget !== 'all') {
      conditions.push('budget_tier = ?');
      params.push(budget);
    }

    if (priceRange && priceRange !== 'all') {
      if (priceRange === 'below_500') {
        conditions.push('price_per_night_estimate IS NOT NULL AND price_per_night_estimate < 500');
      } else if (priceRange === '500_700') {
        conditions.push('price_per_night_estimate BETWEEN 500 AND 700');
      } else if (priceRange === '700_1000') {
        conditions.push('price_per_night_estimate > 700 AND price_per_night_estimate <= 1000');
      } else if (priceRange === 'above_1000') {
        conditions.push('price_per_night_estimate > 1000');
      }
    }

    if (type && type !== 'all') {
      conditions.push('type = ?');
      params.push(type);
    }

    if (q && q.trim()) {
      conditions.push('(name LIKE ? OR address LIKE ?)');
      const pattern = `%${q.trim()}%`;
      params.push(pattern, pattern);
    }

    const [rows] = await pool.query(
      `SELECT id, city_id, name, type, budget_tier, price_per_night_estimate,
              price_label, address, lat, lng, contact_number, room_types,
              room_prices, amenities, image_url, source_url,
              verification_status, last_verified_date, is_active, is_sample
       FROM accommodations
       WHERE ${conditions.join(' AND ')}`,
      params
    );

    const hasRefCoords =
      lat !== undefined &&
      lng !== undefined &&
      Number.isFinite(Number(lat)) &&
      Number.isFinite(Number(lng));

    const accommodations = rows.map((row) => {
      const dist = hasRefCoords ? distanceKm(lat, lng, row.lat, row.lng) : null;
      return {
        ...row,
        amenities: parseJsonField(row.amenities, []),
        room_types: parseJsonField(row.room_types, []),
        room_prices: parseJsonField(row.room_prices, null),
        distance_km: dist !== null ? Number(dist.toFixed(2)) : null,
        distance_label: formatDistance(dist),
      };
    });

    if (sort === 'distance' && hasRefCoords) {
      accommodations.sort(
        (a, b) => (a.distance_km ?? Infinity) - (b.distance_km ?? Infinity)
      );
    } else if (sort === 'name') {
      accommodations.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      accommodations.sort(
        (a, b) =>
          (a.price_per_night_estimate ?? Number.MAX_SAFE_INTEGER) -
          (b.price_per_night_estimate ?? Number.MAX_SAFE_INTEGER)
      );
    }

    return res.json({ accommodations });
  } catch (err) {
    return next(err);
  }
});

export default router;
