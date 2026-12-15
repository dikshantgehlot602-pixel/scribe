
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import { useSearchParams } from 'react-router-dom';

import { fetchNotes, deleteNote as apiDeleteNote } from '../api/notes';
import { useAuth } from './AuthContext';

const NotesContext = createContext(null);

export const NotesProvider = ({ children }) => {
  const { user, loading: authLoading } = useAuth();
  const [searchParams] = useSearchParams();

  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // URL filters ko read karo
  const queryString = searchParams.toString();

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      setNotes([]);
      setError(null);
      setLoading(false);
      return;
    }

    const loadNotes = async () => {
      try {
        setLoading(true);
        setError(null);

        const params = new URLSearchParams(queryString);

        const filters = {
          search: params.get('search') || '',
          tags: params.getAll('tag'),
          from: params.get('from') || '',
          to: params.get('to') || '',
        };

        const data = await fetchNotes(filters);
        setNotes(data);
      } catch (err) {
        setError(err.message || 'Failed to load notes');
      } finally {
        setLoading(false);
      }
    };

    loadNotes();
  }, [user, authLoading, queryString]);

  const addNote = useCallback((newNote) => {
    setNotes((prev) =>
      [newNote, ...prev].sort(
        (a, b) => new Date(b.created_at) - new Date(a.created_at)
      )
    );
  }, []);

  const removeNote = useCallback((id) => {
    setNotes((prev) => prev.filter((note) => note.id !== id));
  }, []);

  const updateNoteInState = useCallback((updatedNote) => {
    setNotes((prev) =>
      prev
        .map((note) => note.id === updatedNote.id ? updatedNote : note)
        .sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        )
    );
  }, []);

  const deleteNote = useCallback(async (id) => {
    try {
      await apiDeleteNote(id);
      removeNote(id);
      return true;
    } catch (err) {
      throw new Error(err.message || 'Failed to delete note');
    }
  }, [removeNote]);

  const value = {
    notes,
    loading: authLoading || loading,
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

export const useNotes = () => {
  const context = useContext(NotesContext);

  if (!context) {
    throw new Error('useNotes must be used within a NotesProvider');
  }

  return context;
};

export default NotesContext;
