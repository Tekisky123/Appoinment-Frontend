import React from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';
import { useQueue } from '../../context/QueueContext';

export const ToastNotification = () => {
  const { toast, closeToast } = useQueue();

  if (!toast) return null;

  const icons = {
    success: <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />,
    warning: <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />,
    error: <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />,
    info: <Info className="w-4 h-4 text-gov-700 flex-shrink-0" />,
  };

  const borders = {
    success: 'border-emerald-200 bg-white text-slate-800',
    warning: 'border-amber-200 bg-white text-slate-800',
    error: 'border-rose-200 bg-white text-slate-800',
    info: 'border-slate-200 bg-white text-slate-800',
  };

  return (
    <div className="no-print fixed top-4 right-4 left-4 sm:left-auto sm:w-96 z-50 pointer-events-none">
      <div
        className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-xl border shadow-lg ${
          borders[toast.type] || borders.info
        }`}
      >
        <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium leading-snug">
          {icons[toast.type] || icons.info}
          <span>{toast.message}</span>
        </div>
        <button
          type="button"
          onClick={closeToast}
          aria-label="Close notification"
          className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
