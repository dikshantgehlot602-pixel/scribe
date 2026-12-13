import { useState } from 'react';
import { useNotes } from '../context/NotesContext';
import { useToast } from '../context/ToastContext';
import NoteCard from '../components/NoteCard';
import ConfirmModal from '../components/ConfirmModal';
import EmptyState from '../components/EmptyState';

// Page displaying all notes with CRUD actions
const NotesList = () => {
  const { notes, loading, error, deleteNote } = useNotes();
  const { showToast } = useToast();
  const [confirmNote, setConfirmNote] = useState(null);

  // Open confirmation modal for a specific note
  const openConfirm = (note) => {
    setConfirmNote(note);
  };

  // Close confirmation modal
  const closeConfirm = () => {
    setConfirmNote(null);
  };

  // Handle note deletion - delete via API and remove from state on success
  const handleDelete = async (id) => {
    try {
      await deleteNote(id);
      closeConfirm();
      showToast('Note deleted successfully!', 'delete');
    } catch (err) {
      showToast(err.message || 'Failed to delete note', 'error');
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading notes...</p>
      </div>
    );
  }

  if (error) {
    showToast(error, 'error');
    return (
      <div className="empty-state">
        <div className="empty-state-icon">⚠️</div>
        <h2 className="empty-state-title">Error</h2>
        <p className="empty-state-desc">{error}</p>
        <button className="btn" onClick={() => window.location.reload()}>
          Try Again
        </button>
      </div>
    );
  }

  if (notes.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">Your Notes</h1>
        <p className="page-subtitle">Manage your notes below</p>
      </div>
      <div className="notes-grid">
        {notes.map((note) => (
          <NoteCard
            key={note.id}
            note={note}
            onDelete={openConfirm}
          />
        ))}
      </div>

      {confirmNote && (
        <ConfirmModal
          isOpen={true}
          noteTitle={confirmNote.title}
          onConfirm={() => handleDelete(confirmNote.id)}
          onCancel={closeConfirm}
        />
      )}
    </div>
  );
};

export default NotesList;