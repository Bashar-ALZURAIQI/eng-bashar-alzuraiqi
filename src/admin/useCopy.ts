import { useLanguage } from '../providers/LanguageContext';

export function useCopy() {
  const { lang } = useLanguage();
  return (en: string, ar: string, tr: string) => ({ en, ar, tr })[lang];
}
