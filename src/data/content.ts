import type { loadPortfolio } from './load';

type Portfolio = Awaited<ReturnType<typeof loadPortfolio>>;
let portfolio: Portfolio | undefined;

// Resolve once before importing page modules, including their derived content.
export async function initializeContent() {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url && !key) return;
  const [{ publicClient }, { loadPortfolio }] = await Promise.all([import('./client'), import('./load')]);
  portfolio = await loadPortfolio(publicClient(url, key), AbortSignal.timeout(15000));
}

export function content<T>(key: keyof Portfolio, local: T): T {
  if (!portfolio) return local;
  const value = portfolio[key];
  if (key === 'ui' || key === 'achievementCopy' || (key==='contactCopy'&&!portfolio.contactManaged)) {
    const expected = key === 'ui' ? (local as Portfolio['ui']).en : local;
    const actual = key === 'ui' ? portfolio.ui.en : value;
    if (Object.keys(expected as object).some(k => !Object.prototype.hasOwnProperty.call(actual, k))) {
      throw new Error('Incomplete page copy');
    }
  }
  return value as T;
}
