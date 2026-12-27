import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import bcrypt from 'bcryptjs';
import app from '../src/app.js';
import pool from '../src/config/db.js';
import { signToken } from '../src/middleware/auth.js';

let server;
let baseUrl;

test.before(async () => {
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

test('GET /api/health returns 200 OK', async (t) => {
  t.mock.method(pool, 'query', async () => [[{ 1: 1 }]]);
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.database, 'connected');
});

test('POST /api/auth/register and login work with bcrypt & JWT', async (t) => {
  const passwordHash = await bcrypt.hash('Secret123', 10);
  t.mock.method(pool, 'query', async (sql) => {
    if (sql.includes('SELECT id FROM users')) return [[]];
    if (sql.includes('INSERT INTO users')) return [{ insertId: 99 }];
    if (sql.includes('SELECT id, name, email, password_hash, role FROM users')) {
      return [[{ id: 99, name: 'Test User', email: 'test@sahayatri.in', password_hash: passwordHash, role: 'user' }]];
    }
    return [[]];
  });

  const regRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Test User', email: 'test@sahayatri.in', password: 'Secret123' }),
  });
  assert.equal(regRes.status, 201);

  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'test@sahayatri.in', password: 'Secret123' }),
  });
  assert.equal(loginRes.status, 200);
});

test('GET /api/accommodations supports priceRange filters, distance sorting, and missing price/contact', async (t) => {
  let capturedSql = '';
  t.mock.method(pool, 'query', async (sql) => {
    capturedSql = sql;
    return [[
      {
        id: 2,
        name: 'Indraprastha Dormitory Lodge',
        type: 'dormitory',
        price_per_night_estimate: null,
        price_label: 'Contact property for price',
        contact_number: null,
        lat: 13.3408,
        lng: 77.1011,
        room_types: '["Dormitory"]',
        amenities: '["Budget Dormitory Beds"]',
      },
    ]];
  });

  const res = await fetch(
    `${baseUrl}/api/accommodations?cityId=1&priceRange=700_1000&lat=13.3409&lng=77.1010&sort=distance`
  );
  assert.equal(res.status, 200);
  assert.ok(capturedSql.includes('price_per_night_estimate > 700 AND price_per_night_estimate <= 1000'));
  const body = await res.json();
  assert.equal(body.accommodations[0].price_label, 'Contact property for price');
  assert.equal(body.accommodations[0].contact_number, null);
  assert.ok(body.accommodations[0].distance_km !== null);
});

test('GET /api/food-places filters by category and radiusKm from coordinates', async (t) => {
  t.mock.method(pool, 'query', async () => [[
    {
      id: 1,
      name: 'Near SSIT Cafe',
      primary_category: 'Snacks',
      categories: '["Snacks","Chats"]',
      address: 'Maralur',
      lat: 13.3210,
      lng: 77.0930,
      contact_number: null,
      opening_hours: null,
      verification_status: 'Verified',
    },
    {
      id: 2,
      name: 'Far Kyathsandra Idli',
      primary_category: 'Vegetarian',
      categories: '["Vegetarian"]',
      address: 'Kyathsandra',
      lat: 13.3098,
      lng: 77.1489,
      contact_number: '+91 99640 96327',
      opening_hours: '6:00 AM - 10:30 PM',
      verification_status: 'Verified',
    },
  ]]);

  // 2 km radius from SSIT Main Gate (13.3206, 77.0927) should include Near SSIT Cafe and exclude Kyathsandra (~6.2 km)
  const res = await fetch(
    `${baseUrl}/api/food-places?cityId=1&categories=Snacks,Vegetarian&radiusKm=2&lat=13.3206&lng=77.0927`
  );
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.places.length, 1);
  assert.equal(body.places[0].name, 'Near SSIT Cafe');
});

test('Protected /api/trips supports saving food_place and deleting', async (t) => {
  t.mock.method(pool, 'query', async (sql) => {
    if (sql.includes('INSERT INTO saved_trips')) return [{ insertId: 15 }];
    if (sql.includes('DELETE FROM saved_trips')) return [{ affectedRows: 1 }];
    return [[]];
  });

  const token = signToken({ id: 2, email: 'traveller@sahayatri.in', role: 'user', name: 'Demo' });
  const postRes = await fetch(`${baseUrl}/api/trips`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ cityId: 1, title: 'Pavithra Idli', itemType: 'food_place', itemId: 1 }),
  });
  assert.equal(postRes.status, 201);

  const delRes = await fetch(`${baseUrl}/api/trips/15`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(delRes.status, 200);
});

test('Admin routes enforce admin role and allow verifying food_places', async (t) => {
  const userToken = signToken({ id: 2, email: 'u@test.com', role: 'user', name: 'User' });
  const adminToken = signToken({ id: 1, email: 'a@test.com', role: 'admin', name: 'Admin' });

  const forbidden = await fetch(`${baseUrl}/api/admin/food-places/1`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
    body: JSON.stringify({ verificationStatus: 'Verified' }),
  });
  assert.equal(forbidden.status, 403);

  t.mock.method(pool, 'query', async () => [{ affectedRows: 1 }]);
  const ok = await fetch(`${baseUrl}/api/admin/food-places/1`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ verificationStatus: 'Verified' }),
  });
  assert.equal(ok.status, 200);
});
