import React from 'react';
import { Languages } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const LanguageSwitcher = ({ className = '' }) => {
  const { language, toggleLanguage } = useLanguage();

  return (
    <button
      onClick={toggleLanguage}
      type="button"
      aria-label="Switch Language"
      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold tracking-wide border transition-all duration-200 active:scale-95 whitespace-nowrap flex-shrink-0 ${
        language === 'mr'
          ? 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100 shadow-sm'
          : 'bg-blue-50 text-blue-900 border-blue-300 hover:bg-blue-100 shadow-sm'
      } ${className}`}
    >
      <Languages className="w-3.5 h-3.5 flex-shrink-0" />
      <span>{language === 'mr' ? 'मराठी' : 'English'}</span>
      <span className="text-[10px] opacity-60">
        ({language === 'mr' ? 'EN' : 'मरा'})
      </span>
    </button>
  );
};
