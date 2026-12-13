// Import the Pool class from the pg (node-postgres) package
// Pool manages a pool of database connections so we don't open a new one for every query
const { Pool } = require('pg');

// Import dotenv to load environment variables from the .env file
require('dotenv').config();

// Create a new Pool instance using environment variables for connection settings
// We never hardcode credentials — they come from .env via process.env
const pool = new Pool({
  user: process.env.DB_USER,          // PostgreSQL username (e.g., postgres)
  host: process.env.DB_HOST,          // Database server host (e.g., localhost)
  database: process.env.DB_NAME,      // Database name (e.g., scribe)
  password: process.env.DB_PASSWORD,  // PostgreSQL user password (from .env, never hardcoded)
  port: process.env.DB_PORT || 5432,  // PostgreSQL port (default 5432)
});

// Export the pool so other files (like server.js or future route files) can use it
module.exports = pool;