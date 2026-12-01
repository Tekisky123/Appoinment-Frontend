import React from 'react';
import { ZpLogo } from './ZpLogo';
import { LanguageSwitcher } from './LanguageSwitcher';
import { useLanguage } from '../../context/LanguageContext';

/**
 * Official Indian tricolor horizontal band (flat solid segments, zero gradients)
 */
export const GovTricolorStrip = () => (
  <div className="w-full grid grid-cols-3 h-1" aria-hidden="true">
    <div className="bg-[#FF9933]" />
    <div className="bg-white border-b border-slate-200" />
    <div className="bg-[#138808]" />
  </div>
);

/**
 * Standardized Government Masthead for public citizen screens
 */
export const PublicGovHeader = ({ rightSlot = null }) => {
  const { t } = useLanguage();

  return (
    <header className="bg-white border-b-2 border-slate-800">
      <GovTricolorStrip />
      <div className="bg-slate-100 border-b border-slate-300">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 py-1 flex items-center justify-between text-[11px] sm:text-xs font-medium text-slate-700">
          <span className="font-devanagari">महाराष्ट्र शासन | Government of Maharashtra</span>
          <span className="hidden sm:inline text-slate-600">{t('queueSystemTitle')}</span>
        </div>
      </div>
      <div className="max-w-5xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <ZpLogo size={42} className="sm:w-11 sm:h-11" />
          <div className="min-w-0 leading-tight">
            <span className="text-sm sm:text-base font-bold text-slate-900 font-devanagari block truncate">
              {t('govTitle')}
            </span>
            <p className="text-xs font-semibold text-amber-800 truncate">
              {t('ceoOffice')}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {rightSlot}
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
};
