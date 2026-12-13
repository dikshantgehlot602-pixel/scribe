// Custom confirmation modal to replace the browser's default confirm() dialog
// Props:
//   isOpen: boolean - whether the modal is visible
//   onConfirm: function - called when user clicks Delete
//   onCancel: function - called when user clicks Cancel
//   noteTitle: string - title of the note being deleted (shown in message)
import { createPortal } from 'react-dom';

const ConfirmModal = ({ isOpen, onConfirm, onCancel, noteTitle }) => {
  if (!isOpen) return null;

  // Render directly to document.body via React Portal so the modal is not
  // affected by parent container transforms, overflow, or layout styles.
  // stopPropagation on overlay and modal content prevents React synthetic
  // events from bubbling up to background NoteCard click handlers.
  return createPortal(
    (
      <div
        className="confirm-modal-overlay"
        role="dialog"
        aria-modal="true"
        aria-label="Confirm deletion"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="confirm-modal"
          onClick={(e) => e.stopPropagation()}
        >
          <h2 className="confirm-modal-title">Delete Note</h2>
          <p className="confirm-modal-message">
            Are you sure you want to delete <strong>"{noteTitle}"</strong>? This action cannot be undone.
          </p>
          <div className="confirm-modal-actions">
            <button className="btn btn-secondary" onClick={onCancel}>
              Cancel
            </button>
            <button className="btn btn-danger" onClick={onConfirm}>
              Delete
            </button>
          </div>
        </div>
      </div>
    ),
    document.body
  );
};

export default ConfirmModal;