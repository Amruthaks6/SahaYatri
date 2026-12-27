import { Router } from 'express';
import pool from '../config/db.js';
import { findBusRoutes } from '../services/routeFinder.js';

const router = Router();

async function getRoutesWithStops(cityId, includeInactive = false) {
  const activeFilter = includeInactive ? '' : 'AND is_active = TRUE';
  const [routes] = await pool.query(
    `SELECT id, city_id, route_number, route_name, frequency_note, sample_fare_range,
            route_source, estimated_distance_km, estimated_duration_note,
            verification_status, last_verified_date, is_active, is_sample
     FROM bus_routes
     WHERE city_id = ? ${activeFilter}
     ORDER BY route_number ASC`,
    [Number(cityId)]
  );

  if (routes.length === 0) return [];

  const routeIds = routes.map((r) => r.id);
  const [stopRows] = await pool.query(
    `SELECT rs.route_id, rs.stop_id, rs.stop_order, rs.approx_minutes_from_start,
            bs.name AS stop_name, bs.area, bs.lat, bs.lng, bs.is_hub,
            bs.verification_status AS stop_verification_status
     FROM route_stops rs
     JOIN bus_stops bs ON bs.id = rs.stop_id
     WHERE rs.route_id IN (?)
     ORDER BY rs.route_id ASC, rs.stop_order ASC`,
    [routeIds]
  );

  const stopsByRoute = new Map();
  for (const row of stopRows) {
    if (!stopsByRoute.has(row.route_id)) {
      stopsByRoute.set(row.route_id, []);
    }
    stopsByRoute.get(row.route_id).push(row);
  }

  return routes.map((route) => ({
    ...route,
    stops: stopsByRoute.get(route.id) || [],
  }));
}

router.get('/stops', async (req, res, next) => {
  try {
    const cityId = Number(req.query.cityId || 1);
    const includeInactive = req.query.includeInactive === 'true';
    const activeFilter = includeInactive ? '' : 'AND is_active = TRUE';
    const [stops] = await pool.query(
      `SELECT id, city_id, name, area, lat, lng, is_hub, aliases, source,
              verification_status, last_verified_date, is_active
       FROM bus_stops
       WHERE city_id = ? ${activeFilter}
       ORDER BY is_hub DESC, name ASC`,
      [cityId]
    );
    return res.json({ stops });
  } catch (err) {
    return next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const cityId = Number(req.query.cityId || 1);
    const includeInactive = req.query.includeInactive === 'true';
    const routes = await getRoutesWithStops(cityId, includeInactive);
    return res.json({ routes });
  } catch (err) {
    return next(err);
  }
});

router.get('/search', async (req, res, next) => {
  try {
    const { cityId = 1, fromStopId, toStopId } = req.query;
    if (!fromStopId || !toStopId) {
      return res.status(400).json({
        error: 'Both fromStopId and toStopId are required.',
      });
    }
    if (Number(fromStopId) === Number(toStopId)) {
      return res.status(400).json({
        error: 'Origin and destination stops must be different.',
      });
    }

    const routes = await getRoutesWithStops(cityId, false);
    const results = findBusRoutes(routes, fromStopId, toStopId);
    return res.json(results);
  } catch (err) {
    return next(err);
  }
});

export default router;
