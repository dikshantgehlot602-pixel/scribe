// Toast component renders notification toasts at the top-right corner.
// Uses createPortal to render into document.body so toasts persist across route changes.
import { createPortal } from 'react-dom';
import { useToast } from '../context/ToastContext';

const Toast = () => {
  const { toasts, removeToast } = useToast();

  if (!toasts || toasts.length === 0) return null;

  return createPortal(
    <div className="toast-container">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast toast-${toast.type}`}
          onClick={() => removeToast(toast.id)}
          role="alert"
        >
          {toast.message}
        </div>
      ))}
    </div>,
    document.body
  );
};

export default Toast;