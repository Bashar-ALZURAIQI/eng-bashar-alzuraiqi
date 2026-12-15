import { access, createAuthClient } from './session';

// Keep password recovery separate from the password-authenticated browser session.
// The SDK manages its own PKCE verifier. Never use URL flags to grant access.
export const resetPath = '/admin/reset-password';
export const recovery = location.pathname === resetPath || location.pathname === '/admin/forgot-password'
  ? createAuthClient('portfolio-reset') : null;

async function exchange() {
  if (location.pathname !== resetPath) return false;
  const code = new URL(location.href).searchParams.get('code');
  history.replaceState(null, '', resetPath);
  if (!recovery || !code) return false;
  let eventReceived = false;
  const { data } = recovery.auth.onAuthStateChange(event => {
    if (event === 'PASSWORD_RECOVERY') eventReceived = true;
  });
  try {
    // auth-js 2.57 returns the recovery marker on explicit PKCE exchange.
    const result = await recovery.auth.exchangeCodeForSession(code);
    if (result.error) return false;
    const marker = 'redirectType' in result.data && result.data.redirectType === 'PASSWORD_RECOVERY';
    if ((marker || eventReceived) && await access(recovery) === 'recovery') return true;
    await recovery.auth.signOut({ scope: 'local' });
    return false;
  } finally {
    data.subscription.unsubscribe();
  }
}

export const verifiedReset = exchange().catch(() => false);
