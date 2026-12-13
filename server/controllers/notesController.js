// Import the database connection pool from config/db.js
// We reuse the existing pool — we do NOT create a new database connection here
const pool = require('../config/db');

// ============================================
// GET /api/notes — Fetch all notes
// ============================================
// Returns all notes ordered by created_at DESC (newest first)
const getAllNotes = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM notes ORDER BY created_at DESC'
    );
    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching notes:', err.message);
    res.status(500).json({ error: 'Failed to fetch notes' });
  }
};

// ============================================
// POST /api/notes — Create a new note
// ============================================
// Expects JSON body: { title: "string", body: "string" }
// Returns the newly created note
const createNote = async (req, res) => {
  try {
    const { title, body } = req.body;

    // Validate required fields
    if (!title || !body) {
      return res.status(400).json({ error: 'Title and body are required' });
    }

    // Parameterized query prevents SQL injection
    const result = await pool.query(
      'INSERT INTO notes (title, body) VALUES ($1, $2) RETURNING *',
      [title, body]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error creating note:', err.message);
    res.status(500).json({ error: 'Failed to create note' });
  }
};

// ============================================
// GET /api/notes/:id — Fetch one note by ID
// ============================================
// Returns 404 if the note does not exist
const getNoteById = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate that id is a number
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid note ID' });
    }

    const result = await pool.query(
      'SELECT * FROM notes WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Note not found' });
    }

    res.status(200).json(result.rows[0]);
  } catch (err) {
    console.error('Error fetching note:', err.message);
    res.status(500).json({ error: 'Failed to fetch note' });
  }
};

// ============================================
// PUT /api/notes/:id — Update a note
// ============================================
// Expects JSON body: { title: "string", body: "string" }
// Returns the updated note
// Returns 404 if the note does not exist
const updateNote = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, body } = req.body;

    // Validate that id is a number
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid note ID' });
    }

    // Validate required fields
    if (!title || !body) {
      return res.status(400).json({ error: 'Title and body are required' });
    }

    const result = await pool.query(
      'UPDATE notes SET title = $1, body = $2 WHERE id = $3 RETURNING *',
      [title, body, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Note not found' });
    }

    res.status(200).json(result.rows[0]);
  } catch (err) {
    console.error('Error updating note:', err.message);
    res.status(500).json({ error: 'Failed to update note' });
  }
};

// ============================================
// DELETE /api/notes/:id — Delete a note
// ============================================
// Returns a success message
// Returns 404 if the note does not exist
const deleteNote = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate that id is a number
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid note ID' });
    }

    const result = await pool.query(
      'DELETE FROM notes WHERE id = $1 RETURNING *',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Note not found' });
    }

    res.status(200).json({ message: 'Note deleted successfully' });
  } catch (err) {
    console.error('Error deleting note:', err.message);
    res.status(500).json({ error: 'Failed to delete note' });
  }
};

// Export all controller functions so routes can use them
module.exports = {
  getAllNotes,
  createNote,
  getNoteById,
  updateNote,
  deleteNote,
};