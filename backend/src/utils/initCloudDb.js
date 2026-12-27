/**
 * One-command cloud MySQL initializer for SahaYatri.
 * Usage: Set DATABASE_URL (or DB_HOST/DB_USER/DB_PASSWORD/DB_NAME/DB_SSL) and run:
 *   node src/utils/initCloudDb.js
 * Safe & non-destructive: preserves existing users, saved_trips, and records.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbRoot = path.resolve(__dirname, '../../../database');

async function run() {
  const connectionUrl = process.env.DATABASE_URL || process.env.MYSQL_URL;
  const ssl =
    process.env.DB_SSL === 'true' || process.env.DB_SSL === '1'
      ? { rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false' }
      : undefined;

  let conn;
  if (connectionUrl) {
    const parsed = new URL(connectionUrl);
    conn = await mysql.createConnection({
      host: parsed.hostname,
      port: Number(parsed.port || 3306),
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      database: parsed.pathname.replace(/^\//, ''),
      ...(ssl || parsed.searchParams.get('ssl-mode') === 'REQUIRED'
        ? { ssl: ssl || { rejectUnauthorized: false } }
        : {}),
      multipleStatements: true,
    });
  } else {
    conn = await mysql.createConnection({
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'sahayatri_db',
      ...(ssl ? { ssl } : {}),
      multipleStatements: true,
    });
  }

  try {
    const files = [
      'schema.sql',
      'migrations/002_destinations_and_search.sql',
      'seed.sql',
      'seed_tumakuru_expansion.sql',
      'seed_fixes_v2.sql',
      'migrations/004_shopping_and_places.sql',
      'seed_places_v3.sql',
      'seed_images_v4.sql',
      'seed_images_v5.sql',
    ];

    for (const rel of files) {
      let sql = fs.readFileSync(path.join(dbRoot, rel), 'utf8');
      // Strip CREATE DATABASE / USE sahayatri_db for managed cloud DBs with custom DB names
      sql = sql.replace(/CREATE DATABASE IF NOT EXISTS[\s\S]*?;/gi, '');
      sql = sql.replace(/USE\s+sahayatri_db\s*;/gi, '');
      await conn.query(sql);
      console.log('Applied:', rel);
    }

    console.log('Cloud MySQL initialization & Tumakuru seed complete!');
  } finally {
    await conn.end();
  }
}

run().catch((err) => {
  console.error('Cloud DB init failed:', err);
  process.exit(1);
});
