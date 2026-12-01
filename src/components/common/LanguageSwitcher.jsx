import React from 'react';
import { Languages } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const LanguageSwitcher = ({ className = '', dark = false }) => {
  const { language, toggleLanguage } = useLanguage();

  return (
    <button
      onClick={toggleLanguage}
      type="button"
      aria-label={language === 'mr' ? 'Switch language to English' : 'भाषा मराठीत बदला'}
      className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap flex-shrink-0 cursor-pointer ${
        dark
          ? 'bg-slate-800 text-white border-slate-600 hover:bg-slate-700'
          : 'bg-white text-slate-900 border-slate-400 hover:bg-slate-100'
      } ${className}`}
    >
      <Languages className="w-4 h-4 flex-shrink-0 text-amber-700" aria-hidden="true" />
      <span>{language === 'mr' ? 'मराठी' : 'English'}</span>
      <span className={`text-[11px] font-normal ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
        ({language === 'mr' ? 'EN' : 'मरा'})
      </span>
    </button>
  );
};
