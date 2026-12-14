import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { languages, languageMeta, type Language, type Localized } from '@/content/i18n';
import { ui } from '@/content/ui';

const STORAGE_KEY = 'bz-lang';

interface LangContextValue {
  lang: Language;
  dir: 'ltr' | 'rtl';
  setLang: (l: Language) => void;
  t: (key: string) => string;
  L: (value: Localized) => string;
}

const LanguageContext = createContext<LangContextValue>({
  lang: 'en',
  dir: 'ltr',
  setLang: () => {},
  t: (k) => k,
  L: (v) => v.en,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as Language | null;
    return saved && languages.includes(saved) ? saved : 'en';
  });

  const dir = languageMeta[lang].dir;

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    localStorage.setItem(STORAGE_KEY, lang);
  }, [lang, dir]);

  const value: LangContextValue = {
    lang,
    dir,
    setLang: setLangState,
    t: (key) => ui[lang][key] ?? ui.en[key] ?? key,
    L: (v) => v[lang] ?? v.en,
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export const useLanguage = () => useContext(LanguageContext);
