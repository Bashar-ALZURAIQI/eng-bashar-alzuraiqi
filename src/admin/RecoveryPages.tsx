import { useFormFields } from '../forms/useFormFields';
import { FieldLabel } from '../forms/FieldLabel';
import { useEffect, useState, type FormEvent } from 'react';
import { Panel } from './ui';
import { useCopy } from './useCopy';
import { PasswordForm } from './PasswordForm';
import { Factor } from './Factor';
import { recovery, resetPath, verifiedReset } from './recovery';

function Back() {
  const t = useCopy();
  return <a className="block text-center mt-5" href="/admin/login">{t('Back to Sign In','العودة لتسجيل الدخول','Girişe dön')}</a>;
}

export function Forgot() {
  const v=useFormFields();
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
    if(!v.valid(e.currentTarget))return;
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
    <form {...v.formProps} onSubmit={send} aria-busy={busy}>
      <div><label htmlFor="email"><FieldLabel>{t('Admin email','بريد الإدارة','Yönetici e-postası')}</FieldLabel></label>
        <input {...v.props('email')} id="email" type="email" dir="ltr" name="email" autoComplete="email" required />{v.note('email')}</div>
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

  return <Panel title={t('Reset Your Password','إعادة تعيين كلمة المرور','Parolanızı sıfırlayın')}>
    {valid === undefined ? <p role="status">…</p> : !valid ? <>
      <p role="alert">{t('This link is unavailable or expired. Request a new link in this browser.',
        'الرابط غير صالح أو منتهي الصلاحية. اطلب رابطًا جديدًا من هذا المتصفح.',
        'Bağlantı geçersiz veya süresi doldu. Bu tarayıcıdan yenisini isteyin.')}</p>
      <a href="/admin/forgot-password">{t('Request link','طلب رابط','Bağlantı iste')}</a>
    </> : challenge ? <Factor recovery onVerified={() => setChallenge(false)} /> :
      <PasswordForm reset />}
    <Back />
  </Panel>;
}
