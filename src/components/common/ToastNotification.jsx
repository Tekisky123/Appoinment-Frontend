import React from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';
import { useQueue } from '../../context/QueueContext';

export const ToastNotification = () => {
  const { toast, closeToast } = useQueue();

  if (!toast) return null;

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-emerald-700 flex-shrink-0" aria-hidden="true" />,
    warning: <AlertTriangle className="w-5 h-5 text-amber-700 flex-shrink-0" aria-hidden="true" />,
    error: <AlertCircle className="w-5 h-5 text-red-700 flex-shrink-0" aria-hidden="true" />,
    info: <Info className="w-5 h-5 text-slate-800 flex-shrink-0" aria-hidden="true" />,
  };

  const borders = {
    success: 'border-slate-300 border-l-4 border-l-emerald-700 bg-white text-slate-900',
    warning: 'border-slate-300 border-l-4 border-l-amber-600 bg-white text-slate-900',
    error: 'border-slate-300 border-l-4 border-l-red-700 bg-white text-slate-900',
    info: 'border-slate-300 border-l-4 border-l-slate-800 bg-white text-slate-900',
  };

  return (
    <div
      className="fixed top-3 inset-x-0 z-50 flex justify-center px-3 pointer-events-none"
      role="status"
      aria-live="polite"
    >
      <div
        className={`pointer-events-auto max-w-md w-full flex items-center justify-between gap-3 px-4 py-3 rounded border shadow-sm ${
          borders[toast.type] || borders.info
        }`}
      >
        <div className="flex items-center gap-2.5 text-sm font-medium leading-snug">
          {icons[toast.type] || icons.info}
          <span>{toast.message}</span>
        </div>
        <button
          onClick={closeToast}
          type="button"
          aria-label="Close notification"
          className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
