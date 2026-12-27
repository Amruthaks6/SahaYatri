import { Router } from 'express';
import pool from '../config/db.js';
import { distanceKm, formatDistance } from '../utils/geo.js';
import { buildTravelModes } from './destinations.js';
import { findBusRoutes } from '../services/routeFinder.js';

const router = Router();

async function searchNominatim(query) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2500);
  try {
    const url =
      'https://nominatim.openstreetmap.org/search?' +
      new URLSearchParams({
        format: 'json',
        q: `${query}, Tumakuru, Karnataka, India`,
        limit: '5',
        addressdetails: '1',
      }).toString();

    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'SahaYatriTravelApp/1.0' },
    });
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data)) return [];
    return data.map((item) => {
      const shortName = item.name || item.display_name.split(',')[0];
      const addr = item.display_name;
      const cat = item.type || item.class || 'Place';
      const qs = new URLSearchParams({
        name: shortName,
        lat: String(item.lat),
        lng: String(item.lon),
        address: addr,
        category: cat,
      }).toString();
      return {
        id: `osm-${item.place_id}`,
        kind: 'external',
        name: shortName,
        subtitle: `${cat.replace(/_/g, ' ')} · ${addr}`,
        lat: Number(item.lat),
        lng: Number(item.lon),
        distance_label: null,
        verification_status: 'Needs Verification',
        url: `/place/osm/view?${qs}`,
      };
    });
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

router.get('/', async (req, res, next) => {
  try {
    const { q = '', cityId = 1, lat, lng, includeExternal = 'true' } = req.query;
    const term = q.trim();
    if (!term) {
      return res.json({ results: [] });
    }
    const pattern = `%${term}%`;
    const cId = Number(cityId);
    const hasRef =
      lat !== undefined &&
      lng !== undefined &&
      Number.isFinite(Number(lat)) &&
      Number.isFinite(Number(lng));

    const [destinations] = await pool.query(
      `SELECT id, name, slug, locality, scope, lat, lng, image_url, verification_status
       FROM destinations
       WHERE city_id = ? AND is_active = TRUE
         AND (name LIKE ? OR locality LIKE ? OR CAST(aliases AS CHAR) LIKE ?)
       LIMIT 8`,
      [cId, pattern, pattern, pattern]
    );

    const [stops] = await pool.query(
      `SELECT id, name, area, lat, lng, is_hub, verification_status
       FROM bus_stops
       WHERE city_id = ? AND is_active = TRUE
         AND (name LIKE ? OR area LIKE ? OR CAST(aliases AS CHAR) LIKE ?)
       LIMIT 6`,
      [cId, pattern, pattern, pattern]
    );

    const [accommodations] = await pool.query(
      `SELECT id, name, type, address, lat, lng, price_label, verification_status
       FROM accommodations
       WHERE city_id = ? AND is_active = TRUE
         AND (name LIKE ? OR address LIKE ?)
       LIMIT 6`,
      [cId, pattern, pattern]
    );

    const [food] = await pool.query(
      `SELECT id, name, primary_category, address, lat, lng, verification_status
       FROM food_businesses
       WHERE city_id = ? AND is_active = TRUE
         AND (name LIKE ? OR address LIKE ? OR primary_category LIKE ?)
       LIMIT 6`,
      [cId, pattern, pattern, pattern]
    );

    const [essentials] = await pool.query(
      `SELECT id, name, category, address, lat, lng, is_sample
       FROM nearby_places
       WHERE city_id = ?
         AND (name LIKE ? OR address LIKE ? OR category LIKE ?)
       LIMIT 5`,
      [cId, pattern, pattern, pattern]
    );

    const [shopping] = await pool.query(
      `SELECT id, name, category, address, lat, lng, verification_status
       FROM shopping_entertainment
       WHERE city_id = ? AND is_active = TRUE
         AND (name LIKE ? OR address LIKE ? OR category LIKE ?)
       LIMIT 6`,
      [cId, pattern, pattern, pattern]
    );

    const mapItem = (row, kind, subtitle, url, status) => {
      const d = hasRef ? distanceKm(lat, lng, row.lat, row.lng) : null;
      return {
        id: row.id,
        kind,
        name: row.name,
        subtitle,
        image_url: row.image_url || null,
        lat: Number(row.lat),
        lng: Number(row.lng),
        distance_label: formatDistance(d),
        verification_status: status || row.verification_status || 'Verified',
        url,
      };
    };

    let results = [
      ...destinations.map((d) =>
        mapItem(d, 'destination', `${d.locality} · ${d.scope}`, `/destination/${d.slug}`)
      ),
      ...stops.map((s) =>
        mapItem(s, 'stop', `Locality / Bus Stop · ${s.area}`, `/place/stop/${s.id}`)
      ),
      ...accommodations.map((a) =>
        mapItem(a, 'accommodation', `${a.type} · ${a.price_label}`, `/place/accommodation/${a.id}`)
      ),
      ...food.map((f) =>
        mapItem(f, 'food', `${f.primary_category} · ${f.address}`, `/place/food/${f.id}`)
      ),
      ...shopping.map((sh) =>
        mapItem(sh, 'shopping', `${sh.category} · ${sh.address}`, `/place/shopping/${sh.id}`)
      ),
      ...essentials.map((e) =>
        mapItem(
          e,
          'essential',
          `${e.category.replace('_', ' ')} · ${e.address}`,
          `/place/essential/${e.id}`,
          e.is_sample ? 'Sample' : 'Verified'
        )
      ),
    ];

    if (includeExternal === 'true' && term.length >= 3 && results.length < 6) {
      const osmResults = await searchNominatim(term);
      const existingNames = new Set(results.map((r) => r.name.toLowerCase()));
      for (const ext of osmResults) {
        if (!existingNames.has(ext.name.toLowerCase())) {
          results.push(ext);
        }
      }
    }

    return res.json({ results });
  } catch (err) {
    return next(err);
  }
});

async function buildPlaceContext(cityId, placeLat, placeLng, fromLat, fromLng, radiusKm, fixedStopId = null) {
  const [stops] = await pool.query(
    'SELECT id, name, area, lat, lng, is_hub FROM bus_stops WHERE city_id = ? AND is_active = TRUE',
    [cityId]
  );
  const stopsWithDist = stops
    .map((s) => ({
      ...s,
      distance_km: Number((distanceKm(placeLat, placeLng, s.lat, s.lng) ?? 999).toFixed(2)),
    }))
    .sort((a, b) => a.distance_km - b.distance_km);

  const nearestDestStop = fixedStopId
    ? stopsWithDist.find((s) => s.id === fixedStopId) || stopsWithDist[0]
    : stopsWithDist[0];
  const nearestOriginStop = stops
    .map((s) => ({
      ...s,
      distance_km: distanceKm(fromLat, fromLng, s.lat, s.lng) ?? 999,
    }))
    .sort((a, b) => a.distance_km - b.distance_km)[0];

  let busInfo = { available: false, nearestOriginStop, nearestDestStop, direct: [], oneTransfer: [] };
  if (nearestOriginStop && nearestDestStop && nearestOriginStop.id !== nearestDestStop.id) {
    const [routes] = await pool.query(
      'SELECT id, route_number, route_name, frequency_note, route_source, verification_status, is_active FROM bus_routes WHERE city_id = ? AND is_active = TRUE',
      [cityId]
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
      const found = findBusRoutes(
        routes.map((r) => ({ ...r, stops: byRoute.get(r.id) || [] })),
        nearestOriginStop.id,
        nearestDestStop.id
      );
      busInfo = {
        available: found.direct.length > 0 || found.oneTransfer.length > 0,
        nearestOriginStop,
        nearestDestStop,
        direct: found.direct,
        oneTransfer: found.oneTransfer,
        note: found.statusMessage || `Bus options from ${nearestOriginStop.name} to ${nearestDestStop.name}`,
      };
    }
  }

  const [accRows] = await pool.query(
    'SELECT id, name, type, price_label, address, lat, lng, contact_number, verification_status FROM accommodations WHERE city_id = ? AND is_active = TRUE',
    [cityId]
  );
  const nearbyAccommodations = accRows
    .map((a) => {
      const d = distanceKm(placeLat, placeLng, a.lat, a.lng);
      return { ...a, distance_km: d !== null ? Number(d.toFixed(2)) : null, distance_label: formatDistance(d) };
    })
    .filter((a) => a.distance_km !== null && a.distance_km <= radiusKm)
    .sort((a, b) => a.distance_km - b.distance_km)
    .slice(0, 6);

  const [foodRows] = await pool.query(
    'SELECT id, name, primary_category, address, lat, lng, contact_number, opening_hours, verification_status FROM food_businesses WHERE city_id = ? AND is_active = TRUE',
    [cityId]
  );
  const nearbyFood = foodRows
    .map((f) => {
      const d = distanceKm(placeLat, placeLng, f.lat, f.lng);
      return { ...f, distance_km: d !== null ? Number(d.toFixed(2)) : null, distance_label: formatDistance(d) };
    })
    .filter((f) => f.distance_km !== null && f.distance_km <= radiusKm)
    .sort((a, b) => a.distance_km - b.distance_km)
    .slice(0, 6);

  return {
    howToReach: buildTravelModes(fromLat, fromLng, placeLat, placeLng, busInfo),
    nearbyBusStops: stopsWithDist.slice(0, 4),
    nearbyAccommodations,
    nearbyFood,
  };
}

router.get('/osm-place', async (req, res, next) => {
  try {
    const { name, lat, lng, address = 'Tumakuru, Karnataka', category = 'Place' } = req.query;
    if (!name || !lat || !lng) {
      return res.status(400).json({ error: 'name, lat, and lng are required.' });
    }
    const fromLat = Number(req.query.fromLat || 13.3409);
    const fromLng = Number(req.query.fromLng || 77.1010);
    const radiusKm = Number(req.query.radiusKm || 3);

    const place = {
      id: 'osm',
      city_id: 1,
      kind: 'external',
      name,
      subtitle: `${category.replace(/_/g, ' ')} · OpenStreetMap`,
      address,
      lat: Number(lat),
      lng: Number(lng),
      verification_status: 'Needs Verification',
      description:
        'This place was located via OpenStreetMap geocoding. Detailed local SahaYatri curation is not yet available, but you can view its map coordinates, How to Reach directions, and nearby curated stays and food places below.',
    };

    const ctx = await buildPlaceContext(1, place.lat, place.lng, fromLat, fromLng, radiusKm);
    return res.json({ place, ...ctx });
  } catch (err) {
    return next(err);
  }
});

router.get('/place/:type/:id', async (req, res, next) => {
  try {
    const { type, id } = req.params;
    const itemId = Number(id);
    const fromLat = Number(req.query.fromLat || 13.3409);
    const fromLng = Number(req.query.fromLng || 77.1010);
    const radiusKm = Number(req.query.radiusKm || 3);

    let place = null;
    if (type === 'stop') {
      const [rows] = await pool.query('SELECT * FROM bus_stops WHERE id = ?', [itemId]);
      if (rows[0]) {
        place = { ...rows[0], kind: 'stop', subtitle: 'Locality & Bus Stop', address: rows[0].area };
      }
    } else if (type === 'accommodation') {
      const [rows] = await pool.query('SELECT * FROM accommodations WHERE id = ?', [itemId]);
      if (rows[0]) place = { ...rows[0], kind: 'accommodation', subtitle: rows[0].type };
    } else if (type === 'food') {
      const [rows] = await pool.query('SELECT * FROM food_businesses WHERE id = ?', [itemId]);
      if (rows[0]) place = { ...rows[0], kind: 'food', subtitle: rows[0].primary_category };
    } else if (type === 'shopping') {
      const [rows] = await pool.query('SELECT * FROM shopping_entertainment WHERE id = ?', [itemId]);
      if (rows[0]) place = { ...rows[0], kind: 'shopping', subtitle: rows[0].category };
    } else if (type === 'essential') {
      const [rows] = await pool.query('SELECT * FROM nearby_places WHERE id = ?', [itemId]);
      if (rows[0]) {
        place = {
          ...rows[0],
          kind: 'essential',
          subtitle: rows[0].category.replace('_', ' '),
          verification_status: rows[0].is_sample ? 'Sample' : 'Verified',
        };
      }
    }

    if (!place) {
      return res.status(404).json({ error: 'Location not found.' });
    }

    const ctx = await buildPlaceContext(
      place.city_id || 1,
      Number(place.lat),
      Number(place.lng),
      fromLat,
      fromLng,
      radiusKm,
      type === 'stop' ? itemId : null
    );
    return res.json({ place, ...ctx });
  } catch (err) {
    return next(err);
  }
});

export default router;
