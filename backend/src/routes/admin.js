import { Router } from 'express';
import pool from '../config/db.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(authenticate, requireAdmin);

const VALID_VERIFICATION = ['Verified', 'Needs Verification', 'Sample'];

// ---------------- Accommodations ----------------
router.post('/accommodations', async (req, res, next) => {
  try {
    const {
      cityId = 1,
      name,
      type = 'lodge',
      budgetTier = 'budget',
      priceEstimate = null,
      priceLabel,
      address,
      lat,
      lng,
      contactNumber = null,
      roomTypes = [],
      roomPrices = null,
      amenities = [],
      imageUrl = '',
      sourceUrl = null,
      verificationStatus = 'Needs Verification',
    } = req.body || {};

    if (!name || !address || lat === undefined || lng === undefined) {
      return res.status(400).json({
        error: 'Name, address, latitude, and longitude are required.',
      });
    }

    const numericPrice =
      priceEstimate !== null && priceEstimate !== '' && Number.isFinite(Number(priceEstimate))
        ? Number(priceEstimate)
        : null;
    const label =
      priceLabel ||
      (numericPrice !== null ? `Approx. INR ${numericPrice} / night` : 'Contact property for price');
    const status = VALID_VERIFICATION.includes(verificationStatus)
      ? verificationStatus
      : 'Needs Verification';

    const [result] = await pool.query(
      `INSERT INTO accommodations
       (city_id, name, type, budget_tier, price_per_night_estimate, price_label, address, lat, lng,
        contact_number, room_types, room_prices, amenities, image_url, source_url,
        verification_status, last_verified_date, is_active, is_sample)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURDATE(), TRUE, ?)`,
      [
        Number(cityId),
        name.trim(),
        type,
        budgetTier,
        numericPrice,
        label,
        address.trim(),
        Number(lat),
        Number(lng),
        contactNumber ? String(contactNumber).trim() : null,
        JSON.stringify(Array.isArray(roomTypes) ? roomTypes : []),
        roomPrices ? JSON.stringify(roomPrices) : null,
        JSON.stringify(Array.isArray(amenities) ? amenities : []),
        imageUrl || null,
        sourceUrl || null,
        status,
        status === 'Sample',
      ]
    );

    return res.status(201).json({ id: result.insertId, message: 'Accommodation added.' });
  } catch (err) {
    return next(err);
  }
});

router.patch('/accommodations/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const {
      name,
      type,
      budgetTier,
      priceEstimate,
      priceLabel,
      address,
      contactNumber,
      roomTypes,
      verificationStatus,
      isActive,
    } = req.body || {};

    const fields = [];
    const params = [];

    if (name !== undefined) { fields.push('name = ?'); params.push(name.trim()); }
    if (type !== undefined) { fields.push('type = ?'); params.push(type); }
    if (budgetTier !== undefined) { fields.push('budget_tier = ?'); params.push(budgetTier); }
    if (priceEstimate !== undefined) {
      fields.push('price_per_night_estimate = ?');
      params.push(priceEstimate === null || priceEstimate === '' ? null : Number(priceEstimate));
    }
    if (priceLabel !== undefined) { fields.push('price_label = ?'); params.push(priceLabel); }
    if (address !== undefined) { fields.push('address = ?'); params.push(address.trim()); }
    if (contactNumber !== undefined) {
      fields.push('contact_number = ?');
      params.push(contactNumber ? String(contactNumber).trim() : null);
    }
    if (roomTypes !== undefined) {
      fields.push('room_types = ?');
      params.push(JSON.stringify(Array.isArray(roomTypes) ? roomTypes : []));
    }
    if (verificationStatus !== undefined && VALID_VERIFICATION.includes(verificationStatus)) {
      fields.push('verification_status = ?, last_verified_date = CURDATE(), is_sample = ?');
      params.push(verificationStatus, verificationStatus === 'Sample');
    }
    if (isActive !== undefined) { fields.push('is_active = ?'); params.push(Boolean(isActive)); }

    if (fields.length === 0) {
      return res.status(400).json({ error: 'No fields provided to update.' });
    }

    params.push(id);
    const [result] = await pool.query(
      `UPDATE accommodations SET ${fields.join(', ')} WHERE id = ?`,
      params
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Accommodation not found.' });
    }
    return res.json({ updated: true });
  } catch (err) {
    return next(err);
  }
});

router.delete('/accommodations/:id', async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM accommodations WHERE id = ?', [
      Number(req.params.id),
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Accommodation not found.' });
    }
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
});

// ---------------- Bus Stops ----------------
router.post('/stops', async (req, res, next) => {
  try {
    const {
      cityId = 1,
      name,
      area,
      lat,
      lng,
      isHub = false,
      source = null,
      verificationStatus = 'Needs Verification',
    } = req.body || {};
    if (!name || !area || lat === undefined || lng === undefined) {
      return res.status(400).json({
        error: 'Stop name, area, latitude, and longitude are required.',
      });
    }

    const status = VALID_VERIFICATION.includes(verificationStatus)
      ? verificationStatus
      : 'Needs Verification';

    const [result] = await pool.query(
      `INSERT INTO bus_stops (city_id, name, area, lat, lng, is_hub, source, verification_status, last_verified_date, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURDATE(), TRUE)`,
      [Number(cityId), name.trim(), area.trim(), Number(lat), Number(lng), Boolean(isHub), source, status]
    );

    return res.status(201).json({ id: result.insertId, message: 'Bus stop added.' });
  } catch (err) {
    return next(err);
  }
});

router.patch('/stops/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { name, area, lat, lng, isHub, verificationStatus, isActive } = req.body || {};
    const fields = [];
    const params = [];
    if (name !== undefined) { fields.push('name = ?'); params.push(name.trim()); }
    if (area !== undefined) { fields.push('area = ?'); params.push(area.trim()); }
    if (lat !== undefined) { fields.push('lat = ?'); params.push(Number(lat)); }
    if (lng !== undefined) { fields.push('lng = ?'); params.push(Number(lng)); }
    if (isHub !== undefined) { fields.push('is_hub = ?'); params.push(Boolean(isHub)); }
    if (verificationStatus !== undefined && VALID_VERIFICATION.includes(verificationStatus)) {
      fields.push('verification_status = ?, last_verified_date = CURDATE()');
      params.push(verificationStatus);
    }
    if (isActive !== undefined) { fields.push('is_active = ?'); params.push(Boolean(isActive)); }
    if (fields.length === 0) return res.status(400).json({ error: 'No fields provided.' });

    params.push(id);
    const [result] = await pool.query(`UPDATE bus_stops SET ${fields.join(', ')} WHERE id = ?`, params);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Bus stop not found.' });
    return res.json({ updated: true });
  } catch (err) {
    return next(err);
  }
});

router.delete('/stops/:id', async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM bus_stops WHERE id = ?', [
      Number(req.params.id),
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Bus stop not found.' });
    }
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
});

// ---------------- Bus Routes ----------------
router.post('/routes', async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    const {
      cityId = 1,
      routeNumber,
      routeName,
      frequencyNote = 'Verify schedule locally at KSRTC Tumakuru',
      sampleFareRange = 'Verify fare on board',
      routeSource = null,
      verificationStatus = 'Needs Verification',
      stops = [],
    } = req.body || {};

    if (!routeNumber || !routeName || !Array.isArray(stops) || stops.length < 2) {
      return res.status(400).json({
        error: 'routeNumber, routeName, and at least 2 ordered stops are required.',
      });
    }

    const status = VALID_VERIFICATION.includes(verificationStatus)
      ? verificationStatus
      : 'Needs Verification';

    await conn.beginTransaction();
    const [routeRes] = await conn.query(
      `INSERT INTO bus_routes
       (city_id, route_number, route_name, frequency_note, sample_fare_range, route_source, verification_status, last_verified_date, is_active, is_sample)
       VALUES (?, ?, ?, ?, ?, ?, ?, CURDATE(), TRUE, ?)`,
      [Number(cityId), routeNumber.trim(), routeName.trim(), frequencyNote, sampleFareRange, routeSource, status, status === 'Sample']
    );
    const routeId = routeRes.insertId;

    for (let i = 0; i < stops.length; i++) {
      const s = stops[i];
      await conn.query(
        `INSERT INTO route_stops (route_id, stop_id, stop_order, approx_minutes_from_start)
         VALUES (?, ?, ?, ?)`,
        [routeId, Number(s.stopId), i + 1, s.approxMinutes ?? null]
      );
    }

    await conn.commit();
    return res.status(201).json({ id: routeId, message: 'Bus route created.' });
  } catch (err) {
    await conn.rollback();
    return next(err);
  } finally {
    conn.release();
  }
});

router.patch('/routes/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { routeNumber, routeName, routeSource, verificationStatus, isActive } = req.body || {};
    const fields = [];
    const params = [];

    if (routeNumber !== undefined) { fields.push('route_number = ?'); params.push(routeNumber.trim()); }
    if (routeName !== undefined) { fields.push('route_name = ?'); params.push(routeName.trim()); }
    if (routeSource !== undefined) { fields.push('route_source = ?'); params.push(routeSource); }
    if (verificationStatus !== undefined && VALID_VERIFICATION.includes(verificationStatus)) {
      fields.push('verification_status = ?, last_verified_date = CURDATE(), is_sample = ?');
      params.push(verificationStatus, verificationStatus === 'Sample');
    }
    if (isActive !== undefined) { fields.push('is_active = ?'); params.push(Boolean(isActive)); }

    if (fields.length === 0) return res.status(400).json({ error: 'No fields provided.' });
    params.push(id);
    const [result] = await pool.query(`UPDATE bus_routes SET ${fields.join(', ')} WHERE id = ?`, params);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Bus route not found.' });
    return res.json({ updated: true });
  } catch (err) {
    return next(err);
  }
});

router.delete('/routes/:id', async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM bus_routes WHERE id = ?', [
      Number(req.params.id),
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Bus route not found.' });
    }
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
});

// ---------------- Food Businesses ----------------
router.post('/food-places', async (req, res, next) => {
  try {
    const {
      cityId = 1,
      name,
      primaryCategory = 'Snacks',
      categories = [],
      address,
      lat,
      lng,
      contactNumber = null,
      openingHours = null,
      menuInfo = null,
      sourceUrl = null,
      verificationStatus = 'Needs Verification',
    } = req.body || {};

    if (!name || !address || lat === undefined || lng === undefined) {
      return res.status(400).json({
        error: 'Name, address, latitude, and longitude are required.',
      });
    }

    const status = VALID_VERIFICATION.includes(verificationStatus)
      ? verificationStatus
      : 'Needs Verification';
    const catArray = Array.isArray(categories) && categories.length > 0 ? categories : [primaryCategory];

    const [result] = await pool.query(
      `INSERT INTO food_businesses
       (city_id, name, primary_category, categories, address, lat, lng, contact_number, opening_hours, menu_info, source_url, verification_status, last_verified_date, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURDATE(), TRUE)`,
      [
        Number(cityId),
        name.trim(),
        primaryCategory,
        JSON.stringify(catArray),
        address.trim(),
        Number(lat),
        Number(lng),
        contactNumber ? String(contactNumber).trim() : null,
        openingHours || null,
        menuInfo || null,
        sourceUrl || null,
        status,
      ]
    );

    return res.status(201).json({ id: result.insertId, message: 'Food business added.' });
  } catch (err) {
    return next(err);
  }
});

router.patch('/food-places/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const {
      name,
      primaryCategory,
      categories,
      address,
      contactNumber,
      openingHours,
      menuInfo,
      verificationStatus,
      isActive,
    } = req.body || {};

    const fields = [];
    const params = [];

    if (name !== undefined) { fields.push('name = ?'); params.push(name.trim()); }
    if (primaryCategory !== undefined) { fields.push('primary_category = ?'); params.push(primaryCategory); }
    if (categories !== undefined) { fields.push('categories = ?'); params.push(JSON.stringify(categories)); }
    if (address !== undefined) { fields.push('address = ?'); params.push(address.trim()); }
    if (contactNumber !== undefined) {
      fields.push('contact_number = ?');
      params.push(contactNumber ? String(contactNumber).trim() : null);
    }
    if (openingHours !== undefined) { fields.push('opening_hours = ?'); params.push(openingHours || null); }
    if (menuInfo !== undefined) { fields.push('menu_info = ?'); params.push(menuInfo || null); }
    if (verificationStatus !== undefined && VALID_VERIFICATION.includes(verificationStatus)) {
      fields.push('verification_status = ?, last_verified_date = CURDATE()');
      params.push(verificationStatus);
    }
    if (isActive !== undefined) { fields.push('is_active = ?'); params.push(Boolean(isActive)); }

    if (fields.length === 0) return res.status(400).json({ error: 'No fields provided.' });
    params.push(id);
    const [result] = await pool.query(`UPDATE food_businesses SET ${fields.join(', ')} WHERE id = ?`, params);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Food business not found.' });
    return res.json({ updated: true });
  } catch (err) {
    return next(err);
  }
});

router.delete('/food-places/:id', async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM food_businesses WHERE id = ?', [
      Number(req.params.id),
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Food business not found.' });
    }
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
});

// ---------------- Destinations ----------------
router.post('/destinations', async (req, res, next) => {
  try {
    const {
      cityId = 1,
      name,
      locality,
      district = 'Tumakuru',
      scope = 'City',
      lat,
      lng,
      imageUrl = '',
      description = '',
      history = '',
      openingHours = null,
      entryFee = null,
      sourceUrl = null,
      verificationStatus = 'Needs Verification',
    } = req.body || {};

    if (!name || !locality || lat === undefined || lng === undefined) {
      return res.status(400).json({
        error: 'Name, locality, latitude, and longitude are required.',
      });
    }

    const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${Date.now().toString().slice(-4)}`;
    const status = VALID_VERIFICATION.includes(verificationStatus)
      ? verificationStatus
      : 'Needs Verification';

    const [result] = await pool.query(
      `INSERT INTO destinations
       (city_id, name, slug, locality, district, scope, lat, lng, image_url, description, history, opening_hours, entry_fee, source_url, verification_status, last_verified_date, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURDATE(), TRUE)`,
      [
        Number(cityId),
        name.trim(),
        slug,
        locality.trim(),
        district.trim(),
        scope === 'Outside City' ? 'Outside City' : 'City',
        Number(lat),
        Number(lng),
        imageUrl || null,
        description || null,
        history || null,
        openingHours || null,
        entryFee || null,
        sourceUrl || null,
        status,
      ]
    );

    return res.status(201).json({ id: result.insertId, slug, message: 'Destination added.' });
  } catch (err) {
    return next(err);
  }
});

router.patch('/destinations/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const {
      name,
      locality,
      imageUrl,
      imageSource,
      openingHours,
      entryFee,
      verificationStatus,
      isActive,
    } = req.body || {};
    const fields = [];
    const params = [];

    if (name !== undefined) { fields.push('name = ?'); params.push(name.trim()); }
    if (locality !== undefined) { fields.push('locality = ?'); params.push(locality.trim()); }
    if (imageUrl !== undefined) { fields.push('image_url = ?'); params.push(imageUrl || null); }
    if (imageSource !== undefined) { fields.push('image_source = ?'); params.push(imageSource || null); }
    if (openingHours !== undefined) { fields.push('opening_hours = ?'); params.push(openingHours || null); }
    if (entryFee !== undefined) { fields.push('entry_fee = ?'); params.push(entryFee || null); }
    if (verificationStatus !== undefined && VALID_VERIFICATION.includes(verificationStatus)) {
      fields.push('verification_status = ?, last_verified_date = CURDATE()');
      params.push(verificationStatus);
    }
    if (isActive !== undefined) {
      fields.push('is_active = ?');
      params.push(Boolean(isActive));
    }
    if (fields.length === 0) return res.status(400).json({ error: 'No fields provided.' });
    params.push(id);
    const [result] = await pool.query(`UPDATE destinations SET ${fields.join(', ')} WHERE id = ?`, params);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Destination not found.' });
    return res.json({ updated: true });
  } catch (err) {
    return next(err);
  }
});

router.delete('/destinations/:id', async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM destinations WHERE id = ?', [Number(req.params.id)]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Destination not found.' });
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
});

// ---------------- Shopping & Entertainment ----------------
router.post('/shopping', async (req, res, next) => {
  try {
    const {
      cityId = 1,
      name,
      category = 'Shopping Mall',
      address,
      lat,
      lng,
      highlights = null,
      verificationStatus = 'Needs Verification',
    } = req.body || {};

    if (!name || !address || lat === undefined || lng === undefined) {
      return res.status(400).json({ error: 'Name, address, lat, and lng are required.' });
    }
    const status = VALID_VERIFICATION.includes(verificationStatus)
      ? verificationStatus
      : 'Needs Verification';

    const [result] = await pool.query(
      `INSERT INTO shopping_entertainment
       (city_id, name, category, address, lat, lng, highlights, verification_status, last_verified_date, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURDATE(), TRUE)`,
      [Number(cityId), name.trim(), category, address.trim(), Number(lat), Number(lng), highlights, status]
    );
    return res.status(201).json({ id: result.insertId, message: 'Shopping/Entertainment place added.' });
  } catch (err) {
    return next(err);
  }
});

router.patch('/shopping/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { verificationStatus, isActive } = req.body || {};
    const fields = [];
    const params = [];
    if (verificationStatus !== undefined && VALID_VERIFICATION.includes(verificationStatus)) {
      fields.push('verification_status = ?, last_verified_date = CURDATE()');
      params.push(verificationStatus);
    }
    if (isActive !== undefined) {
      fields.push('is_active = ?');
      params.push(Boolean(isActive));
    }
    if (fields.length === 0) return res.status(400).json({ error: 'No fields provided.' });
    params.push(id);
    const [result] = await pool.query(`UPDATE shopping_entertainment SET ${fields.join(', ')} WHERE id = ?`, params);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Place not found.' });
    return res.json({ updated: true });
  } catch (err) {
    return next(err);
  }
});

router.delete('/shopping/:id', async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM shopping_entertainment WHERE id = ?', [Number(req.params.id)]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Place not found.' });
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
});

// ---------------- Users ----------------
router.get('/users', async (_req, res, next) => {
  try {
    const [users] = await pool.query(
      'SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC'
    );
    return res.json({ users });
  } catch (err) {
    return next(err);
  }
});

router.patch('/users/:id/role', async (req, res, next) => {
  try {
    const { role } = req.body || {};
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Role must be user or admin.' });
    }
    if (Number(req.params.id) === req.user.id && role !== 'admin') {
      return res.status(400).json({ error: 'You cannot demote yourself.' });
    }
    const [result] = await pool.query('UPDATE users SET role = ? WHERE id = ?', [
      role,
      Number(req.params.id),
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }
    return res.json({ updated: true });
  } catch (err) {
    return next(err);
  }
});

export default router;
