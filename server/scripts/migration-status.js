const pool = require('../config/db');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const migrationsDirectory = process.env.SCRIBE_MIGRATIONS_DIR
  ? path.resolve(process.env.SCRIBE_MIGRATIONS_DIR)
  : path.resolve(__dirname, '..', 'migrations');

async function showStatus() {
  let invalid = false;
  const migrations = fs.readdirSync(migrationsDirectory)
    .filter((fileName) => /^\d+_.+\.sql$/.test(fileName))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((fileName) => {
      const sql = fs.readFileSync(path.join(migrationsDirectory, fileName));
      return {
        name: fileName,
        checksum: crypto.createHash('sha256').update(sql).digest('hex'),
      };
    });

  const tableCheck = await pool.query(
    "SELECT to_regclass('public.schema_migrations') AS name"
  );

  if (!tableCheck.rows[0].name) {
    console.log('No schema_migrations table exists.');
  } else {
    const result = await pool.query(
      'SELECT name, applied_at, checksum FROM schema_migrations ORDER BY name'
    );
    const applied = new Map(result.rows.map((row) => [row.name, row]));
    const migrationMap = new Map(migrations.map((migration) => [migration.name, migration]));

    for (const row of result.rows) {
      const current = migrationMap.get(row.name);
      if (!current) {
        console.log(`${row.name} | INVALID: applied migration file is missing`);
        invalid = true;
      } else if (!row.checksum) {
        console.log(`${row.name} | INVALID: checksum baseline is missing`);
        invalid = true;
      } else if (row.checksum !== current.checksum) {
        console.log(`${row.name} | INVALID: checksum mismatch`);
        invalid = true;
      } else {
        console.log(`${row.name} | APPLIED | checksum match`);
      }
    }

    for (const migration of migrations) {
      if (!applied.has(migration.name)) {
        console.log(`${migration.name} | PENDING`);
      }
    }
  }

  if (!tableCheck.rows[0].name) {
    for (const migration of migrations) {
      console.log(`${migration.name} | PENDING`);
    }
  }

  if (invalid) process.exitCode = 1;
}

showStatus()
  .catch((error) => {
    console.error('Migration status failed:', error.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
