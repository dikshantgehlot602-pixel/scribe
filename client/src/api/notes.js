
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

// Fetch notes with search, multiple tags and date filters
export const fetchNotes = async (filters = {}) => {
  const params = new URLSearchParams();

  if (filters.search) {
    params.set('search', filters.search);
  }

  // Get selected tags from frontend filters
  const tags = Array.isArray(filters.tags)
    ? filters.tags
    : filters.tag
      ? [filters.tag]
      : [];

  tags.forEach((tag) => {
    params.append('tag', tag);
  });

  if (filters.from) params.set('from', filters.from);
  if (filters.to) params.set('to', filters.to);

  const queryString = params.toString();
  const url = `${API_BASE_URL}/notes${queryString ? `?${queryString}` : ''}`;

  const response = await fetch(url, {
    credentials: 'include',
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to fetch notes');
  }

  return response.json();
};

// Create a new note
export const createNote = async (noteData) => {
  const response = await fetch(`${API_BASE_URL}/notes`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(noteData),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to create note');
  }

  return response.json();
};

// Fetch a single note by ID
export const fetchNoteById = async (id) => {
  const response = await fetch(`${API_BASE_URL}/notes/${id}`, {
    credentials: 'include',
  });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Note not found');
    }
    throw new Error('Failed to fetch note');
  }

  return response.json();
};

// Update an existing note
export const updateNote = async (id, noteData) => {
  const response = await fetch(`${API_BASE_URL}/notes/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(noteData),
  });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Note not found');
    }
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to update note');
  }

  return response.json();
};

// Delete a note by ID
export const deleteNote = async (id) => {
  const response = await fetch(`${API_BASE_URL}/notes/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Note not found');
    }
    throw new Error('Failed to delete note');
  }

  return response.json();
};
