const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const pool = require('../config/db');

const migrationsDirectory = path.resolve(__dirname, '..', 'migrations');
const TOTAL_NOTES = 400;

const categories = [
  {
    name: 'Work',
    titles: ['Meeting Summary', 'Project Planning', 'Client Discussion', 'Weekly Report', 'Team Updates'],
    bodies: [
      'Discussed project deadlines, deliverables, and team responsibilities.',
      'Reviewed pending tasks, project progress, and upcoming milestones.',
      'Prepared documentation and shared important updates with the team.',
    ],
  },
  {
    name: 'Personal',
    titles: ['Daily Journal', 'Personal Goals', 'Weekend Plans', 'Life Updates', 'Daily Reminder'],
    bodies: [
      'Made a list of personal priorities and important things to complete.',
      'Reviewed daily activities and planned improvements for next week.',
      'Organized personal tasks and created a schedule for upcoming days.',
    ],
  },
  {
    name: 'Study',
    titles: ['JavaScript Notes', 'React Learning', 'Database Revision', 'Study Plan', 'Programming Practice'],
    bodies: [
      'Revised important concepts and practiced programming examples.',
      'Reviewed lessons, completed exercises, and prepared study material.',
      'Created revision notes and listed topics for further review.',
    ],
  },
  {
    name: 'Finance',
    titles: ['Monthly Budget', 'Expense Report', 'Payment Reminder', 'Savings Plan', 'Shopping Expenses'],
    bodies: [
      'Recorded expenses and reviewed the monthly spending budget.',
      'Updated payment details and organized financial records.',
      'Compared planned expenses with actual spending for this period.',
    ],
  },
  {
    name: 'Ideas',
    titles: ['Startup Idea', 'App Feature Ideas', 'Creative Notes', 'Business Planning', 'New Concept'],
    bodies: [
      'Collected ideas for a new application and possible improvements.',
      'Listed creative concepts and possible ways to implement them.',
      'Reviewed suggestions and selected ideas for future development.',
    ],
  },
  {
    name: 'Travel',
    titles: ['Trip Planning', 'Travel Checklist', 'Hotel Research', 'Weekend Getaway', 'Journey Notes'],
    bodies: [
      'Compared destinations, accommodation options, and travel costs.',
      'Prepared a checklist for booking, packing, and transportation.',
      'Collected travel information and organized the itinerary.',
    ],
  },
  {
    name: 'Fitness',
    titles: ['Workout Schedule', 'Fitness Goals', 'Exercise Notes', 'Weekly Routine', 'Training Plan'],
    bodies: [
      'Created a weekly exercise schedule and tracked planned activities.',
      'Reviewed workout progress and updated the training routine.',
      'Listed exercise activities and goals for the coming weeks.',
    ],
  },
  {
    name: 'Projects',
    titles: ['Website Development', 'API Documentation', 'Bug Tracking', 'Feature Planning', 'Deployment Notes'],
    bodies: [
      'Reviewed application features, API endpoints, and deployment tasks.',
      'Recorded bugs and prepared a list of fixes for the next update.',
      'Planned implementation details and reviewed feature requirements.',
    ],
  },
];

function getRequiredMigrations() {
  return fs.readdirSync(migrationsDirectory)
    .filter((fileName) => /^\d+_.+\.sql$/.test(fileName))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((fileName) => {
      const sql = fs.readFileSync(path.join(migrationsDirectory, fileName));
      return {
        name: fileName,
        checksum: crypto.createHash('sha256').update(sql).digest('hex'),
      };
    });
}

async function verifyMigrations(client) {
  const tableResult = await client.query(
    "SELECT to_regclass('public.schema_migrations') AS name"
  );
  if (!tableResult.rows[0].name) {
    throw new Error('Required migrations have not been applied: schema_migrations is missing');
  }

  const trackedResult = await client.query(
    'SELECT name, checksum FROM schema_migrations'
  );
  const tracked = new Map(
    trackedResult.rows.map((row) => [row.name, row.checksum])
  );

  for (const migration of getRequiredMigrations()) {
    if (!tracked.has(migration.name)) {
      throw new Error(`Required migration is not applied: ${migration.name}`);
    }
    if (!tracked.get(migration.name)) {
      throw new Error(`Required migration has no checksum: ${migration.name}`);
    }
    if (tracked.get(migration.name) !== migration.checksum) {
      throw new Error(`Required migration checksum mismatch: ${migration.name}`);
    }
  }
}

async function seed() {
  const demoEmail = process.env.SEED_DEMO_EMAIL;
  const demoPassword = process.env.SEED_DEMO_PASSWORD;

  if (!demoEmail || typeof demoEmail !== 'string') {
    throw new Error('Missing required environment variable: SEED_DEMO_EMAIL');
  }
  if (!demoPassword || typeof demoPassword !== 'string' || demoPassword.length < 8) {
    throw new Error(
      'Missing or invalid environment variable: SEED_DEMO_PASSWORD'
    );
  }

  const normalizedEmail = demoEmail.trim().toLowerCase();

  let client;
  let transactionStarted = false;

  try {
    client = await pool.connect();
    await verifyMigrations(client);

    const existingUser = await client.query(
      'SELECT id, password_hash FROM users WHERE email = $1',
      [normalizedEmail]
    );

    let userId;
    let insertedDemoUser = false;

    if (existingUser.rows.length > 0) {
      const passwordMatches = await bcrypt.compare(
        demoPassword,
        existingUser.rows[0].password_hash
      );
      if (!passwordMatches) {
        console.log(
          'Demo account already exists with a different password. Existing account and data were not changed.'
        );
        return;
      }
      userId = existingUser.rows[0].id;
    } else {
      const passwordHash = await bcrypt.hash(demoPassword, 12);
      await client.query('BEGIN');
      transactionStarted = true;

      const inserted = await client.query(
        `INSERT INTO users (email, password_hash)
         VALUES ($1, $2)
         ON CONFLICT (email) DO NOTHING
         RETURNING id`,
        [normalizedEmail, passwordHash]
      );

      if (inserted.rows.length > 0) {
        userId = inserted.rows[0].id;
        insertedDemoUser = true;
      } else {
        const concurrentUser = await client.query(
          'SELECT id, password_hash FROM users WHERE email = $1',
          [normalizedEmail]
        );
        if (concurrentUser.rows.length === 0) {
          throw new Error('Unable to resolve the demo account');
        }
        const matches = await bcrypt.compare(
          demoPassword,
          concurrentUser.rows[0].password_hash
        );
        if (!matches) {
          throw new Error(
            'Demo account already exists with a different password'
          );
        }
        userId = concurrentUser.rows[0].id;
      }
    }

    if (!transactionStarted) {
      await client.query('BEGIN');
      transactionStarted = true;
    }

    const tagIds = new Map();
    for (const category of categories) {
      const tagResult = await client.query(
        `INSERT INTO tags (name)
         VALUES ($1)
         ON CONFLICT (name) DO NOTHING
         RETURNING id`,
        [category.name]
      );

      let tagId;
      if (tagResult.rows.length > 0) {
        tagId = tagResult.rows[0].id;
      } else {
        const existingTag = await client.query(
          'SELECT id FROM tags WHERE name = $1',
          [category.name]
        );
        if (existingTag.rows.length === 0) {
          throw new Error(`Unable to resolve seed tag: ${category.name}`);
        }
        tagId = existingTag.rows[0].id;
      }
      tagIds.set(category.name, tagId);
    }

    let insertedNotes = 0;
    let linkedRelations = 0;

    for (let i = 0; i < TOTAL_NOTES; i++) {
      const category = categories[i % categories.length];
      const categoryIndex = Math.floor(i / categories.length);
      const title = `Scribe Seed [${category.name}] - ${
        category.titles[categoryIndex % category.titles.length]
      } ${String(i + 1).padStart(3, '0')}`;
      const body = `${category.bodies[categoryIndex % category.bodies.length]
        } Sample reference number ${i + 1}.`;
      const daysAgo = (i * 37) % 181;
      const createdAt = new Date(
        Date.now() - daysAgo * 24 * 60 * 60 * 1000
      ).toISOString();

      const noteResult = await client.query(
        `INSERT INTO notes (title, body, created_at, user_id)
         SELECT $1::varchar(255), $2::text, $3::timestamp, $4::integer
         WHERE NOT EXISTS (
           SELECT 1 FROM notes
           WHERE user_id = $4::integer AND title = $1::varchar(255)
         )
         RETURNING id`,
        [title, body, createdAt, userId]
      );

      let noteId;
      if (noteResult.rows.length > 0) {
        noteId = noteResult.rows[0].id;
        insertedNotes += 1;
      } else {
        const existingNote = await client.query(
          'SELECT id FROM notes WHERE user_id = $1 AND title = $2',
          [userId, title]
        );
        if (existingNote.rows.length === 0) {
          throw new Error('Unable to resolve an existing seed note');
        }
        noteId = existingNote.rows[0].id;
      }

      const relationResult = await client.query(
        `INSERT INTO note_tags (note_id, tag_id)
         VALUES ($1, $2)
         ON CONFLICT (note_id, tag_id) DO NOTHING`,
        [noteId, tagIds.get(category.name)]
      );
      linkedRelations += relationResult.rowCount || 0;
    }

    await client.query('COMMIT');
    transactionStarted = false;

    if (insertedNotes === 0 && !insertedDemoUser) {
      console.log('Seed data already exists. No duplicate records were created.');
    } else {
      console.log(
        `Seed completed successfully: ${insertedNotes} sample notes added.`
      );
    }
  } catch (error) {
    if (client && transactionStarted) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
        console.error('Rollback failed:', rollbackError.message);
      }
    }
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    if (client) client.release();
    await pool.end();
  }
}

seed();
