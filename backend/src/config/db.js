import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

function buildPoolConfig() {
  const connectionUrl = process.env.DATABASE_URL || process.env.MYSQL_URL;
  const useSsl = process.env.DB_SSL === 'true' || process.env.DB_SSL === '1';
  const sslConfig = useSsl
    ? {
        rejectUnauthorized:
          process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false',
      }
    : undefined;

  if (connectionUrl) {
    const parsed = new URL(connectionUrl);
    return {
      host: parsed.hostname,
      port: Number(parsed.port || 3306),
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      database: parsed.pathname.replace(/^\//, '') || 'sahayatri_db',
      ...(sslConfig || parsed.searchParams.get('ssl-mode') === 'REQUIRED'
        ? { ssl: sslConfig || { rejectUnauthorized: false } }
        : {}),
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    };
  }

  return {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'sahayatri_db',
    ...(sslConfig ? { ssl: sslConfig } : {}),
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  };
}

const pool = mysql.createPool(buildPoolConfig());

export async function testConnection() {
  const conn = await pool.getConnection();
  try {
    await conn.ping();
    return true;
  } finally {
    conn.release();
  }
}

export default pool;
