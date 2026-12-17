import { Achievements } from './achievements/Achievements';
import { useFormFields } from '../forms/useFormFields';
import { FieldLabel } from '../forms/FieldLabel';
import { useCopy } from './useCopy';
import { useEffect, useState, type FormEvent } from 'react';
import { access, client, type Access } from './session';
import { Panel, Password } from './ui';
import { Factor } from './Factor';
import { PasswordForm } from './PasswordForm';
import { Projects } from './projects/Projects';
import { ProfilePage } from './ProfilePage';
import { Overview } from './Overview';
import { Capabilities } from './capabilities/Capabilities';
import { ContactWorkspace } from './contact/ContactWorkspace';
import { Journey } from './journey/Journey';
import { Background } from './background/Background';
import { WebsiteTexts } from './websiteTexts/WebsiteTexts';

// Only these destinations are valid after authentication.
const projectRoute = /^\/admin\/projects(?:\/new|\/[^/]+\/edit)?$/.test(location.pathname);
const achievementRoute = /^\/admin\/achievements(?:\/gallery(?:\/new|\/[^/]+\/edit)?|\/categories|\/new|\/[^/]+\/edit)?$/.test(location.pathname);
const backgroundRoute = location.pathname === '/admin/background';
const contactRoute = location.pathname === '/admin/contact';
const journeyRoute = location.pathname === '/admin/journey';
const websiteTextsRoute = location.pathname === '/admin/website-texts';
const capabilityRoute = ['/admin/skills','/admin/languages'].includes(location.pathname);
const spokenRoute = location.pathname === '/admin/languages';
const destination = contactRoute || journeyRoute || websiteTextsRoute || capabilityRoute || backgroundRoute || achievementRoute || projectRoute || ['/admin/security', '/admin/profile'].includes(location.pathname) ? location.pathname : '/admin';

export function AccessPage() {
  const t = useCopy();
  const v=useFormFields();
  const [state, setState] = useState<Access | 'checking' | 'locked'>('checking');
  const [retry,setRetry]=useState(0);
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
      if ((result === 'guest' || result === 'password') && location.pathname !== '/admin/login') {
        history.replaceState(null, '', '/admin/login');
      }
      // A transient verification failure must lock the UI without losing editor state.
      setState(previous=>result==='unavailable' && (previous==='owner'||previous==='locked')
        && (contactRoute||journeyRoute||websiteTextsRoute||capabilityRoute||backgroundRoute||achievementRoute||projectRoute||destination==='/admin/profile') ? 'locked' : result);
    }
    void verify();
    const listener = client?.auth.onAuthStateChange(event => {
      if (event === 'SIGNED_OUT') {
        current++;
        setState('guest');
      }
      if (event !== 'INITIAL_SESSION') window.setTimeout(verify, 0);
    });
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setState('checking');
        void verify();
      }
    };
    window.addEventListener('pageshow', restore);
    window.addEventListener('focus', verify);
    window.addEventListener('online', verify);
    const timer = window.setInterval(verify, 60000);
    return () => {
      current++;
      listener?.data.subscription.unsubscribe();
      window.removeEventListener('pageshow', restore);
      window.clearInterval(timer);
      window.removeEventListener('focus', verify);
      window.removeEventListener('online', verify);
    };
  }, [retry]);

  useEffect(() => {
    if (state === 'owner') history.replaceState(null, '', destination);
  }, [state]);

  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if(!v.valid(e.currentTarget))return;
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

  async function logout() {
    if (!client || busy) return;
    setBusy(true);
    try {
      const result = await client.auth.signOut({ scope: 'global' });
      if (result.error) throw result.error;
      location.replace('/admin/login');
    } catch {
      setError(t('Sign-out failed. Check your connection and retry.', 'تعذر تسجيل الخروج. تحقق من الاتصال وحاول مجددًا.', 'Çıkış yapılamadı. Bağlantınızı kontrol edip tekrar deneyin.'));
    } finally { setBusy(false); }
  }
  const exit = <>
    <button disabled={busy} onClick={logout}>{t('Sign Out','تسجيل الخروج','Çıkış yap')}</button>
    {error && <p role="alert">{error}</p>}
  </>;
  const settings = t('Security Settings','إعدادات الأمان','Güvenlik ayarları');
  const workspace = t('Owner workspace','مساحة المالك','Çalışma alanı');
  if (state === 'owner' && destination === '/admin/security') {
    return <Panel title={settings}>
      <PasswordForm />
      <div className="grid gap-4 text-center mt-6"><a href="/admin">{workspace}</a>{exit}</div>
    </Panel>;
  }
  if ((state==='owner'||state==='locked') && (contactRoute||journeyRoute||websiteTextsRoute||capabilityRoute||backgroundRoute||achievementRoute||projectRoute||destination==='/admin/profile')) {
    return <>
      <div hidden={state==='locked'}>{contactRoute?<ContactWorkspace/>:journeyRoute?<Journey/>:websiteTextsRoute?<WebsiteTexts/>:capabilityRoute?<Capabilities spoken={spokenRoute}/>:backgroundRoute?<Background/>:achievementRoute?<Achievements/>:projectRoute?<Projects/>:<ProfilePage/>}</div>
      {state==='locked'&&<Panel title={title}>
        <p role="alert">{t('Session verification unavailable. Edits are paused.',
          'تعذر التحقق من الجلسة. أُوقف التحرير مؤقتًا.','Oturum doğrulanamadı. Düzenleme duraklatıldı.')}</p>
        <button className="primary" onClick={()=>setRetry(n=>n+1)}>{t('Retry','إعادة المحاولة','Yeniden dene')}</button>
        {exit}
      </Panel>}
    </>;
  }
  if (state==='owner') return <Overview exit={exit} />;

  return <Panel title={title}>
    {state === 'checking' ? <p role="status">…</p> : state === 'unavailable' ?
      <button onClick={() => location.reload()}>{unavailable}</button> :
      state === 'guest' ? <form {...v.formProps} onSubmit={login} aria-busy={busy}>
        {location.search === '?changed=1' && <p role="status">{t('Password updated. Sign in again.', 'تم تغيير كلمة المرور. سجّل الدخول مجددًا.', 'Parolanız güncellendi. Tekrar giriş yapın.')}</p>}
        <div><label htmlFor="email"><FieldLabel>{t('Email','البريد الإلكتروني','E-posta')}</FieldLabel></label>
          <input {...v.props('email')} id="email" name="email" type="email" dir="ltr" autoComplete="username" required />{v.note('email')}</div>
        <Password v={v} label={t('Password','كلمة المرور','Parola')} name="password" current />
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={busy}>{busy ? '…' : t('Sign In','تسجيل الدخول','Giriş yap')}</button>
        <a href="/admin/forgot-password" className="text-center">{t('Forgot Password?', 'نسيت كلمة المرور؟', 'Parolanızı mı unuttunuz?')}</a>
      </form> :
      <div className="grid gap-4">
        {state === 'password' && <Factor onVerified={() => setState('owner')} />}
        {exit}
      </div>}
  </Panel>;
}
