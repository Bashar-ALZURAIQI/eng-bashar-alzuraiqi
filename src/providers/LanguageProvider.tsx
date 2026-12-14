import { useLayoutEffect, useState, type ReactNode } from 'react';
import { languages, languageMeta, type Language } from '@/content/i18n';
import { ui } from '@/content/ui';
import { LanguageContext, type LangContextValue } from './LanguageContext';

const STORAGE_KEY = 'bz-lang';

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as Language | null;
    return saved && languages.includes(saved) ? saved : 'en';
  });

  const dir = languageMeta[lang].dir;

  useLayoutEffect(() => {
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
