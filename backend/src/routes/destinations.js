import { Router } from 'express';
import pool from '../config/db.js';
import { distanceKm, formatDistance } from '../utils/geo.js';
import { findBusRoutes } from '../services/routeFinder.js';

const router = Router();

function parseJson(val, fallback) {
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

export function buildTravelModes(fromLat, fromLng, toLat, toLng, busInfo = null) {
  const straightKm = distanceKm(fromLat, fromLng, toLat, toLng);
  const estRoadKm =
    straightKm !== null ? Number((straightKm * 1.25).toFixed(1)) : null;

  const formatMins = (mins) => {
    if (mins === null || !Number.isFinite(mins)) return null;
    if (mins < 60) return `~${Math.round(mins)} mins`;
    const h = Math.floor(mins / 60);
    const m = Math.round(mins % 60);
    return m > 0 ? `~${h} hr ${m} min` : `~${h} hr`;
  };

  return {
    straightDistanceKm: straightKm !== null ? Number(straightKm.toFixed(2)) : null,
    straightDistanceLabel: formatDistance(straightKm),
    bus: busInfo || {
      available: false,
      note: 'Select a starting bus stop to check city bus connections.',
    },
    bike: {
      estimatedDistanceKm: estRoadKm,
      estimatedDuration:
        estRoadKm !== null ? formatMins((estRoadKm / 32) * 60) : null,
      isEstimated: true,
      directionsUrl: `https://www.openstreetmap.org/directions?engine=fossgis_osrm_bike&route=${fromLat}%2C${fromLng}%3B${toLat}%2C${toLng}`,
      note: 'Estimated road distance & duration (verify live traffic).',
    },
    car: {
      estimatedDistanceKm: estRoadKm,
      estimatedDuration:
        estRoadKm !== null ? formatMins((estRoadKm / 35) * 60) : null,
      isEstimated: true,
      directionsUrl: `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${fromLat}%2C${fromLng}%3B${toLat}%2C${toLng}`,
      note: 'Estimated road distance & duration (verify live traffic).',
    },
    walking: {
      practical: straightKm !== null ? straightKm <= 4.5 : false,
      estimatedDistanceKm: estRoadKm,
      estimatedDuration:
        estRoadKm !== null ? formatMins((estRoadKm / 4.5) * 60) : null,
      isEstimated: true,
      directionsUrl: `https://www.openstreetmap.org/directions?engine=fossgis_osrm_foot&route=${fromLat}%2C${fromLng}%3B${toLat}%2C${toLng}`,
      note:
        straightKm !== null && straightKm <= 4.5
          ? 'Estimated walking time.'
          : 'Not practical for walking (over 4.5 km). Consider Bus, Bike, or Car.',
    },
  };
}

router.get('/', async (req, res, next) => {
  try {
    const {
      cityId = 1,
      scope = 'all',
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
    if (scope && scope !== 'all') {
      conditions.push('scope = ?');
      params.push(scope);
    }
    if (q && q.trim()) {
      const pattern = `%${q.trim()}%`;
      conditions.push('(name LIKE ? OR locality LIKE ? OR description LIKE ? OR CAST(aliases AS CHAR) LIKE ?)');
      params.push(pattern, pattern, pattern, pattern);
    }

    const [rows] = await pool.query(
      `SELECT id, city_id, name, slug, locality, district, scope, lat, lng,
              image_url, image_source, description, history, things_to_see, opening_hours,
              entry_fee, aliases, source_url, verification_status, last_verified_date, is_active
       FROM destinations
       WHERE ${conditions.join(' AND ')}
       ORDER BY scope ASC, name ASC`,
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

    let destinations = rows.map((r) => {
      const dist = hasRef ? distanceKm(lat, lng, r.lat, r.lng) : null;
      return {
        ...r,
        things_to_see: parseJson(r.things_to_see, []),
        aliases: parseJson(r.aliases, []),
        distance_km: dist !== null ? Number(dist.toFixed(2)) : null,
        distance_label: formatDistance(dist),
      };
    });

    if (hasRef && maxRadius !== null) {
      destinations = destinations.filter(
        (d) => d.distance_km !== null && d.distance_km <= maxRadius
      );
    }

    if (hasRef) {
      destinations.sort(
        (a, b) => (a.distance_km ?? Infinity) - (b.distance_km ?? Infinity)
      );
    }

    return res.json({ destinations });
  } catch (err) {
    return next(err);
  }
});

router.get('/:idOrSlug', async (req, res, next) => {
  try {
    const param = req.params.idOrSlug;
    const isNumeric = /^\d+$/.test(param);
    const [rows] = await pool.query(
      `SELECT * FROM destinations WHERE ${isNumeric ? 'id = ?' : 'slug = ?'} LIMIT 1`,
      [isNumeric ? Number(param) : param]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Destination not found.' });
    }

    const dest = rows[0];
    dest.things_to_see = parseJson(dest.things_to_see, []);
    dest.aliases = parseJson(dest.aliases, []);

    const fromLat = Number(req.query.fromLat || 13.3409);
    const fromLng = Number(req.query.fromLng || 77.1010);
    const radiusKm = Number(req.query.radiusKm || 5);

    const [stops] = await pool.query(
      'SELECT id, name, area, lat, lng, is_hub FROM bus_stops WHERE city_id = ? AND is_active = TRUE',
      [dest.city_id]
    );

    const stopsWithDist = stops
      .map((s) => ({
        ...s,
        distance_km: Number((distanceKm(dest.lat, dest.lng, s.lat, s.lng) ?? 999).toFixed(2)),
      }))
      .sort((a, b) => a.distance_km - b.distance_km);

    const nearestDestStop = stopsWithDist[0] || null;
    const nearestOriginStop = stops
      .map((s) => ({
        ...s,
        distance_km: distanceKm(fromLat, fromLng, s.lat, s.lng) ?? 999,
      }))
      .sort((a, b) => a.distance_km - b.distance_km)[0];

    let busInfo = {
      available: false,
      nearestDestStop,
      nearestOriginStop,
      direct: [],
      oneTransfer: [],
      note:
        dest.scope === 'Outside City'
          ? 'This attraction is outside Tumakuru city limits. Take a KSRTC district/taluk bus from Tumakuru KSRTC Bus Stand or use Bike/Car.'
          : 'No verified city bus route found between these points.',
    };

    if (nearestDestStop && nearestDestStop.distance_km <= 3.5 && nearestOriginStop) {
      const [routes] = await pool.query(
        `SELECT id, route_number, route_name, frequency_note, sample_fare_range,
                route_source, verification_status, is_active, is_sample
         FROM bus_routes WHERE city_id = ? AND is_active = TRUE`,
        [dest.city_id]
      );
      if (routes.length > 0) {
        const [stopRows] = await pool.query(
          `SELECT rs.route_id, rs.stop_id, rs.stop_order, rs.approx_minutes_from_start,
                  bs.name AS stop_name, bs.area, bs.lat, bs.lng
           FROM route_stops rs JOIN bus_stops bs ON bs.id = rs.stop_id
           WHERE rs.route_id IN (?) ORDER BY rs.route_id, rs.stop_order`,
          [routes.map((r) => r.id)]
        );
        const byRoute = new Map();
        for (const sr of stopRows) {
          if (!byRoute.has(sr.route_id)) byRoute.set(sr.route_id, []);
          byRoute.get(sr.route_id).push(sr);
        }
        const fullRoutes = routes.map((r) => ({ ...r, stops: byRoute.get(r.id) || [] }));
        const found = findBusRoutes(fullRoutes, nearestOriginStop.id, nearestDestStop.id);
        busInfo = {
          available: found.direct.length > 0 || found.oneTransfer.length > 0,
          nearestOriginStop,
          nearestDestStop,
          direct: found.direct,
          oneTransfer: found.oneTransfer,
          note:
            found.direct.length > 0 || found.oneTransfer.length > 0
              ? `Published bus options from ${nearestOriginStop.name} to ${nearestDestStop.name} (verify live schedule at KSRTC).`
              : found.statusMessage,
        };
      }
    }

    const [accRows] = await pool.query(
      'SELECT id, name, type, price_label, address, lat, lng, contact_number, verification_status FROM accommodations WHERE city_id = ? AND is_active = TRUE',
      [dest.city_id]
    );
    const nearbyAccommodations = accRows
      .map((a) => {
        const d = distanceKm(dest.lat, dest.lng, a.lat, a.lng);
        return { ...a, distance_km: d !== null ? Number(d.toFixed(2)) : null, distance_label: formatDistance(d) };
      })
      .filter((a) => a.distance_km !== null && a.distance_km <= radiusKm)
      .sort((a, b) => a.distance_km - b.distance_km)
      .slice(0, 6);

    const [foodRows] = await pool.query(
      'SELECT id, name, primary_category, address, lat, lng, contact_number, opening_hours, verification_status FROM food_businesses WHERE city_id = ? AND is_active = TRUE',
      [dest.city_id]
    );
    const nearbyFood = foodRows
      .map((f) => {
        const d = distanceKm(dest.lat, dest.lng, f.lat, f.lng);
        return { ...f, distance_km: d !== null ? Number(d.toFixed(2)) : null, distance_label: formatDistance(d) };
      })
      .filter((f) => f.distance_km !== null && f.distance_km <= radiusKm)
      .sort((a, b) => a.distance_km - b.distance_km)
      .slice(0, 6);

    const [placeRows] = await pool.query(
      'SELECT id, name, category, address, lat, lng, note FROM nearby_places WHERE city_id = ?',
      [dest.city_id]
    );
    const nearbyEssentials = placeRows
      .map((p) => {
        const d = distanceKm(dest.lat, dest.lng, p.lat, p.lng);
        return { ...p, distance_km: d !== null ? Number(d.toFixed(2)) : null, distance_label: formatDistance(d) };
      })
      .filter((p) => p.distance_km !== null && p.distance_km <= radiusKm)
      .sort((a, b) => a.distance_km - b.distance_km)
      .slice(0, 6);

    return res.json({
      destination: dest,
      howToReach: buildTravelModes(fromLat, fromLng, dest.lat, dest.lng, busInfo),
      nearbyBusStops: stopsWithDist.slice(0, 4),
      nearbyAccommodations,
      nearbyFood,
      nearbyEssentials,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
