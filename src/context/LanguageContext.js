import React, { createContext, useContext } from "react";
import translations from "../translations.json";

const LanguageContext = createContext();

const getText = (key) => {
  return translations.en?.[key] || key;
};

export function LanguageProvider({ children }) {
  const language = "en";
  const setLanguage = () => {};

  const translate = async (text) => {
    return getText(text);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, getText, translate }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

