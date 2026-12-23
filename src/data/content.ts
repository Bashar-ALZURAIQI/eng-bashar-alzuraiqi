import type { loadPortfolio } from './load';
import type { Language, Localized } from '../content/i18n';
import { languages } from '../content/i18n';
import {
  optionalAchievementKeys, optionalUiKeys, publishedWebsiteText,
} from '../content/websiteTextRules';

type Portfolio = Awaited<ReturnType<typeof loadPortfolio>>;
let portfolio: Portfolio | undefined;

export function unavailable(key?: string) {
  const issues = portfolio?.unavailable;
  return key ? !!issues?.has(key) : !!issues?.size;
}

// Resolve once before importing page modules, including their derived content.
export async function initializeContent() {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url && !key && import.meta.env.DEV) return;
  const [{ publicClient }, { loadPortfolio }] = await Promise.all([import('./client'), import('./load')]);
  const controller = new AbortController();
  const sections = new AbortController();
  const sectionTimeout = window.setTimeout(() => sections.abort(), 7000);
  const timeout = window.setTimeout(() => controller.abort(), 15000);
  try {
    portfolio = await loadPortfolio(publicClient(url, key), controller.signal, sections.signal);
  } finally {
    window.clearTimeout(sectionTimeout);
    sections.abort();
    window.clearTimeout(timeout);
  }
}

type UiCopy = Record<Language, Record<string, string>>;

function mergeUiCopy(local: UiCopy, remote: Portfolio['ui'] | undefined): UiCopy {
  const merged: UiCopy = { en: { ...local.en }, ar: { ...local.ar }, tr: { ...local.tr } };
  if (!remote) return merged;
  for (const key of Object.keys(local.en)) {
    const localValue: Localized = {
      en: local.en[key] ?? '', ar: local.ar[key] ?? '', tr: local.tr[key] ?? '',
    };
    const remoteValue = remote.en?.[key] !== undefined || remote.ar?.[key] !== undefined || remote.tr?.[key] !== undefined
      ? { en: remote.en?.[key], ar: remote.ar?.[key], tr: remote.tr?.[key] }
      : undefined;
    const picked = publishedWebsiteText(key, localValue, remoteValue, optionalUiKeys.has(key));
    for (const language of languages) merged[language][key] = picked[language];
  }
  return merged;
}

function mergeAchievementCopy(local: Record<string, Localized>, remote: Portfolio['achievementCopy'] | undefined) {
  const merged = { ...local };
  if (!remote) return merged;
  for (const key of Object.keys(local)) {
    merged[key] = publishedWebsiteText(key, local[key], remote[key], optionalAchievementKeys.has(key));
  }
  return merged;
}

export function content<T>(key: keyof Portfolio, local: T): T {
  if (!portfolio) return local;
  if (key === 'ui') return mergeUiCopy(local as UiCopy, portfolio.ui) as T;
  if (key === 'achievementCopy') {
    return mergeAchievementCopy(local as Record<string, Localized>, portfolio.achievementCopy) as T;
  }
  if (key === 'contactCopy') {
    const fallback = local as Record<string, Localized>;
    const remote = (portfolio.contactCopy ?? {}) as Record<string, Localized>;
    const merged: Record<string, Localized> = { ...fallback };
    for (const name of Object.keys(fallback)) {
      const candidate = remote[name];
      if (candidate && languages.every(language => typeof candidate[language] === 'string')) {
        merged[name] = candidate;
      }
    }
    return merged as T;
  }
  return portfolio[key] as T;
}
