import pool from '../config/db.js';

async function audit() {
  const [rows] = await pool.query(
    'SELECT id, slug, name, image_url, image_source FROM destinations ORDER BY id'
  );
  let okCount = 0;
  let placeholderCount = 0;
  let brokenCount = 0;

  for (const r of rows) {
    if (!r.image_url) {
      placeholderCount++;
      console.log(`[PLACEHOLDER] ${r.slug} (${r.name})`);
      continue;
    }
    try {
      const res = await fetch(r.image_url, {
        method: 'HEAD',
        headers: { 'User-Agent': 'SahaYatriApp/1.0' },
      });
      if (res.ok) {
        okCount++;
        console.log(`[OK ${res.status}] ${r.slug} -> ${r.image_source || 'Wikimedia'}`);
      } else {
        brokenCount++;
        console.log(`[BROKEN ${res.status}] ${r.slug} -> ${r.image_url}`);
      }
    } catch (err) {
      brokenCount++;
      console.log(`[ERROR] ${r.slug} -> ${err.message}`);
    }
  }

  console.log(`\nAudit summary: ${okCount} verified images, ${placeholderCount} branded placeholders, ${brokenCount} broken.`);
  process.exit(brokenCount > 0 ? 1 : 0);
}

audit();
