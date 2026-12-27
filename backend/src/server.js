import dotenv from 'dotenv';
import app from './app.js';
import { testConnection } from './config/db.js';

dotenv.config();

const PORT = Number(process.env.PORT || 5000);

async function start() {
  try {
    await testConnection();
    console.log('MySQL connected successfully.');
  } catch (err) {
    console.warn(
      'Warning: Could not connect to MySQL on startup. Ensure MySQL is running and .env is configured:',
      err.message
    );
  }

  app.listen(PORT, () => {
    console.log(`SAHAYATRI backend running at http://localhost:${PORT}`);
  });
}

start();
