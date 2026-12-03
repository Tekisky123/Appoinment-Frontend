import React from 'react';
import { Globe, ChevronDown } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const LanguageSwitcher = ({ className = '', variant = 'light' }) => {
  const { language, languages, changeLanguage } = useLanguage();
  const isDark = variant === 'dark';

  return (
    <div className={`relative inline-flex items-center flex-shrink-0 ${className}`}>
      <Globe
        className={`w-3.5 h-3.5 pointer-events-none absolute left-2.5 ${
          isDark ? 'text-amber-300' : 'text-slate-500'
        }`}
      />
      <select
        value={language}
        onChange={(e) => changeLanguage(e.target.value)}
        aria-label="Language"
        className={`appearance-none min-h-[38px] sm:min-h-[34px] pl-8 pr-7 py-1.5 rounded-lg border text-sm sm:text-xs font-semibold transition-colors cursor-pointer focus:outline-none focus:ring-2 ${
          isDark
            ? 'bg-gov-950/70 border-white/20 text-white hover:bg-gov-950 focus:ring-amber-400/50'
            : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50 focus:ring-gov-700/20'
        }`}
      >
        {languages.map((lang) => (
          <option key={lang.code} value={lang.code} className="text-slate-900 bg-white">
            {lang.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className={`w-3.5 h-3.5 pointer-events-none absolute right-2 ${
          isDark ? 'text-slate-300' : 'text-slate-500'
        }`}
      />
    </div>
  );
};
