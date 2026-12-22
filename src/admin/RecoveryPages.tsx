import { useFormFields } from '../forms/useFormFields';
import { FieldLabel } from '../forms/FieldLabel';
import { useEffect, useState, type FormEvent } from 'react';
import { Panel } from './ui';
import { useCopy } from './useCopy';
import { PasswordForm } from './PasswordForm';
import { Factor } from './Factor';
import { recovery, remainingWait, requestRecovery, verifiedReset } from './recovery';

function Back() {
  const t = useCopy();
  return <a className="block text-center mt-5" href="/admin/login">{t('Back to Sign In','العودة لتسجيل الدخول','Girişe dön')}</a>;
}

export function Forgot() {
  const v=useFormFields();
  const t = useCopy();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Awaited<ReturnType<typeof requestRecovery>>>();
  const [wait, setWait] = useState(remainingWait);
  useEffect(() => {
    const sync = () => setWait(remainingWait());
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  useEffect(() => {
    if (!wait) return;
    const id = setTimeout(() => setWait(remainingWait()), 1000);
    return () => clearTimeout(id);
  }, [wait]);
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if(!v.valid(e.currentTarget))return;
    if (busy || wait || !recovery) return;
    setBusy(true);
    setResult(undefined);
    try {
      const email = String(new FormData(e.currentTarget).get('email')).trim();
      setResult(await requestRecovery(email));
    } catch { setResult('failure'); }
    finally { setBusy(false); setWait(remainingWait()); }
  }
  return <Panel title={t('Forgot Password?', 'نسيت كلمة المرور؟', 'Parolanızı mı unuttunuz?')}>
    <form {...v.formProps} onSubmit={send} aria-busy={busy}>
      <div><label htmlFor="email"><FieldLabel>{t('Admin email','بريد الإدارة','Yönetici e-postası')}</FieldLabel></label>
        <input {...v.props('email')} id="email" type="email" dir="ltr" name="email" autoComplete="email" required />{v.note('email')}</div>
      {result === 'submitted' && <p role="status">{t(
        'If eligible, you may receive an email. Open the latest link on the same device, in the same browser and profile. Another request may invalidate the previous link.',
        'إذا كان البريد مؤهلًا فقد تصلك رسالة. افتح أحدث رابط على الجهاز نفسه وفي المتصفح وملف المستخدم نفسيهما. قد يُبطل طلب جديد الرابط السابق.',
        'Adres uygunsa e-posta alabilirsiniz. En son bağlantıyı aynı cihazda, aynı tarayıcıda ve aynı profilde açın. Yeni bir istek önceki bağlantıyı geçersiz kılabilir.')}</p>}
      {wait > 0 && !busy && (!result || result === 'waiting') && <p role="status">{t(
        'Please wait before retrying. A new request may invalidate an earlier link.',
        'انتظر قبل المحاولة مجددًا. قد يُبطل الطلب الجديد رابطًا سابقًا.',
        'Tekrar denemeden önce bekleyin. Yeni bir istek önceki bağlantıyı geçersiz kılabilir.')}</p>}
      {result === 'limited' && <p role="alert">{t(
        'Too many requests. Try again later. Email limits may last longer than the countdown.',
        'تم تجاوز حد الطلبات. حاول لاحقًا، فقد يستمر حد إرسال البريد بعد انتهاء العد التنازلي.',
        'Çok fazla istek gönderildi. Daha sonra tekrar deneyin. E-posta sınırı geri sayım bittikten sonra da sürebilir.')}</p>}
      {(!recovery || result === 'failure') && <p role="alert">{t('Unable to confirm the request. Check your connection and try later.','تعذّر تأكيد الطلب. تحقق من اتصالك وحاول لاحقًا.','İstek doğrulanamadı. Bağlantınızı kontrol edip daha sonra tekrar deneyin.')}</p>}
      <button className="primary" disabled={busy || !!wait || !recovery}>{busy ? '…' : result === 'submitted' ?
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
      <p role="alert">{t('Could not verify this link. It may be invalid, expired or already used. Request a new link and open it on the same device, in the same browser and profile.',
        'تعذّر التحقق من الرابط. قد يكون غير صالح أو منتهي الصلاحية أو مستخدمًا من قبل. اطلب رابطًا جديدًا وافتحه على الجهاز نفسه وفي المتصفح وملف المستخدم نفسيهما.',
        'Bağlantı doğrulanamadı. Geçersiz, süresi dolmuş veya kullanılmış olabilir. Yeni bir bağlantı isteyin ve aynı cihazda, aynı tarayıcıda ve aynı profilde açın.')}</p>
      <a href="/admin/forgot-password">{t('Request link','طلب رابط','Bağlantı iste')}</a>
    </> : challenge ? <Factor recovery onVerified={() => setChallenge(false)} /> :
      <PasswordForm reset />}
    <Back />
  </Panel>;
}
