import marathi from './marathi.json';
import english from './english.json';
import hindi from './hindi.json';
import urdu from './urdu.json';

export const SUPPORTED_LANGUAGES = [
  { code: 'mr', label: 'मराठी', nativeLabel: 'मराठी', dir: 'ltr' },
  { code: 'en', label: 'English', nativeLabel: 'English', dir: 'ltr' },
  { code: 'hi', label: 'हिन्दी', nativeLabel: 'हिन्दी', dir: 'ltr' },
  { code: 'ur', label: 'اردو', nativeLabel: 'اردو', dir: 'rtl' }
];

export const DEFAULT_LANGUAGE = 'mr';

export const translations = {
  mr: marathi,
  en: english,
  hi: hindi,
  ur: urdu
};

export const getLanguageDir = (lang) => (lang === 'ur' ? 'rtl' : 'ltr');

export const translate = (language, key, vars = null) => {
  const dict = translations[language] || translations[DEFAULT_LANGUAGE];
  let value = dict?.[key] ?? translations.en?.[key] ?? key;

  if (vars && typeof value === 'string') {
    value = value.replace(/\{(\w+)\}/g, (_, token) =>
      vars[token] !== undefined && vars[token] !== null ? String(vars[token]) : ''
    );
  }

  return value;
};
