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
    warning: <AlertTriangle className="w-8 h-8 text-amber-500" />,
    danger: <AlertCircle className="w-8 h-8 text-rose-600" />,
    success: <CheckCircle className="w-8 h-8 text-emerald-600" />,
  };

  const confirmBtnStyles = {
    warning: 'bg-amber-600 hover:bg-amber-700 text-white shadow-amber-600/25',
    danger: 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/25',
    success: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/25',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-slate-100 transform transition-all animate-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-full bg-slate-50 border border-slate-100">
              {icons[type]}
            </div>
            <h3 className="text-base font-bold text-slate-800 leading-tight">
              {title}
            </h3>
          </div>
          <button
            onClick={handleCancel}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-4">
          <p className="text-sm text-slate-600 leading-relaxed">{message}</p>

          {showInput && (
            <div className="mt-3.5">
              {inputLabel && (
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {inputLabel}
                </label>
              )}
              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={inputPlaceholder}
                rows={3}
                className="w-full text-xs sm:text-sm p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-gov-700 focus:border-gov-700 outline-none text-slate-800"
                autoFocus
              />
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 pt-2">
          <button
            type="button"
            onClick={handleCancel}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
          >
            {cancelText || t('cancelBtn')}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className={`flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold shadow-md transition-all active:scale-95 ${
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
