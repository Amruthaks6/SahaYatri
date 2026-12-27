/**
 * Cloud MySQL / TiDB Cloud Starter initializer for SahaYatri.
 * Usage:
 *   Set DATABASE_URL (e.g. mysql://user:pass@gateway01...tidbcloud.com:4000/sahayatri_db)
 *   and run: node src/utils/initCloudDb.js
 *
 * Safety guarantees:
 * - Refuses to run against localhost / 127.0.0.1 so local MySQL is never modified.
 * - Never drops or truncates tables.
 * - Uses CREATE TABLE IF NOT EXISTS, idempotent column checks, and ON DUPLICATE KEY UPDATE.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../.env') });

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbRoot = path.resolve(__dirname, '../../../database');

async function addColumnIfMissing(conn, dbName, table, column, definition) {
  const [rows] = await conn.query(
    `SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [dbName, table, column]
  );
  if (rows.length === 0) {
    await conn.query(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
    console.log(`Added column ${table}.${column}`);
  }
}

async function run() {
  const connectionUrl = process.env.DATABASE_URL || process.env.MYSQL_URL;
  if (!connectionUrl && (!process.env.DB_HOST || ['127.0.0.1', 'localhost'].includes(process.env.DB_HOST))) {
    throw new Error(
      'Safety guard: DATABASE_URL (or a non-local DB_HOST) must be set. Local MySQL will not be modified.'
    );
  }

  let host;
  let port;
  let user;
  let password;
  let targetDb;
  let ssl;

  if (connectionUrl) {
    const parsed = new URL(connectionUrl);
    host = parsed.hostname;
    if (['127.0.0.1', 'localhost'].includes(host)) {
      throw new Error('Safety guard: Refusing to run initCloudDb against localhost.');
    }
    port = Number(parsed.port || 4000);
    user = decodeURIComponent(parsed.username);
    password = decodeURIComponent(parsed.password);
    targetDb = parsed.pathname.replace(/^\//, '') || 'sahayatri_db';

    const needsTls =
      host.includes('tidbcloud.com') ||
      process.env.DB_SSL === 'true' ||
      process.env.DB_SSL === '1' ||
      parsed.searchParams.get('ssl-mode') === 'REQUIRED' ||
      parsed.searchParams.has('ssl');

    ssl = needsTls
      ? {
          minVersion: 'TLSv1.2',
          rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false',
        }
      : undefined;
  } else {
    host = process.env.DB_HOST;
    port = Number(process.env.DB_PORT || 3306);
    user = process.env.DB_USER;
    password = process.env.DB_PASSWORD || '';
    targetDb = process.env.DB_NAME || 'sahayatri_db';
    const needsTls =
      host.includes('tidbcloud.com') ||
      process.env.DB_SSL === 'true' ||
      process.env.DB_SSL === '1';
    ssl = needsTls
      ? {
          minVersion: 'TLSv1.2',
          rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false',
        }
      : undefined;
  }

  // Connect without database first so we can ensure targetDb exists on TiDB Cloud
  const conn = await mysql.createConnection({
    host,
    port,
    user,
    password,
    ...(ssl ? { ssl } : {}),
    multipleStatements: true,
  });

  try {
    await conn.query(
      `CREATE DATABASE IF NOT EXISTS \`${targetDb}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await conn.query(`USE \`${targetDb}\``);
    console.log(`Connected to ${host}:${port} using database "${targetDb}" (TLS: ${ssl ? 'enabled' : 'disabled'})`);

    const schemaFiles = [
      'schema.sql',
      'migrations/002_destinations_and_search.sql',
      'migrations/004_shopping_and_places.sql',
    ];

    for (const rel of schemaFiles) {
      let sql = fs.readFileSync(path.join(dbRoot, rel), 'utf8');
      sql = sql.replace(/CREATE DATABASE IF NOT EXISTS[\s\S]*?;/gi, '');
      sql = sql.replace(/USE\s+sahayatri_db\s*;/gi, '');
      await conn.query(sql);
      console.log('Schema applied:', rel);
    }

    // Ensure columns added in incremental migrations exist
    await addColumnIfMissing(conn, targetDb, 'bus_stops', 'aliases', 'JSON NULL');
    await addColumnIfMissing(conn, targetDb, 'bus_routes', 'direction', 'VARCHAR(80) NULL');
    await addColumnIfMissing(conn, targetDb, 'destinations', 'image_source', 'VARCHAR(500) NULL');
    await addColumnIfMissing(conn, targetDb, 'accommodations', 'image_source', 'VARCHAR(500) NULL');

    // Check if data already exists before seeding to avoid overwriting existing records
    const [[{ destCount }]] = await conn.query('SELECT COUNT(*) AS destCount FROM destinations');
    const [[{ stopCount }]] = await conn.query('SELECT COUNT(*) AS stopCount FROM bus_stops');

    if (destCount > 0 && stopCount > 0) {
      console.log(
        `Database already has ${stopCount} bus stops and ${destCount} destinations. Skipping destructive seed overwrites.`
      );
      return;
    }

    const seedFiles = [
      'seed.sql',
      'seed_tumakuru_expansion.sql',
      'seed_fixes_v2.sql',
      'seed_places_v3.sql',
      'seed_images_v4.sql',
      'seed_images_v5.sql',
    ];

    for (const rel of seedFiles) {
      let sql = fs.readFileSync(path.join(dbRoot, rel), 'utf8');
      sql = sql.replace(/CREATE DATABASE IF NOT EXISTS[\s\S]*?;/gi, '');
      sql = sql.replace(/USE\s+sahayatri_db\s*;/gi, '');
      await conn.query(sql);
      console.log('Seed applied:', rel);
    }

    const tables = [
      'cities',
      'users',
      'bus_stops',
      'bus_routes',
      'route_stops',
      'accommodations',
      'food_businesses',
      'destinations',
      'shopping_entertainment',
      'nearby_places',
      'saved_trips',
    ];
    console.log('\n--- Cloud Database Table Counts ---');
    for (const t of tables) {
      const [[{ cnt }]] = await conn.query(`SELECT COUNT(*) AS cnt FROM \`${t}\``);
      console.log(`  ${t}: ${cnt}`);
    }
    console.log('Cloud database initialization & Tumakuru seed complete!');
  } finally {
    await conn.end();
  }
}

run().catch((err) => {
  console.error('Cloud DB init failed:', err.message);
  process.exit(1);
});
