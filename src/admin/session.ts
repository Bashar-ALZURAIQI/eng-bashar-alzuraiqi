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

// auth-js writes the PKCE verifier before /recover responds. Stage that one
// write in memory on the request page, leaving the last accepted link intact.
const resetKey = 'portfolio-reset';
const verifierKey = resetKey + '-code-verifier';
let pendingVerifier: string | undefined;
const requestStorage = {
  getItem: (key: string) => localStorage.getItem(key),
  setItem(key: string, value: string) {
    if (key === verifierKey) pendingVerifier = value;
    else localStorage.setItem(key, value);
  },
  removeItem: (key: string) => localStorage.removeItem(key),
};

export function finishRecoveryRequest(accepted: boolean) {
  const value = pendingVerifier;
  pendingVerifier = undefined;
  if (accepted) {
    if (!value) throw Error();
    localStorage.setItem(verifierKey, value);
  }
}

function createAuthClient(storageKey: string) {
  if (!configured) return null;
  return createClient(url, key, { auth: {
    storageKey, flowType: 'pkce', detectSessionInUrl: false,
    ...(location.pathname === '/admin/forgot-password' ? { storage: requestStorage } : {}),
    ...(navigator.locks ? { lock: refreshLock } : {}),
    autoRefreshToken: true, persistSession: true,
  } });
}

// Full-page links isolate the SDK's PKCE verifier and session per flow.
export const recovering = ['/admin/reset-password', '/admin/forgot-password'].includes(location.pathname);
export const client = createAuthClient(recovering ? resetKey : 'portfolio-owner');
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
