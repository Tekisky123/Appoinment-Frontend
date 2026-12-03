import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  DEFAULT_LANGUAGE,
  SUPPORTED_LANGUAGES,
  getLanguageDir,
  translate
} from '../lang';

const LanguageContext = createContext();
const STORAGE_KEY = 'zp_language';

const normalizeLanguage = (lang) => {
  if (SUPPORTED_LANGUAGES.some((item) => item.code === lang)) {
    return lang;
  }
  return DEFAULT_LANGUAGE;
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    try {
      return normalizeLanguage(localStorage.getItem(STORAGE_KEY));
    } catch {
      return DEFAULT_LANGUAGE;
    }
  });

  const dir = getLanguageDir(language);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
      document.documentElement.dir = dir;
    }
  }, [language, dir]);

  const changeLanguage = useCallback((nextLang) => {
    const valid = normalizeLanguage(nextLang);
    setLanguage(valid);
    try {
      localStorage.setItem(STORAGE_KEY, valid);
    } catch {
      // Ignore storage write errors in restricted browsing modes
    }
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguage((prev) => {
      const idx = SUPPORTED_LANGUAGES.findIndex((item) => item.code === prev);
      const next = SUPPORTED_LANGUAGES[(idx + 1) % SUPPORTED_LANGUAGES.length].code;
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  }, []);

  const t = useCallback(
    (key, vars = null) => translate(language, key, vars),
    [language]
  );

  return (
    <LanguageContext.Provider
      value={{
        language,
        dir,
        isRtl: dir === 'rtl',
        languages: SUPPORTED_LANGUAGES,
        changeLanguage,
        toggleLanguage,
        t
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
