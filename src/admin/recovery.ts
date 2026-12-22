import { access, client, finishRecoveryRequest, recovering } from './session';

// Keep password recovery separate from the password-authenticated browser session.
// The SDK manages its own PKCE verifier. Never use URL flags to grant access.
export const resetPath = '/admin/reset-password';
export const recovery = recovering ? client : null;

const cooldownKey = 'portfolio-reset-retry-at';
export function remainingWait() {
  try {
    const seconds = Math.ceil((Number(localStorage.getItem(cooldownKey)) - Date.now()) / 1000);
    return seconds > 0 && seconds <= 60 ? seconds : 0;
  } catch {
    // The required write before /recover will fail closed if storage is blocked.
    return 0;
  }
}

type RequestResult = 'submitted' | 'limited' | 'waiting' | 'failure';
export async function requestRecovery(email: string): Promise<RequestResult> {
  async function submit(): Promise<RequestResult> {
    if (!recovery || location.pathname !== '/admin/forgot-password') return 'failure';
    if (remainingWait()) return 'waiting';
    localStorage.setItem(cooldownKey, String(Date.now() + 60000));
    let accepted = false;
    try {
      const { error } = await recovery.auth.resetPasswordForEmail(email, {
        redirectTo: location.origin + resetPath,
      });
      accepted = !error;
      if (error?.status === 429 || error?.code === 'over_email_send_rate_limit'
        || error?.code === 'over_request_rate_limit') return 'limited';
      // Keep address-specific rejections indistinguishable from acceptance.
      if (error && (!error.status || error.status >= 500)) return 'failure';
      return 'submitted';
    } finally {
      finishRecoveryRequest(accepted);
    }
  }
  return navigator.locks
    ? navigator.locks.request(cooldownKey, { ifAvailable: true }, lock => lock ? submit() : 'waiting' as const)
    : submit();
}

async function exchange() {
  if (location.pathname !== resetPath) return false;
  const url = new URL(location.href);
  const code = url.searchParams.get('code');
  history.replaceState(null, '', resetPath);
  const fragment = new URLSearchParams(url.hash.slice(1));
  if (!recovery || !code || url.searchParams.getAll('code').length !== 1 ||
    [fragment, url.searchParams].some(params => params.has('error') || params.has('error_code'))) return false;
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
