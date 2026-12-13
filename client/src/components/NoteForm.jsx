import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createNote, updateNote, fetchNoteById } from '../api/notes';
import { useNotes } from '../context/NotesContext';
import { useToast } from '../context/ToastContext';

// Reusable form for creating and editing notes
const NoteForm = ({ onSuccess }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const { addNote, updateNote: updateNoteInContext } = useNotes();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    title: '',
    body: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch existing note data when in edit mode
  useEffect(() => {
    if (!id) return;
    const loadNote = async () => {
      try {
        setLoading(true);
        const note = await fetchNoteById(id);
        setFormData({
          title: note.title || '',
          body: note.body || '',
        });
      } catch (err) {
        showToast(err.message || 'Failed to load note', 'error');
      } finally {
        setLoading(false);
      }
    };
    loadNote();
  }, [id, showToast]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isEdit) {
        const updated = await updateNote(id, formData);
        updateNoteInContext(updated);
        showToast('Note updated successfully!', 'success');
      } else {
        const created = await createNote(formData);
        addNote(created);
        showToast('Note created successfully!', 'success');
      }
      if (onSuccess) onSuccess();
      navigate('/');
    } catch (err) {
      showToast(err.message || 'An error occurred', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="note-form-container">
      <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111827', marginBottom: '1.5rem' }}>
        {isEdit ? 'Edit Note' : 'Create Note'}
      </h2>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="title">
            Title
          </label>
          <input
            type="text"
            id="title"
            name="title"
            className="form-input"
            value={formData.title}
            onChange={handleInputChange}
            placeholder="Enter note title"
            disabled={loading}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="body">
            Body
          </label>
          <textarea
            id="body"
            name="body"
            className="form-textarea"
            value={formData.body}
            onChange={handleInputChange}
            placeholder="Write your note here..."
            disabled={loading}
            required
          />
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
          <button
            type="submit"
            className="btn"
            disabled={loading}
            style={{ flex: 1 }}
          >
            {loading ? 'Saving...' : isEdit ? 'Update Note' : 'Create Note'}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/')}
            disabled={loading}
            style={{ flex: 1 }}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default NoteForm;