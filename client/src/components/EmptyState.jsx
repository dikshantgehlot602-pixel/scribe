import { Link } from 'react-router-dom';

// Empty state displayed when no notes exist
const EmptyState = () => {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">📝</div>
      <h2 className="empty-state-title">No notes yet</h2>
      <p className="empty-state-desc">Create your first note to get started.</p>
      <Link to="/notes/new" className="btn">
        Create Note
      </Link>
    </div>
  );
};

export default EmptyState;