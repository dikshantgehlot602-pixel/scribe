import { Link, useNavigate } from 'react-router-dom';
import { formatDate } from '../utils/dateFormat';

// Individual note card displayed in the notes list
const NoteCard = ({ note, onDelete }) => {
  const navigate = useNavigate();

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    onDelete(note);
  };

  return (
    <article className="card" style={{ cursor: 'default' }}>
      <div className="card-content">
        <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827', marginBottom: '0.5rem', display: '-webkit-box', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {note.title}
        </h3>
        <p style={{ color: '#4b5563', fontSize: '0.95rem', marginBottom: '1rem', lineHeight: '1.5', display: '-webkit-box', overflow: 'hidden', textOverflow: 'ellipsis', WebkitLineClamp: '3' }}>
          {note.body}
        </p>
        <span style={{ fontSize: '0.8rem', color: '#6b7280', display: 'block', marginBottom: '1rem' }}>
          {formatDate(note.created_at)}
        </span>
        <div className="note-actions" style={{ display: 'flex', gap: '0.5rem' }}>
          <Link to={`/notes/${note.id}/edit`} className="btn btn-sm btn-secondary" style={{ padding: '0.5rem 0.75rem', fontSize: '0.875rem', flex: 1 }} onClick={(e) => e.stopPropagation()}>
            Edit
          </Link>
          <button className="btn btn-sm btn-danger" onClick={handleDeleteClick} style={{ padding: '0.5rem 0.75rem', fontSize: '0.875rem', flex: 1 }}>
            Delete
          </button>
        </div>
      </div>
    </article>
  );
};

export default NoteCard;