// Import the Pool class from the pg (node-postgres) package
// Pool manages a pool of database connections so we don't open a new one for every query
const { Pool } = require('pg');

// Import dotenv to load environment variables from the .env file
require('dotenv').config({ path: require('path').resolve(__dirname, '..', '.env') });

const databaseUrl = process.env.DATABASE_URL && process.env.DATABASE_URL.trim();
let poolConfig;

if (databaseUrl) {
  let hostedDatabase = false;

  try {
    const url = new URL(databaseUrl);
    const sslMode = url.searchParams.get('sslmode');
    hostedDatabase =
      url.hostname.toLowerCase().includes('neon.tech') ||
      sslMode === 'require' ||
      sslMode === 'verify-full';
  } catch {
    hostedDatabase = false;
  }

  poolConfig = {
    connectionString: databaseUrl,
    ...(hostedDatabase
      ? { ssl: { rejectUnauthorized: true } }
      : {}),
  };
} else {
  const requiredDbVariables = ['DB_USER', 'DB_HOST', 'DB_NAME', 'DB_PASSWORD'];
  const missingDbVariables = requiredDbVariables.filter(
    (variableName) => !process.env[variableName]
  );

  if (missingDbVariables.length > 0) {
    throw new Error(
      `Missing required environment variable(s): ${missingDbVariables.join(', ')}`
    );
  }

  poolConfig = {
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: Number(process.env.DB_PORT || 5432),
  };
}

const pool = new Pool({
  ...poolConfig,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

pool.on('error', (error) => {
  console.error('Unexpected PostgreSQL pool error:', error.message);
});

// Export the pool so other files (like server.js or future route files) can use it
module.exports = pool;