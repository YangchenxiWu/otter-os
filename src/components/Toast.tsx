import { useEffect, useState } from 'react';
import type { Toast as ToastType } from '../types';
import { X } from 'lucide-react';

interface Props {
  toast: ToastType;
  onRemove: (id: string) => void;
}

export function ToastItem({ toast, onRemove }: Props) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => { setExiting(true); setTimeout(() => onRemove(toast.id), 300); }, 3000);
    return () => clearTimeout(timer);
  }, [toast.id, onRemove]);

  const colors = {
    info: 'border-river-400/30',
    success: 'border-kelp-400/30',
    warn: 'border-sun-400/30',
    error: 'border-coral-400/30',
  };

  return (
    <div className={`${exiting ? 'toast-exit' : 'toast-enter'} card-panel px-4 py-3 border-l-2 ${colors[toast.type]} text-sm flex items-center gap-3 shadow-lg`}>
      <span className="flex-1 text-[13px] font-medium text-cream/90">{toast.message}</span>
      <button
        onClick={() => { setExiting(true); setTimeout(() => onRemove(toast.id), 300); }}
        className="opacity-40 hover:opacity-100 transition-opacity text-cream-dim"
      >
        <X size={14} />
      </button>
    </div>
  );
}

interface ContainerProps {
  toasts: ToastType[];
  onRemove: (id: string) => void;
}

export function ToastContainer({ toasts, onRemove }: ContainerProps) {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto">
          <ToastItem toast={t} onRemove={onRemove} />
        </div>
      ))}
    </div>
  );
}
