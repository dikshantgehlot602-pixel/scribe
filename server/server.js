// Import the Express framework
const express = require('express');

// Import the CORS middleware to allow cross-origin requests from the frontend
const cors = require('cors');

// Import the database connection pool from config/db.js
const pool = require('./config/db');

// Import the notes routes
const notesRoutes = require('./routes/notes');

// Create an instance of an Express application
const app = express();

// Define the port the server will listen on
const PORT = 5000;

// Middleware: enable CORS for the React frontend on port 3000
// This allows http://localhost:3000 to access the API on http://localhost:5000
app.use(
  cors({
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type'],
  })
);

// Middleware: parse JSON request bodies
// Required so req.body contains data from POST/PUT requests
app.use(express.json());

// Test the database connection when the server starts
pool.query('SELECT NOW()')
  .then(() => {
    console.log('Database connected successfully!');
    console.log(`Connected to database: ${process.env.DB_NAME}`);
  })
  .catch((err) => {
    console.error('Database connection error:', err.message);
  });

// Keep the existing Hello API route
app.get('/', (req, res) => {
  res.send('Hello from Scribe API!');
});

// Mount the notes CRUD routes under /api/notes
app.use('/api/notes', notesRoutes);

// Start the server and listen for incoming requests on port 5000
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});