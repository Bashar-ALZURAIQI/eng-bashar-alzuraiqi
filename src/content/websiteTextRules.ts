import type { Localized } from './i18n';
import { languages } from './i18n';

export const WEBSITE_TEXT_MAX = 600;

export type WebsiteTextIssue = 'required' | 'characters' | 'tooLong' | 'placeholders';

function hasUnsafeCharacters(value: string) {
  if (value.includes('<') || value.includes('>')) return true;
  for (let index = 0; index < value.length; index++) {
    const code = value.charCodeAt(index);
    if ((code < 32 && code !== 9 && code !== 10 && code !== 13) || code === 127) return true;
  }
  return false;
}

export function websiteTextValueIssue(value: string, tokens: readonly string[] = []): WebsiteTextIssue | undefined {
  if (!value.trim()) return 'required';
  if (value.length > WEBSITE_TEXT_MAX) return 'tooLong';
  if (hasUnsafeCharacters(value)) return 'characters';
  let rest = value;
  for (const token of tokens) rest = rest.split(token).join('');
  if (/[{}]/.test(rest)) return 'placeholders';
  return undefined;
}

export function isEligibleWebsiteText(copy: unknown, tokens: readonly string[] = []): copy is Localized {
  if (!copy || typeof copy !== 'object') return false;
  const record = copy as Record<string, unknown>;
  return languages.every(language => typeof record[language] === 'string'
    && websiteTextValueIssue(record[language] as string, tokens) === undefined);
}

export function isBlankWebsiteText(copy: unknown): boolean {
  if (!copy || typeof copy !== 'object') return false;
  const record = copy as Record<string, unknown>;
  return languages.every(language => typeof record[language] === 'string' && !(record[language] as string).trim());
}

export const optionalUiKeys = new Set([
  'home.samples',
  'home.contactNote',
  'about.focus',
  'about.story',
  'about.demo',
  'projects.subtitle',
  'footer.built',
]);

export const optionalAchievementKeys = new Set(['intro', 'photoIntro']);

function tokensForKey(key: string) {
  if (key === 'footer.copyright') return ['{year}', '{name}'];
  if (key === 'hero.open' || key === 'hero.unavailable') return ['{name}'];
  return [];
}

/** Pick a published database value only when it is complete and safe for public rendering. */
export function publishedWebsiteText(
  key: string,
  local: Localized,
  remote: Partial<Record<keyof Localized, unknown>> | undefined,
  optional: boolean,
): Localized {
  if (!remote) return local;
  const candidate = {
    en: remote.en, ar: remote.ar, tr: remote.tr,
  } as Partial<Localized>;
  if (languages.some(language => typeof candidate[language] !== 'string')) return local;
  const value = candidate as Localized;
  if (optional && isBlankWebsiteText(value)) return { en: '', ar: '', tr: '' };
  const tokens = tokensForKey(key);
  if (optional) {
    const filled = languages.filter(language => value[language].trim());
    if (filled.length !== 3) return local;
    if (languages.some(language => websiteTextValueIssue(value[language], tokens) !== undefined)) return local;
    return value;
  }
  return isEligibleWebsiteText(value, tokens) ? value : local;
}
