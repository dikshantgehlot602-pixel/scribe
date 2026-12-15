const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const pool = require('../config/db');

const migrationsDirectory = process.env.SCRIBE_MIGRATIONS_DIR
  ? path.resolve(process.env.SCRIBE_MIGRATIONS_DIR)
  : path.resolve(__dirname, '..', 'migrations');
const advisoryLockKey = 'scribe:migrations';

async function ensureTrackingTable(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name VARCHAR(255) PRIMARY KEY,
      applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
  await client.query(
    'ALTER TABLE schema_migrations ADD COLUMN IF NOT EXISTS checksum VARCHAR(64)'
  );
}

async function getAppliedMigrations(client) {
  const result = await client.query(
    'SELECT name, checksum FROM schema_migrations ORDER BY name'
  );
  return new Map(result.rows.map((row) => [row.name, row.checksum]));
}

function getMigrations() {
  return fs.readdirSync(migrationsDirectory)
    .filter((fileName) => /^\d+_.+\.sql$/.test(fileName))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((fileName) => {
      const sql = fs.readFileSync(path.join(migrationsDirectory, fileName));
      return {
        name: fileName,
        sql: sql.toString('utf8'),
        checksum: crypto.createHash('sha256').update(sql).digest('hex'),
      };
    });
}

async function getColumns(client, tableName) {
  const result = await client.query(
    `SELECT column_name, data_type, is_nullable
     FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name = $1`,
    [tableName]
  );
  return new Map(result.rows.map((row) => [
    row.column_name,
    {
      dataType: row.data_type,
      nullable: row.is_nullable === 'YES',
    },
  ]));
}

function stripSchema(tableName) {
  const separator = tableName.lastIndexOf('.');
  return separator === -1 ? tableName : tableName.slice(separator + 1);
}

async function validateSchemaCompatibility(client, appliedNames) {
  const requiredTables = ['users', 'notes', 'tags', 'note_tags'];
  const tableResult = await client.query(
    `SELECT table_name
     FROM information_schema.tables
     WHERE table_schema = 'public' AND table_name = ANY($1::text[])`,
    [requiredTables]
  );
  const existingTables = new Set(tableResult.rows.map((row) => row.table_name));

  for (const tableName of requiredTables) {
    if (!existingTables.has(tableName)) {
      throw new Error(`Compatibility issue: required table "${tableName}" is missing`);
    }
  }

  const requirements = {
    users: {
      id: ['integer', false],
      email: ['character varying', false],
      password_hash: ['text', false],
      created_at: ['timestamp without time zone', true],
    },
    notes: {
      id: ['integer', false],
      title: ['character varying', false],
      body: ['text', false],
      created_at: ['timestamp without time zone', true],
      user_id: ['integer', false],
    },
    tags: {
      id: ['integer', false],
      name: ['character varying', false],
    },
    note_tags: {
      note_id: ['integer', false],
      tag_id: ['integer', false],
    },
  };

  for (const [tableName, columns] of Object.entries(requirements)) {
    const actualColumns = await getColumns(client, tableName);
    for (const [columnName, [dataType, nullableRequired]] of Object.entries(columns)) {
      const actual = actualColumns.get(columnName);
      if (!actual) {
        throw new Error(`Compatibility issue: required column "${tableName}.${columnName}" is missing`);
      }
      if (actual.dataType !== dataType) {
        throw new Error(
          `Compatibility issue: "${tableName}.${columnName}" has type "${actual.dataType}", expected "${dataType}"`
        );
      }
      if (!nullableRequired && actual.nullable) {
        throw new Error(
          `Compatibility issue: "${tableName}.${columnName}" is nullable but must be NOT NULL`
        );
      }
    }
  }

  const primaryKeyResult = await client.query(`
    SELECT tc.conrelid::regclass::text AS table_name,
           tc.conname,
           array_agg(a.attname ORDER BY k.ordinality) AS columns
    FROM pg_constraint tc
    CROSS JOIN LATERAL unnest(tc.conkey) WITH ORDINALITY k(attnum, ordinality)
    JOIN pg_attribute a
      ON a.attrelid = tc.conrelid
     AND a.attnum = k.attnum
    WHERE tc.contype = 'p'
      AND tc.connamespace = 'public'::regnamespace
    GROUP BY tc.conrelid, tc.conname
  `);
  const primaryKeys = new Set(
    primaryKeyResult.rows.map((row) =>
      `${stripSchema(row.table_name)}(${row.columns.join(',')})`
    )
  );

  for (const [tableName, columns] of [
    ['users', ['id']],
    ['notes', ['id']],
    ['tags', ['id']],
    ['note_tags', ['note_id', 'tag_id']],
  ]) {
    const key = `${tableName}(${columns.join(',')})`;
    if (!primaryKeys.has(key)) {
      throw new Error(`Compatibility issue: exact primary key "${key}" is missing`);
    }
  }

  const foreignKeyResult = await client.query(`
    SELECT tc.conrelid::regclass::text AS table_name,
           tc.confrelid::regclass::text AS foreign_table,
           array_agg(sa.attname ORDER BY sk.ordinality) AS source_columns,
           array_agg(fa.attname ORDER BY fk.ordinality) AS foreign_columns
    FROM pg_constraint tc
    CROSS JOIN LATERAL unnest(tc.conkey) WITH ORDINALITY sk(attnum, ordinality)
    JOIN pg_attribute sa
      ON sa.attrelid = tc.conrelid
     AND sa.attnum = sk.attnum
    CROSS JOIN LATERAL unnest(tc.confkey) WITH ORDINALITY fk(attnum, ordinality)
    JOIN pg_attribute fa
      ON fa.attrelid = tc.confrelid
     AND fa.attnum = fk.attnum
    WHERE tc.contype = 'f'
      AND tc.connamespace = 'public'::regnamespace
    GROUP BY tc.conrelid, tc.confrelid
  `);
  const foreignKeys = new Set(
    foreignKeyResult.rows.map((row) => {
      const source = stripSchema(row.table_name);
      const foreign = stripSchema(row.foreign_table);
      return `${source}.${row.source_columns.join(',')}->${foreign}.${row.foreign_columns.join(',')}`;
    })
  );

  for (const key of [
    'notes.user_id->users.id',
    'note_tags.note_id->notes.id',
    'note_tags.tag_id->tags.id',
  ]) {
    if (!foreignKeys.has(key)) {
      throw new Error(`Compatibility issue: missing foreign key "${key}"`);
    }
  }

  const uniqueResult = await client.query(`
    SELECT tc.conrelid::regclass::text AS table_name,
           array_agg(a.attname ORDER BY k.ordinality) AS columns
    FROM pg_constraint tc
    CROSS JOIN LATERAL unnest(tc.conkey) WITH ORDINALITY k(attnum, ordinality)
    JOIN pg_attribute a
      ON a.attrelid = tc.conrelid
     AND a.attnum = k.attnum
    WHERE tc.contype = 'u'
      AND tc.connamespace = 'public'::regnamespace
    GROUP BY tc.conrelid, tc.conname
  `);
  const uniqueConstraints = new Set(
    uniqueResult.rows.map((row) =>
      `${stripSchema(row.table_name)}(${row.columns.join(',')})`
    )
  );

  if (!uniqueConstraints.has('users(email)')) {
    throw new Error('Compatibility issue: missing unique constraint "users(email)"');
  }
  if (!uniqueConstraints.has('tags(name)')) {
    throw new Error('Compatibility issue: missing unique constraint "tags(name)"');
  }

  if (appliedNames.includes('005_add_note_tag_indexes.sql')) {
    const indexResult = await client.query(
      `SELECT indexname
       FROM pg_indexes
       WHERE schemaname = 'public'
         AND tablename = 'note_tags'
         AND indexname = ANY($1::text[])`,
      [['idx_note_tags_note_id', 'idx_note_tags_tag_id']]
    );
    const indexes = new Set(indexResult.rows.map((row) => row.indexname));
    for (const indexName of ['idx_note_tags_note_id', 'idx_note_tags_tag_id']) {
      if (!indexes.has(indexName)) {
        throw new Error(`Compatibility issue: required index "${indexName}" is missing`);
      }
    }
  }
}

async function runMigrations() {
  const client = await pool.connect();
  let lockAcquired = false;

  try {
    const lockResult = await client.query(
      'SELECT pg_try_advisory_lock(hashtext($1)) AS locked',
      [advisoryLockKey]
    );
    lockAcquired = lockResult.rows[0].locked;
    if (!lockAcquired) {
      throw new Error('Another migration process holds the migration advisory lock');
    }

    await ensureTrackingTable(client);

    const appliedMigrations = await getAppliedMigrations(client);
    const migrations = getMigrations();
    const migrationNames = new Set(migrations.map((migration) => migration.name));

    for (const appliedName of appliedMigrations.keys()) {
      if (!migrationNames.has(appliedName)) {
        throw new Error(`Migration history issue: applied migration file "${appliedName}" is missing`);
      }
    }

    for (const migration of migrations) {
      const storedChecksum = appliedMigrations.get(migration.name);
      if (storedChecksum && storedChecksum !== migration.checksum) {
        throw new Error(
          `Migration checksum mismatch: ${migration.name} was changed after it was applied`
        );
      }
    }

    const legacyRecords = migrations.filter((migration) =>
      appliedMigrations.has(migration.name) &&
      !appliedMigrations.get(migration.name)
    );

    if (legacyRecords.length > 0) {
      await validateSchemaCompatibility(
        client,
        [...appliedMigrations.keys()]
      );

      await client.query('BEGIN');
      try {
        for (const migration of legacyRecords) {
          await client.query(
            'UPDATE schema_migrations SET checksum = $1 WHERE name = $2',
            [migration.checksum, migration.name]
          );
          console.log(`Established checksum baseline: ${migration.name}`);
        }
        await client.query('COMMIT');
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      }

      for (const migration of legacyRecords) {
        appliedMigrations.set(migration.name, migration.checksum);
      }
    }

    const pendingMigrations = migrations.filter((migration) =>
      !appliedMigrations.has(migration.name)
    );

    if (pendingMigrations.length === 0) {
      console.log('No pending migrations.');
      return;
    }

    for (const migration of pendingMigrations) {
      await client.query('BEGIN');
      try {
        await client.query(migration.sql);
        await client.query(
          'INSERT INTO schema_migrations (name, checksum) VALUES ($1, $2)',
          [migration.name, migration.checksum]
        );
        await client.query('COMMIT');
        console.log(`Applied migration: ${migration.name}`);
      } catch (error) {
        await client.query('ROLLBACK');
        console.error(`Migration failed: ${migration.name}`);
        console.error(error.message);
        process.exitCode = 1;
        return;
      }
    }
  } catch (error) {
    console.error('Migration runner failed:', error.message);
    process.exitCode = 1;
  } finally {
    if (lockAcquired) {
      try {
        await client.query(
          'SELECT pg_advisory_unlock(hashtext($1))',
          [advisoryLockKey]
        );
      } catch (error) {
        console.error('Failed to release migration advisory lock:', error.message);
      }
    }
    client.release();
  }
}

runMigrations()
  .catch((error) => {
    console.error('Migration runner failed:', error.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
