
const pool = require('../config/db');

// GET /api/notes — Fetch logged-in user's notes with search, multiple tags and date filters
const getAllNotes = async (req, res) => {
  try {
    const search =
      typeof req.query.search === 'string'
        ? req.query.search.trim()
        : '';

    // Support multiple selected tags
    const tags = Array.isArray(req.query.tag)
      ? req.query.tag
          .filter((value) => typeof value === 'string')
          .map((value) => value.trim())
          .filter(Boolean)
      : typeof req.query.tag === 'string' && req.query.tag.trim()
        ? [req.query.tag.trim()]
        : [];

    const from =
      typeof req.query.from === 'string'
        ? req.query.from.trim()
        : '';

    const to =
      typeof req.query.to === 'string'
        ? req.query.to.trim()
        : '';

    const isValidDate = (date) =>
      /^\d{4}-\d{2}-\d{2}$/.test(date) &&
      !Number.isNaN(Date.parse(`${date}T00:00:00Z`)) &&
      new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) === date;

    if ((from && !isValidDate(from)) || (to && !isValidDate(to))) {
      return res.status(400).json({
        error: 'Invalid date format. Use YYYY-MM-DD',
      });
    }

    if (from && to && from > to) {
      return res.status(400).json({
        error: 'From date cannot be after To date',
      });
    }

    const result = await pool.query(
      `SELECT n.*
       FROM notes n
       WHERE n.user_id = $1

       AND (
         n.title ILIKE $2
         OR n.body ILIKE $2
       )

       AND (
         cardinality($3::text[]) = 0
         OR EXISTS (
           SELECT 1
           FROM note_tags nt
           JOIN tags t ON t.id = nt.tag_id
           WHERE nt.note_id = n.id
           AND t.name = ANY($3::text[])
         )
       )

       AND ($4 = '' OR n.created_at >= $4::date)

       AND (
         $5 = ''
         OR n.created_at < ($5::date + INTERVAL '1 day')
       )

       ORDER BY n.created_at DESC`,
      [req.session.user.id, `%${search}%`, tags, from, to]
    );

    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching notes:', err.message);
    res.status(500).json({ error: 'Failed to fetch notes' });
  }
};


// POST /api/notes — Create note for logged-in user
const createNote = async (req, res) => {
  try {
    const { title, body } = req.body;

    if (!title || !body) {
      return res.status(400).json({
        error: 'Title and body are required',
      });
    }

    const result = await pool.query(
      'INSERT INTO notes (title, body, user_id) VALUES ($1, $2, $3) RETURNING *',
      [title, body, req.session.user.id]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error creating note:', err.message);
    res.status(500).json({ error: 'Failed to create note' });
  }
};


// GET /api/notes/:id — Fetch only user's own note
const getNoteById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({ error: 'Invalid note ID' });
    }

    const result = await pool.query(
      'SELECT * FROM notes WHERE id = $1 AND user_id = $2',
      [id, req.session.user.id]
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


// PUT /api/notes/:id — Update only user's own note
const updateNote = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, body } = req.body;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({ error: 'Invalid note ID' });
    }

    if (!title || !body) {
      return res.status(400).json({
        error: 'Title and body are required',
      });
    }

    const result = await pool.query(
      'UPDATE notes SET title = $1, body = $2 WHERE id = $3 AND user_id = $4 RETURNING *',
      [title, body, id, req.session.user.id]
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


// DELETE /api/notes/:id — Delete only user's own note
const deleteNote = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({ error: 'Invalid note ID' });
    }

    const result = await pool.query(
      'DELETE FROM notes WHERE id = $1 AND user_id = $2 RETURNING *',
      [id, req.session.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Note not found' });
    }

    res.status(200).json({
      message: 'Note deleted successfully',
    });
  } catch (err) {
    console.error('Error deleting note:', err.message);
    res.status(500).json({ error: 'Failed to delete note' });
  }
};


module.exports = {
  getAllNotes,
  createNote,
  getNoteById,
  updateNote,
  deleteNote,
};
