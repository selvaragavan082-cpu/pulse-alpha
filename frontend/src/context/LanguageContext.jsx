import React, { createContext, useContext, useState } from 'react';
import { TRANSLATIONS } from '../utils/translations';

const LanguageContext = createContext();
const LANG_STORAGE_KEY = 'pulsealpha_preferred_lang';

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(null);
  const [preferredLang, setPreferredLang] = useState(
    () => localStorage.getItem(LANG_STORAGE_KEY) || 'en'
  );

  const selectLanguage = (langCode) => {
    setLanguage(langCode);
    setPreferredLang(langCode);
    localStorage.setItem(LANG_STORAGE_KEY, langCode);
  };

  const resetLanguage = () => {
    setLanguage(null);
  };

  const t = (key) => {
    const activeDict = TRANSLATIONS[language || preferredLang] || TRANSLATIONS.en;
    return activeDict[key] !== undefined ? activeDict[key] : TRANSLATIONS.en[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, preferredLang, selectLanguage, resetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);