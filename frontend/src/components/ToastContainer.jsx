import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export default function ToastContainer({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  const renderIcon = (type) => {
    if (type === 'success') return <CheckCircle2 size={18} aria-hidden="true" />;
    if (type === 'error') return <AlertCircle size={18} aria-hidden="true" />;
    return <Info size={18} aria-hidden="true" />;
  };

  return (
    <div className="toast-container" id="toast-container" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.type} skillora-toast`}>
          <span className="skillora-toast-icon">{renderIcon(t.type)}</span>
          <div className="skillora-toast-msg">{t.message}</div>
          <button
            type="button"
            className="skillora-toast-close"
            onClick={() => onDismiss(t.id)}
            aria-label="Close notification"
          >
            <X size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}
