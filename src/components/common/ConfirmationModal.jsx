import React, { useState } from 'react';
import { AlertCircle, CheckCircle, X, AlertTriangle } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const ConfirmationModal = ({
  isOpen,
  title,
  message,
  confirmText,
  cancelText,
  type = 'warning', // 'warning' | 'danger' | 'success'
  showInput = false,
  inputPlaceholder = '',
  inputLabel = '',
  onConfirm,
  onCancel,
}) => {
  const { t } = useLanguage();
  const [inputValue, setInputValue] = useState('');

  if (!isOpen) return null;

  const handleConfirm = () => {
    onConfirm(showInput ? inputValue : undefined);
    setInputValue('');
  };

  const handleCancel = () => {
    onCancel();
    setInputValue('');
  };

  const icons = {
    warning: <AlertTriangle className="w-6 h-6 text-amber-700" aria-hidden="true" />,
    danger: <AlertCircle className="w-6 h-6 text-red-700" aria-hidden="true" />,
    success: <CheckCircle className="w-6 h-6 text-emerald-700" aria-hidden="true" />,
  };

  const confirmBtnStyles = {
    warning: 'bg-amber-700 hover:bg-amber-800 text-white',
    danger: 'bg-red-700 hover:bg-red-800 text-white',
    success: 'bg-emerald-700 hover:bg-emerald-800 text-white',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="bg-white rounded-md max-w-md w-full p-5 border border-slate-300 shadow-sm">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-1.5 rounded bg-slate-100 border border-slate-200 flex-shrink-0">
              {icons[type]}
            </div>
            <h3 id="confirm-modal-title" className="text-base font-bold text-slate-900 leading-tight">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleCancel}
            aria-label="Close dialog"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-4">
          <p className="text-sm text-slate-700 leading-relaxed">{message}</p>

          {showInput && (
            <div className="mt-4">
              {inputLabel && (
                <label htmlFor="confirm-modal-input" className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5">
                  {inputLabel}
                </label>
              )}
              <textarea
                id="confirm-modal-input"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={inputPlaceholder}
                rows={3}
                className="w-full text-sm p-3 bg-white border border-slate-400 rounded focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none text-slate-900 font-devanagari"
                autoFocus
              />
            </div>
          )}
        </div>

        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2.5 pt-2 border-t border-slate-200">
          <button
            type="button"
            onClick={handleCancel}
            className="sm:flex-1 min-h-[44px] px-4 py-2.5 rounded border border-slate-400 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {cancelText || t('cancelBtn')}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className={`sm:flex-1 min-h-[44px] px-4 py-2.5 rounded text-sm font-semibold transition-colors cursor-pointer ${
              confirmBtnStyles[type]
            }`}
          >
            {confirmText || t('confirmBtn')}
          </button>
        </div>
      </div>
    </div>
  );
};
