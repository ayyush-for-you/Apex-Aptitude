import { useEffect } from 'react';
import { X } from 'lucide-react';
import { PressButton } from './PressButton';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  details?: React.ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  confirmVariant?: 'primary' | 'danger';
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  description,
  details,
  confirmLabel,
  cancelLabel = 'Cancel',
  confirmVariant = 'primary',
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="liquid-glass-panel w-full max-w-md rounded-[28px] p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 id="modal-title" className="text-lg font-medium text-white">
            {title}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close dialog"
            className="liquid-glass rounded-full p-2 text-white/80 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-white/75">{description}</p>
        {details && <div className="mt-4">{details}</div>}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <PressButton type="button" variant="secondary" onClick={onCancel}>
            {cancelLabel}
          </PressButton>
          <PressButton type="button" variant={confirmVariant} onClick={onConfirm}>
            {confirmLabel}
          </PressButton>
        </div>
      </div>
    </div>
  );
}
