
// Database seed script for Scribe
// Generates 400 sample notes for search and filtering tests.

const pool = require('../config/db');

const USER_EMAIL = 'testuser@example.com';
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
      'Created revision notes and listed topics for further practice.',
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
      'Reviewed application features, API endpoints, and development tasks.',
      'Recorded bugs and prepared a list of fixes for the next update.',
      'Planned implementation details and reviewed deployment requirements.',
    ],
  },
];

async function seed() {
  let client;
  let transactionStarted = false;

  try {
    client = await pool.connect();

    // Find the existing test user.
    const userResult = await client.query(
      'SELECT id FROM users WHERE email = $1',
      [USER_EMAIL]
    );

    if (userResult.rows.length === 0) {
      throw new Error(`User ${USER_EMAIL} was not found.`);
    }

    const userId = userResult.rows[0].id;

    await client.query('BEGIN');
    transactionStarted = true;

    // Prevent duplicate seed data on repeated runs.
    const existingResult = await client.query(
      `SELECT COUNT(*) AS count
       FROM notes
       WHERE user_id = $1
       AND title LIKE 'Scribe Seed %'`,
      [userId]
    );

    const existingCount = Number(existingResult.rows[0].count);

    if (existingCount > 0) {
      await client.query('ROLLBACK');
      transactionStarted = false;

      console.log(
        `Seed data already exists (${existingCount} notes). Skipping insertion.`
      );
      return;
    }

    const values = [];
    const placeholders = [];

    for (let i = 0; i < TOTAL_NOTES; i++) {
      const category = categories[i % categories.length];
      const categoryIndex = Math.floor(i / categories.length);

      const title = `Scribe Seed [${category.name}] - ${
        category.titles[categoryIndex % category.titles.length]
      } ${String(i + 1).padStart(3, '0')}`;

      const body = `${
        category.bodies[categoryIndex % category.bodies.length]
      } Sample reference number ${i + 1}. This note is included for search, filtering, and pagination testing.`;

      // Spread creation dates across approximately six months.
      const daysAgo = (i * 37) % 181;
      const createdAt = new Date(
        Date.now() - daysAgo * 24 * 60 * 60 * 1000
      ).toISOString();

      const offset = i * 4;

      placeholders.push(
        `($${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4})`
      );

      values.push(userId, title, body, createdAt);
    }

    // Insert all 400 notes in one database query.
    await client.query(
      `INSERT INTO notes (user_id, title, body, created_at)
       VALUES ${placeholders.join(', ')}`,
      values
    );

    await client.query('COMMIT');
    transactionStarted = false;

    console.log(`Successfully inserted ${TOTAL_NOTES} sample notes.`);
    console.log(`Assigned to: ${USER_EMAIL}`);
    console.log('Dates are spread across approximately six months.');
    console.log('Existing notes were not modified or deleted.');
  } catch (err) {
    if (client && transactionStarted) {
      await client.query('ROLLBACK');
    }

    console.error('Error seeding database:', err.message);
    process.exitCode = 1;
  } finally {
    if (client) {
      client.release();
    }

    await pool.end();
    console.log('Database connection closed.');
  }
}

seed();
