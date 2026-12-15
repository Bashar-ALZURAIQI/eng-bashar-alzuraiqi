import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const local = import.meta.env.DEV && url === 'http://127.0.0.1:26321';
const configured = (local || url === 'https://gtoehzylwcnarxfrozfp.supabase.co')
  && /^sb_publishable_[\w-]+$/.test(key);

function createAuthClient(storageKey: string) {
  if (!configured) return null;
  return createClient(url, key, { auth: {
    storageKey, flowType: 'pkce', detectSessionInUrl: false,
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
