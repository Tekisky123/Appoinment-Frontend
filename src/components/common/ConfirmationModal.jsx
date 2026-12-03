import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, X, AlertTriangle } from 'lucide-react';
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
  presets = [],
  onConfirm,
  onCancel,
}) => {
  const { t, isRtl } = useLanguage();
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
    warning: <AlertTriangle className="w-5 h-5 text-amber-600" />,
    danger: <AlertCircle className="w-5 h-5 text-rose-600" />,
    success: <CheckCircle2 className="w-5 h-5 text-emerald-600" />,
  };

  const iconBg = {
    warning: 'bg-amber-50 border-amber-200',
    danger: 'bg-rose-50 border-rose-200',
    success: 'bg-emerald-50 border-emerald-200',
  };

  const confirmBtnStyles = {
    warning: 'bg-amber-600 hover:bg-amber-700 text-white',
    danger: 'bg-rose-600 hover:bg-rose-700 text-white',
    success: 'bg-emerald-600 hover:bg-emerald-700 text-white',
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/50 backdrop-blur-[2px]"
    >
      <div
        role="dialog"
        aria-modal="true"
        className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto p-4 sm:p-5 shadow-xl border border-slate-200"
      >
        <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg border flex-shrink-0 ${iconBg[type]}`}>
              {icons[type]}
            </div>
            <h3 className="text-sm sm:text-base font-semibold text-slate-900 leading-snug">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleCancel}
            aria-label="Close"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="py-4 space-y-3">
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{message}</p>

          {showInput && presets.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {presets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setInputValue(preset)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                    inputValue === preset
                      ? 'bg-gov-50 border-gov-300 text-gov-900'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          )}

          {showInput && (
            <div>
              {inputLabel && (
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  {inputLabel}
                </label>
              )}
              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={inputPlaceholder}
                rows={3}
                className="w-full text-base sm:text-sm p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gov-600/20 focus:border-gov-700 outline-none text-slate-800 bg-white"
                autoFocus
              />
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={handleCancel}
            className="min-h-[42px] px-4 py-2 rounded-lg border border-slate-200 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            {cancelText || t('cancelBtn')}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className={`min-h-[42px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold shadow-sm transition-colors cursor-pointer ${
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
