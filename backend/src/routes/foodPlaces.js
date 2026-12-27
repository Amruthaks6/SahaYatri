import { Router } from 'express';
import pool from '../config/db.js';
import { distanceKm, formatDistance } from '../utils/geo.js';

const router = Router();

function parseCategories(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  if (typeof val === 'string') {
    try {
      return JSON.parse(val);
    } catch {
      return [];
    }
  }
  return [];
}

router.get('/', async (req, res, next) => {
  try {
    const {
      cityId = 1,
      categories,
      radiusKm,
      lat,
      lng,
      q,
      includeInactive,
    } = req.query;

    const conditions = ['city_id = ?'];
    const params = [Number(cityId)];

    if (includeInactive !== 'true') {
      conditions.push('is_active = TRUE');
    }

    if (q && q.trim()) {
      conditions.push('(name LIKE ? OR address LIKE ? OR menu_info LIKE ?)');
      const pattern = `%${q.trim()}%`;
      params.push(pattern, pattern, pattern);
    }

    const [rows] = await pool.query(
      `SELECT id, city_id, name, primary_category, categories, address,
              lat, lng, contact_number, opening_hours, menu_info,
              source_url, verification_status, last_verified_date, is_active
       FROM food_businesses
       WHERE ${conditions.join(' AND ')}
       ORDER BY name ASC`,
      params
    );

    const selectedCategories = categories
      ? String(categories)
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean)
      : [];

    const hasRefCoords =
      lat !== undefined &&
      lng !== undefined &&
      Number.isFinite(Number(lat)) &&
      Number.isFinite(Number(lng));
    const maxRadius =
      radiusKm !== undefined && radiusKm !== 'all' && Number.isFinite(Number(radiusKm))
        ? Number(radiusKm)
        : null;

    let places = rows.map((row) => {
      const catList = parseCategories(row.categories);
      if (catList.length === 0 && row.primary_category) {
        catList.push(row.primary_category);
      }
      const dist = hasRefCoords ? distanceKm(lat, lng, row.lat, row.lng) : null;
      return {
        ...row,
        categories: catList,
        distance_km: dist !== null ? Number(dist.toFixed(2)) : null,
        distance_label: formatDistance(dist),
      };
    });

    if (selectedCategories.length > 0) {
      places = places.filter((p) =>
        selectedCategories.some(
          (cat) => p.primary_category === cat || p.categories.includes(cat)
        )
      );
    }

    if (hasRefCoords && maxRadius !== null) {
      places = places.filter(
        (p) => p.distance_km !== null && p.distance_km <= maxRadius
      );
    }

    if (hasRefCoords) {
      places.sort(
        (a, b) => (a.distance_km ?? Infinity) - (b.distance_km ?? Infinity)
      );
    }

    return res.json({ places });
  } catch (err) {
    return next(err);
  }
});

export default router;
