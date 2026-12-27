import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbName = process.env.DB_NAME || 'sahayatri_db';

async function columnExists(conn, table, column) {
  const [rows] = await conn.query(
    `SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [dbName, table, column]
  );
  return rows.length > 0;
}

async function addColumnIfMissing(conn, table, column, definition) {
  if (!(await columnExists(conn, table, column))) {
    await conn.query(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
    console.log(`Added column ${table}.${column}`);
  }
}

async function run() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: dbName,
    multipleStatements: true,
  });

  try {
    // Migration 001 columns (idempotent)
    await addColumnIfMissing(conn, 'bus_stops', 'source', 'VARCHAR(255) NULL');
    await addColumnIfMissing(conn, 'bus_stops', 'aliases', 'JSON NULL');
    await addColumnIfMissing(
      conn,
      'bus_stops',
      'verification_status',
      "ENUM('Verified', 'Needs Verification', 'Sample') NOT NULL DEFAULT 'Verified'"
    );
    await addColumnIfMissing(conn, 'bus_stops', 'last_verified_date', 'DATE NULL');
    await addColumnIfMissing(conn, 'bus_stops', 'is_active', 'BOOLEAN NOT NULL DEFAULT TRUE');

    // Migration 002: destinations + expanded enums
    const mig2Path = path.resolve(__dirname, '../../../database/migrations/002_destinations_and_search.sql');
    const mig2Sql = fs.readFileSync(mig2Path, 'utf8');
    await conn.query(mig2Sql);

    // Migration 003 columns (idempotent)
    await addColumnIfMissing(conn, 'destinations', 'image_source', 'VARCHAR(500) NULL');
    await addColumnIfMissing(conn, 'accommodations', 'image_source', 'VARCHAR(500) NULL');
    await addColumnIfMissing(conn, 'bus_routes', 'direction', 'VARCHAR(80) NULL');

    // Migration 004: shopping_entertainment
    const mig4Path = path.resolve(__dirname, '../../../database/migrations/004_shopping_and_places.sql');
    const mig4Sql = fs.readFileSync(mig4Path, 'utf8');
    await conn.query(mig4Sql);

    // Seed fixes v2 + v3
    const fix2Path = path.resolve(__dirname, '../../../database/seed_fixes_v2.sql');
    const fix2Sql = fs.readFileSync(fix2Path, 'utf8');
    await conn.query(fix2Sql);

    const v3Path = path.resolve(__dirname, '../../../database/seed_places_v3.sql');
    const v3Sql = fs.readFileSync(v3Path, 'utf8');
    await conn.query(v3Sql);

    console.log('Migrations 001-004 and seed_places_v3.sql executed successfully!');
  } finally {
    await conn.end();
  }
}

run().catch((err) => {
  console.error('Migration/Seed error:', err);
  process.exit(1);
});
