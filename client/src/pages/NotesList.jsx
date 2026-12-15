
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { useNotes } from '../context/NotesContext';
import { useToast } from '../context/ToastContext';

import NoteCard from '../components/NoteCard';
import ConfirmModal from '../components/ConfirmModal';
import EmptyState from '../components/EmptyState';

// Available tags
const AVAILABLE_TAGS = [
  'Work',
  'Personal',
  'Study',
  'Finance',
  'Ideas',
  'Travel',
  'Fitness',
  'Projects',
];

// Page displaying notes with search and filters
const NotesList = () => {
  const { notes, loading, error, deleteNote } = useNotes();
  const { showToast } = useToast();

  const [searchParams, setSearchParams] = useSearchParams();
  const [confirmNote, setConfirmNote] = useState(null);

  // Read current filters from URL
  const search = searchParams.get('search') || '';
  const selectedTags = searchParams.getAll('tag');
  const from = searchParams.get('from') || '';
  const to = searchParams.get('to') || '';

  // Update URL filters
  const updateFilters = (updates) => {
    const params = new URLSearchParams(searchParams);

    Object.entries(updates).forEach(([key, value]) => {
      params.delete(key);

      if (Array.isArray(value)) {
        value.forEach((item) => {
          if (item) params.append(key, item);
        });
      } else if (value) {
        params.set(key, value);
      }
    });

    setSearchParams(params);
  };

  // Toggle selected tags
  const handleTagChange = (tag) => {
    const updatedTags = selectedTags.includes(tag)
      ? selectedTags.filter((item) => item !== tag)
      : [...selectedTags, tag];

    updateFilters({ tag: updatedTags });
  };

  // Clear all filters
  const clearFilters = () => {
    setSearchParams({});
  };

  const hasFilters = Boolean(search || selectedTags.length || from || to);

  // Confirmation modal
  const openConfirm = (note) => {
    setConfirmNote(note);
  };

  const closeConfirm = () => {
    setConfirmNote(null);
  };

  // Delete note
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
    return (
      <div className="empty-state">
        <div className="empty-state-icon">⚠️</div>
        <h2 className="empty-state-title">Error</h2>
        <p className="empty-state-desc">{error}</p>
        <button
          className="btn"
          onClick={() => window.location.reload()}
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">Your Notes</h1>
        <p className="page-subtitle">
          Search, filter and manage your notes below
        </p>
      </div>

      {/* Search and filters */}
      <section className="notes-filters">
        <div className="filter-group">
          <label htmlFor="notes-search">Search notes</label>
          <input
            id="notes-search"
            type="search"
            placeholder="Search by title or content..."
            value={search}
            onChange={(e) =>
              updateFilters({ search: e.target.value })
            }
          />
        </div>

        <div className="filter-group">
          <label>Filter by tags</label>

          <div className="tag-filter-list">
            {AVAILABLE_TAGS.map((tag) => (
              <label key={tag} className="tag-filter-option">
                <input
                  type="checkbox"
                  checked={selectedTags.includes(tag)}
                  onChange={() => handleTagChange(tag)}
                />
                <span>{tag}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="date-filter-row">
          <div className="filter-group">
            <label htmlFor="date-from">From date</label>
            <input
              id="date-from"
              type="date"
              value={from}
              max={to || undefined}
              onChange={(e) =>
                updateFilters({ from: e.target.value })
              }
            />
          </div>

          <div className="filter-group">
            <label htmlFor="date-to">To date</label>
            <input
              id="date-to"
              type="date"
              value={to}
              min={from || undefined}
              onChange={(e) =>
                updateFilters({ to: e.target.value })
              }
            />
          </div>
        </div>

        <div className="filter-actions">
          <p className="results-count">
            Showing <strong>{notes.length}</strong> notes
          </p>

          {hasFilters && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          )}
        </div>
      </section>

      {/* Notes results */}
      {notes.length === 0 ? (
        hasFilters ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <h2 className="empty-state-title">No matching notes</h2>
            <p className="empty-state-desc">
              Try changing your search or filters to find your notes.
            </p>
            <button className="btn" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        ) : (
          <EmptyState />
        )
      ) : (
        <div className="notes-grid">
          {notes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              onDelete={openConfirm}
            />
          ))}
        </div>
      )}

      {/* Delete confirmation */}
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
