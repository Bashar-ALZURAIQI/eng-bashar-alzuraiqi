import { useEffect, useState, type FormEvent } from 'react';
import { Panel, Password } from './ui';
import { useCopy } from './useCopy';
import { access } from './session';
import { Factor } from './Factor';
import { recovery, resetPath, verifiedReset } from './recovery';

function Back() {
  const t = useCopy();
  return <a className="block text-center mt-5" href="/admin/login">{t('Back to Sign In','العودة لتسجيل الدخول','Girişe dön')}</a>;
}

export function Forgot() {
  const t = useCopy();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<'sent' | 'failure'>();
  const [wait, setWait] = useState(0);
  useEffect(() => {
    if (!wait) return;
    const id = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(id);
  }, [wait]);
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || wait || !recovery) return;
    setBusy(true);
    try {
      const email = String(new FormData(e.currentTarget).get('email')).trim();
      const { error } = await recovery.auth.resetPasswordForEmail(email, {
        redirectTo: location.origin + resetPath,
      });
      // Do not distinguish unknown addresses, delivery restrictions or throttled mail.
      if (error && (!error.status || error.status === 0)) throw error;
      setResult('sent');
      setWait(60);
    } catch { setResult('failure'); }
    finally { setBusy(false); }
  }
  return <Panel title={t('Forgot Password?', 'نسيت كلمة المرور؟', 'Parolanızı mı unuttunuz?')}>
    <form onSubmit={send} aria-busy={busy}>
      <div><label htmlFor="email">{t('Admin email','بريد الإدارة','Yönetici e-postası')}</label>
        <input id="email" type="email" dir="ltr" name="email" autoComplete="email" required /></div>
      {result === 'sent' && <p role="status">{t(
        'If eligible, you will receive a link. Open it in this same browser and profile.',
        'إذا كان البريد مؤهلًا فستصلك رسالة. افتح الرابط في المتصفح وملف المستخدم نفسيهما.',
        'Adres uygunsa bir bağlantı alacaksınız. Aynı tarayıcı ve profilde açın.')}</p>}
      {(!recovery || result === 'failure') && <p role="alert">{t('Check your connection and retry.','تحقق من الاتصال وحاول مجددًا.','Bağlantınızı kontrol edip tekrar deneyin.')}</p>}
      <button className="primary" disabled={busy || !!wait || !recovery}>{busy ? '…' : result === 'sent' ?
        t('Resend','إعادة الإرسال','Tekrar gönder') : t('Send Reset Link','إرسال رابط الاسترداد','Sıfırlama bağlantısı gönder')}
        {wait > 0 && ' (' + wait + ')'}</button>
    </form>
    <Back />
  </Panel>;
}

export function Reset() {
  const t = useCopy();
  const [valid, setValid] = useState<boolean>();
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [challenge, setChallenge] = useState(false);
  useEffect(() => {
    void verifiedReset.then(async verified => {
      if (!verified || !recovery) return setValid(false);
      const factors = await recovery.auth.mfa.listFactors();
      if (factors.error) return setValid(false);
      setChallenge(factors.data.totp.length > 0);
      setValid(true);
    }).catch(() => setValid(false));
  }, []);

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!valid || !recovery || busy || challenge) return;
    const fields = new FormData(e.currentTarget);
    const password = String(fields.get('new'));
    if (password !== fields.get('confirm')) {
      setError(t('Passwords do not match.', 'كلمتا المرور غير متطابقتين.', 'Parolalar eşleşmiyor.'));
      return;
    }
    if (password.length < 12 || !/[a-z]/.test(password) || !/[A-Z]/.test(password)
      || !/[0-9]/.test(password) || !/[!-/:-@[-`{-~]/.test(password)) {
      setError(t('Choose a stronger password.', 'اختر كلمة مرور أقوى.', 'Daha güçlü bir parola seçin.'));
      return;
    }
    setError('');
    setBusy(true);
    try {
      if (await access(recovery) !== 'recovery') { setValid(false); return; }
      const { error } = await recovery.auth.updateUser({ password });
      if (error) throw error;
      setDone(true);
      const logout = await recovery.auth.signOut({ scope: 'global' });
      if (logout.error) {
        setError(t('Password changed. Sign out on all devices.', 'تغيرت كلمة المرور. سجّل الخروج من جميع الأجهزة.', 'Parola değişti. Tüm cihazlardan çıkın.'));
        return;
      }
      setTimeout(() => location.replace('/admin/login'), 2200);
    } catch {
      setError(t('Could not complete the request. Check your connection or request a new link.',
        'تعذر إتمام الطلب. تحقق من الاتصال أو اطلب رابطًا جديدًا.',
        'İşlem tamamlanamadı. Bağlantınızı kontrol edin veya yeni bağlantı isteyin.'));
    } finally { setBusy(false); }
  }

  return <Panel title={t('Reset Your Password','إعادة تعيين كلمة المرور','Parolanızı sıfırlayın')}>
    {valid === undefined ? <p role="status">…</p> : !valid ? <>
      <p role="alert">{t('This link is unavailable or expired. Request a new link in this browser.',
        'الرابط غير صالح أو منتهي الصلاحية. اطلب رابطًا جديدًا من هذا المتصفح.',
        'Bağlantı geçersiz veya süresi doldu. Bu tarayıcıdan yenisini isteyin.')}</p>
      <a href="/admin/forgot-password">{t('Request link','طلب رابط','Bağlantı iste')}</a>
    </> : challenge ? <Factor recovery onVerified={() => setChallenge(false)} /> :
      done ? <p role="status">{t('Password updated. Sign in again.', 'تم تغيير كلمة المرور. سجّل الدخول مجددًا.', 'Parolanız güncellendi. Tekrar giriş yapın.')}</p> :
      <form onSubmit={save} aria-busy={busy}>
        <Password name="new" label={t('New password','كلمة المرور الجديدة','Yeni parola')} />
        <p>{t('At least 12 characters with uppercase and lowercase letters, a number and a symbol.',
          '12 محرفًا على الأقل، تشمل أحرفًا لاتينية كبيرة وصغيرة ورقمًا ورمزًا.',
          'En az 12 karakter, büyük ve küçük harf, rakam ve simge kullanın.')}</p>
        <Password name="confirm" label={t('Confirm new password','تأكيد كلمة المرور','Yeni parolayı doğrula')} />
        <button className="primary" disabled={busy}>{busy ? '…' : t('Reset Password','تعيين كلمة المرور','Parolayı sıfırla')}</button>
      </form>}
    {error && <p role="alert">{error}</p>}
    <Back />
  </Panel>;
}
