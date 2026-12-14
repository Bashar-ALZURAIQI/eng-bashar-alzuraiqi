import { createContext, useContext } from 'react';
import type { Language, Localized } from '@/content/i18n';

export interface LangContextValue {
  lang: Language;
  dir: 'ltr' | 'rtl';
  setLang: (l: Language) => void;
  t: (key: string) => string;
  L: (value: Localized) => string;
}

export const LanguageContext = createContext<LangContextValue>({
  lang: 'en',
  dir: 'ltr',
  setLang: () => {},
  t: (k) => k,
  L: (v) => v.en,
});

export const useLanguage = () => useContext(LanguageContext);
