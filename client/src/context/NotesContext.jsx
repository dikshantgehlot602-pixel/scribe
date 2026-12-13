// NotesContext manages shared notes state across pages.
// NotesList reads from it; CreateNote/EditNote write to it.
// This eliminates artificial delays when creating or deleting notes.
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { fetchNotes, createNote, updateNote, deleteNote as apiDeleteNote } from '../api/notes';

const NotesContext = createContext(null);

export const NotesProvider = ({ children }) => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch all notes on mount
  useEffect(() => {
    const loadNotes = async () => {
      try {
        setLoading(true);
        const data = await fetchNotes();
        setNotes(data);
      } catch (err) {
        setError(err.message || 'Failed to load notes');
      } finally {
        setLoading(false);
      }
    };
    loadNotes();
  }, []);

  // Add a newly created note to state immediately
  const addNote = useCallback((newNote) => {
    setNotes((prev) => [newNote, ...prev].sort((a, b) => {
      return new Date(b.created_at) - new Date(a.created_at);
    }));
  }, []);

  // Remove a deleted note from state immediately
  const removeNote = useCallback((id) => {
    setNotes((prev) => prev.filter((note) => note.id !== id));
  }, []);

  // Update a note in state immediately
  const updateNoteInState = useCallback((updatedNote) => {
    setNotes((prev) =>
      prev.map((note) =>
        note.id === updatedNote.id ? updatedNote : note
      ).sort((a, b) => {
        return new Date(b.created_at) - new Date(a.created_at);
      })
    );
  }, []);

  // Delete a note via API and remove from state on success
  const deleteNote = useCallback(async (id) => {
    try {
      await apiDeleteNote(id);
      removeNote(id);
      return true;
    } catch (err) {
      throw new Error(err.message || 'Failed to delete note');
    }
  }, [apiDeleteNote, removeNote]);

  const value = {
    notes,
    loading,
    error,
    addNote,
    updateNote: updateNoteInState,
    deleteNote,
  };

  return (
    <NotesContext.Provider value={value}>
      {children}
    </NotesContext.Provider>
  );
};

// Custom hook to use notes context
export const useNotes = () => {
  const context = useContext(NotesContext);
  if (!context) {
    throw new Error('useNotes must be used within a NotesProvider');
  }
  return context;
};

export default NotesContext;