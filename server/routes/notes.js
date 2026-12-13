// Import Express Router to create modular, mountable route handlers
const express = require('express');
const router = express.Router();

// Import controller functions for notes CRUD operations
const {
  getAllNotes,
  createNote,
  getNoteById,
  updateNote,
  deleteNote,
} = require('../controllers/notesController');

// GET    /api/notes    — Fetch all notes (newest first)
router.get('/', getAllNotes);

// POST   /api/notes    — Create a new note
router.post('/', createNote);

// GET    /api/notes/:id — Fetch one note by ID
router.get('/:id', getNoteById);

// PUT    /api/notes/:id — Update an existing note
router.put('/:id', updateNote);

// DELETE /api/notes/:id — Delete a note
router.delete('/:id', deleteNote);

// Export the router so server.js can mount it
module.exports = router;