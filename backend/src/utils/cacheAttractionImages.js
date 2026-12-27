import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import pool from '../config/db.js';

dotenv.config();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, '../../../frontend/public/images/attractions');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function run() {
  fs.mkdirSync(outDir, { recursive: true });
  const [rows] = await pool.query(
    "SELECT slug, image_url FROM destinations WHERE image_url IS NOT NULL AND image_url LIKE 'http%'"
  );

  for (const r of rows) {
    await sleep(1500);
    try {
      const res = await fetch(r.image_url, {
        headers: { 'User-Agent': 'SahaYatriApp/1.0 (contact@sahayatri.in)' },
      });
      if (!res.ok) {
        console.log('FAIL', r.slug, res.status);
        continue;
      }
      const buf = Buffer.from(await res.arrayBuffer());
      const ext = r.image_url.toLowerCase().includes('.png') ? 'png' : 'jpg';
      const file = `${r.slug}.${ext}`;
      fs.writeFileSync(path.join(outDir, file), buf);
      await pool.query('UPDATE destinations SET image_url = ? WHERE slug = ?', [
        `/images/attractions/${file}`,
        r.slug,
      ]);
      console.log('SAVED', file, buf.length);
    } catch (err) {
      console.log('ERR', r.slug, err.message);
    }
  }
  process.exit(0);
}

run();
