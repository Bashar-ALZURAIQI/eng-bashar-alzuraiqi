import { useCopy } from './useCopy';
import { useEffect, useState, type FormEvent } from 'react';
import { access, client, type Access } from './session';
import { Panel, Password } from './ui';
import { Factor } from './Factor';
import { PasswordForm } from './PasswordForm';

export function AccessPage() {
  const t = useCopy();
  const [state, setState] = useState<Access | 'checking'>('checking');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const title = t('Admin Access','دخول المالك','Yönetici girişi');
  const failed = t('Check your credentials and try again.', 'تحقق من بيانات الدخول وحاول مجددًا.', 'Bilgilerinizi kontrol edip tekrar deneyin.');
  const unavailable = t('Sign-in unavailable. Try again.', 'الدخول غير متاح. حاول مجددًا.', 'Giriş yapılamıyor. Tekrar deneyin.');

  useEffect(() => {
    let current = 0;
    async function verify() {
      const request = ++current;
      const result = await access();
      if (request !== current) return;
      if (result === 'guest' && location.pathname !== '/admin/login') history.replaceState(null, '', '/admin/login');
      setState(result);
    }
    void verify();
    const listener = client?.auth.onAuthStateChange(event => {
      if (event === 'SIGNED_OUT') setState('guest');
      if (event !== 'INITIAL_SESSION') window.setTimeout(verify, 0);
    });
    window.addEventListener('focus', verify);
    const timer = window.setInterval(verify, 60000);
    return () => {
      current++;
      listener?.data.subscription.unsubscribe();
      window.clearInterval(timer);
      window.removeEventListener('focus', verify);
    };
  }, []);

  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || !client) return;
    const form = new FormData(e.currentTarget);
    setError('');
    setBusy(true);
    try {
      const result = await client.auth.signInWithPassword({
        email: String(form.get('email')).trim(), password: String(form.get('password')),
      });
      if (result.error) {
        setError(result.error.status === 429 ? t('Wait before retrying.', 'انتظر قبل المحاولة مجددًا.', 'Lütfen bekleyin.')
          : result.error.status === 400 ? failed : unavailable);
        return;
      }
      const next = await access();
      if (next === 'guest') setError(failed);
      setState(next);
    } catch { setError(unavailable); }
    finally { setBusy(false); }
  }

  if (state === 'owner' && location.pathname === '/admin/security') {
    return <Panel title={t('Security Settings','إعدادات الأمان','Güvenlik ayarları')}>
      <PasswordForm />
      <a className="block text-center mt-6" href="/admin">{t('Owner workspace','مساحة المالك','Çalışma alanı')}</a>
    </Panel>;
  }

  return <Panel title={title}>
    {state === 'checking' ? <p role="status">…</p> : state === 'unavailable' ?
      <button onClick={() => location.reload()}>{unavailable}</button> :
      state === 'guest' ? <form onSubmit={login} aria-busy={busy}>
        {location.search === '?changed=1' && <p role="status">{t('Password updated. Sign in again.', 'تم تغيير كلمة المرور. سجّل الدخول مجددًا.', 'Parolanız güncellendi. Tekrar giriş yapın.')}</p>}
        <div><label htmlFor="email">{t('Email','البريد الإلكتروني','E-posta')}</label>
          <input id="email" name="email" type="email" dir="ltr" autoComplete="username" required /></div>
        <Password label={t('Password','كلمة المرور','Parola')} name="password" current />
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={busy}>{busy ? '…' : t('Sign In','تسجيل الدخول','Giriş yap')}</button>
        <a href="/admin/forgot-password" className="text-center">{t('Forgot Password?', 'نسيت كلمة المرور؟', 'Parolanızı mı unuttunuz?')}</a>
      </form> :
      <div className="grid gap-4">
        {state === 'password' && <Factor onVerified={() => setState('owner')} />}
        {state === 'owner' && <p>{t('Verified','تم التحقق','Doğrulandı')}</p>}
        <button onClick={() => client?.auth.signOut()}>{t('Sign Out','تسجيل الخروج','Çıkış yap')}</button>
      </div>}
  </Panel>;
}
