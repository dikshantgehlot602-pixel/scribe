
const express = require('express');
const cors = require('cors');
const session = require('express-session');
const pool = require('./config/db');

const notesRoutes = require('./routes/notes');
const authRoutes = require('./routes/auth');

const app = express();
const PORT = 5000;

app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type'],
}));

app.use(express.json());

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000,
  },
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
