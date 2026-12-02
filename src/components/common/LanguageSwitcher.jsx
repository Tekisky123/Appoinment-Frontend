import React from 'react';
import { useLanguage } from '../../context/LanguageContext';

export const LanguageSwitcher = ({ className = '', variant = 'light' }) => {
  const { language, changeLanguage } = useLanguage();

  const isDark = variant === 'dark';

  return (
    <div
      role="group"
      aria-label="Language selector"
      className={`inline-flex items-center rounded-lg p-0.5 border text-xs font-medium flex-shrink-0 ${
        isDark
          ? 'bg-gov-950/60 border-white/15 text-slate-300'
          : 'bg-slate-100 border-slate-200 text-slate-600'
      } ${className}`}
    >
      <button
        type="button"
        onClick={() => changeLanguage('mr')}
        className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
          language === 'mr'
            ? isDark
              ? 'bg-white text-gov-900 font-semibold shadow-sm'
              : 'bg-white text-gov-900 font-semibold shadow-sm'
            : isDark
            ? 'hover:text-white'
            : 'hover:text-slate-900'
        }`}
      >
        मराठी
      </button>
      <button
        type="button"
        onClick={() => changeLanguage('en')}
        className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
          language === 'en'
            ? isDark
              ? 'bg-white text-gov-900 font-semibold shadow-sm'
              : 'bg-white text-gov-900 font-semibold shadow-sm'
            : isDark
            ? 'hover:text-white'
            : 'hover:text-slate-900'
        }`}
      >
        EN
      </button>
    </div>
  );
};
