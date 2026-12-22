import type { Localized } from './i18n';

// Limit the public correction to the existing title so future editor changes take precedence.
export function publicProjectTitle({id, title}: {id: string; title: Localized}): Localized {
  if (id === 'eng-bashar-alzuraiqi' && title.ar === 'المهندس بشار الزريقي – منصة الملف المهني وإدارة المحتوى') {
    return {...title, ar: title.ar.slice('المهندس '.length)};
  }
  return title;
}
