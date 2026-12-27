import test from 'node:test';
import assert from 'node:assert/strict';
import pool from '../src/config/db.js';
import { handler } from '../../netlify/functions/api.mjs';

test('Netlify Function handler routes /.netlify/functions/api/health and /api/health', async () => {
  const originalQuery = pool.query.bind(pool);
  pool.query = async () => [[{ 1: 1 }], []];

  try {
    const res1 = await handler(
      {
        httpMethod: 'GET',
        path: '/.netlify/functions/api/health',
        headers: { host: 'sahaya3.netlify.app', origin: 'https://sahaya3.netlify.app' },
        queryStringParameters: {},
        body: null,
        isBase64Encoded: false,
      },
      {}
    );
    assert.equal(res1.statusCode, 200);
    const body1 = JSON.parse(res1.body);
    assert.equal(body1.status, 'ok');
    assert.equal(body1.database, 'connected');
    assert.equal(res1.headers['access-control-allow-origin'], 'https://sahaya3.netlify.app');

    const res2 = await handler(
      {
        httpMethod: 'GET',
        path: '/api/health',
        headers: { host: 'sahaya3.netlify.app' },
        queryStringParameters: {},
        body: null,
        isBase64Encoded: false,
      },
      {}
    );
    assert.equal(res2.statusCode, 200);
    const body2 = JSON.parse(res2.body);
    assert.equal(body2.status, 'ok');
  } finally {
    pool.query = originalQuery;
  }
});
