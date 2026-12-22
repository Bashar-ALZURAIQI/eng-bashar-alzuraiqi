import { createClient, navigatorLock, NavigatorLockAcquireTimeoutError } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const local = import.meta.env.DEV && url === 'http://127.0.0.1:26321';
const configured = (local || url === 'https://gtoehzylwcnarxfrozfp.supabase.co')
  && /^sb_publishable_[\w-]+$/.test(key);

// Firefox reports a rejection inside the Web Locks callback even when Auth
// handles the skipped refresh. Report contention after the callback resolves.
const refreshLock: typeof navigatorLock = async (name, timeout, work) => {
  if (timeout !== 0) return navigatorLock(name, timeout, work);
  const result = await navigator.locks.request(name, { mode: 'exclusive', ifAvailable: true },
    async lock => lock ? { value: await work() } : null);
  if (!result) throw new NavigatorLockAcquireTimeoutError('Auth refresh lock busy');
  return result.value;
};

function createAuthClient(storageKey: string) {
  if (!configured) return null;
  return createClient(url, key, { auth: {
    storageKey, flowType: 'pkce', detectSessionInUrl: false,
    ...(navigator.locks ? { lock: refreshLock } : {}),
    autoRefreshToken: true, persistSession: true,
  } });
}

// Full-page links isolate the SDK's PKCE verifier and session per flow.
export const recovering = ['/admin/reset-password', '/admin/forgot-password'].includes(location.pathname);
export const client = createAuthClient(recovering ? 'portfolio-reset' : 'portfolio-owner');
export type Access = 'guest' | 'password' | 'owner' | 'recovery' | 'unavailable';

export async function access(api = client): Promise<Access> {
  if (!api) return 'unavailable';
  try {
    const session = await api.auth.getSession();
    if (session.error || !session.data.session) return 'guest';
    const { data, error } = await api.rpc('owner_session');
    if (error) return 'unavailable';
    if (data === 'owner' || data === 'password' || data === 'recovery') return data;
    await api.auth.signOut({ scope: 'local' });
    return 'guest';
  } catch {
    return 'unavailable';
  }
}
