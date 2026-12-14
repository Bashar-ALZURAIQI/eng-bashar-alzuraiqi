export type Language = 'en' | 'ar' | 'tr';
export const languages: Language[] = ['en', 'ar', 'tr'];

export type Localized = Record<Language, string>;

export const languageMeta: Record<Language, { label: string; dir: 'ltr' | 'rtl'; flag: string }> = {
  en: { label: 'English', dir: 'ltr', flag: 'EN' },
  ar: { label: 'العربية', dir: 'rtl', flag: 'AR' },
  tr: { label: 'Türkçe', dir: 'ltr', flag: 'TR' },
};
