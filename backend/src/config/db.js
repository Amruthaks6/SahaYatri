import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

function resolveSsl(host, searchParams) {
  const explicitSsl = process.env.DB_SSL === 'true' || process.env.DB_SSL === '1';
  const isTiDB = typeof host === 'string' && host.includes('tidbcloud.com');
  const urlRequiresSsl =
    searchParams?.get('ssl-mode') === 'REQUIRED' || searchParams?.has('ssl');

  if (!explicitSsl && !isTiDB && !urlRequiresSsl) {
    return undefined;
  }

  return {
    minVersion: 'TLSv1.2',
    rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false',
  };
}

function buildPoolConfig() {
  const connectionUrl = process.env.DATABASE_URL || process.env.MYSQL_URL;
  const isServerless = Boolean(process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME);
  const poolDefaults = {
    waitForConnections: true,
    connectionLimit: isServerless ? 3 : 10,
    queueLimit: 0,
    enableKeepAlive: true,
    connectTimeout: 10000,
  };

  if (connectionUrl) {
    const parsed = new URL(connectionUrl);
    const ssl = resolveSsl(parsed.hostname, parsed.searchParams);
    return {
      host: parsed.hostname,
      port: Number(parsed.port || 3306),
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      database: parsed.pathname.replace(/^\//, '') || 'sahayatri_db',
      ...(ssl ? { ssl } : {}),
      ...poolDefaults,
    };
  }

  const host = process.env.DB_HOST || '127.0.0.1';
  const ssl = resolveSsl(host, null);
  return {
    host,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'sahayatri_db',
    ...(ssl ? { ssl } : {}),
    ...poolDefaults,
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
