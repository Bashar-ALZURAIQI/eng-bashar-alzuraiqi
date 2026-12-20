import { useLayoutEffect, useState, type ReactNode } from 'react';
import { languages, languageMeta, type Language } from '@/content/i18n';
import { ui } from '@/content/ui';
import { LanguageContext, type LangContextValue } from './LanguageContext';

const STORAGE_KEY = 'bz-lang';

export function LanguageProvider({ children, requested, onLanguage }: { children: ReactNode; requested?: Language; onLanguage?: (lang:Language)=>void }) {
  const [savedLang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as Language | null;
    return saved && languages.includes(saved) ? saved : 'en';
  });

  const lang = requested ?? savedLang;
  useLayoutEffect(()=>{
    if (requested) setLangState(requested);
  },[requested]);
  const dir = languageMeta[lang].dir;

  useLayoutEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    localStorage.setItem(STORAGE_KEY, lang);
  }, [lang, dir]);

  const value: LangContextValue = {
    lang,
    dir,
    setLang: onLanguage ?? setLangState,
    t: (key) => ui[lang][key] ?? ui.en[key] ?? key,
    L: (v) => v[lang] ?? v.en,
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
