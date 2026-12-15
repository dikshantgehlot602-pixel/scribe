
require('dotenv').config({ path: require('path').resolve(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const session = require('express-session');
const pool = require('./config/db');

const notesRoutes = require('./routes/notes');
const authRoutes = require('./routes/auth');

const app = express();
const PORT = Number(process.env.PORT || 5000);
app.set('trust proxy', 1);
const isProduction = process.env.NODE_ENV === 'production';
const sessionCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? 'none' : 'lax',
  maxAge: 24 * 60 * 60 * 1000,
};

if (!process.env.SESSION_SECRET) {
  throw new Error('Missing required environment variable: SESSION_SECRET');
}

app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type'],
}));

app.use(express.json());

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: sessionCookieOptions,
}));

pool.query('SELECT NOW()')
  .then(() => console.log('Database connected successfully!'))
  .catch(err => console.error('Database connection error:', err.message));

app.get('/', (req, res) => {
  res.send('Hello from Scribe API!');
});

app.use('/api/notes', notesRoutes);
app.use('/api/auth', authRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
