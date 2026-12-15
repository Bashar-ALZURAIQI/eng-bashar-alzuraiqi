import { useFormFields } from '../forms/useFormFields';
import { FieldLabel } from '../forms/FieldLabel';
import { useEffect, useState, type FormEvent } from 'react';
import { access, client } from './session';
import { useCopy } from './useCopy';

type Enrollment = { id: string; qr: string; secret: string };

export function Factor({ recovery = false, onVerified }: {
  recovery?: boolean;
  onVerified: () => void;
}) {
  const t = useCopy();
  const v=useFormFields();
  const [factor, setFactor] = useState<string>();
  const [setup, setSetup] = useState<Enrollment>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<'service' | 'code'>();
  useEffect(() => {
    let active = true;
    async function load() {
      if (!client) throw Error();
      const { data, error } = await client.auth.mfa.listFactors();
      if (error || (recovery && !data.totp.length)) throw Error();
      if (active) setFactor(data.totp[0]?.id ?? '');
    }
    void load().catch(() => { if (active) setError('service'); });
    return () => { active = false; };
  }, [recovery]);

  async function enroll() {
    if (!client || recovery || busy || factor !== '') return;
    setBusy(true);
    setError(undefined);
    try {
      if (await access() !== 'password') throw Error();
      const { data, error } = await client.auth.mfa.listFactors();
      if (error || data.totp.length) throw Error();
      // A reload discards the setup key. Only replace incomplete enrollments.
      for (const old of data.all) {
        if (old.status === 'unverified' && old.factor_type === 'totp' && old.friendly_name === 'Portfolio') {
          const result = await client.auth.mfa.unenroll({ factorId: old.id });
          if (result.error) throw Error();
        }
      }
      const result = await client.auth.mfa.enroll({
        factorType: 'totp', friendlyName: 'Portfolio', issuer: 'ENG. Bashar Alzuraiqi',
      });
      if (result.error) throw Error();
      const { id, totp } = result.data;
      setSetup({ id, qr: totp.qr_code, secret: totp.secret });
      setFactor(id);
    } catch { setError('service'); }
    finally { setBusy(false); }
  }

  async function verify(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if(!v.valid(e.currentTarget))return;
    if (!client || !factor || busy) return;
    const code = String(new FormData(e.currentTarget).get('code'));

    if (!/^[0-9]{6}$/.test(code)) return setError('code');
    setBusy(true);
    setError(undefined);
    try {
      const { error } = await client.auth.mfa.challengeAndVerify({ factorId: factor, code });
      if (error) return setError(error.status === 400 || error.status === 422 ? 'code' : 'service');
      setSetup(undefined);
      if (await access() !== (recovery ? 'recovery' : 'owner')) throw Error();
      onVerified();
    } catch { setError('service'); }
    finally { setBusy(false); }
  }

  return <div className="grid gap-4">
    {factor === undefined && !error && <p role="status">…</p>}
    {factor === '' && !recovery && <button className="primary" disabled={busy} onClick={enroll}>
      {t('Set up authenticator','إعداد تطبيق المصادقة','Doğrulayıcıyı kur')}
    </button>}
    {setup && <>
      <p>{t('Scan with your authenticator app. Keep the key private.',
        'امسح الرمز بتطبيق المصادقة واحتفظ بالمفتاح سرًا.',
        'Doğrulama uygulamanızla tarayın. Anahtarı gizli tutun.')}</p>
      <img className="mx-auto w-48 bg-white rounded-xl p-2" src={setup.qr}
        alt={t('Authenticator QR code','رمز إعداد المصادقة','Doğrulayıcı QR kodu')} />
      <details><summary>{t('Manual setup key','مفتاح الإعداد اليدوي','Manuel kurulum anahtarı')}</summary>
        <code dir="ltr" className="block select-all">{setup.secret}</code></details>
    </>}
    {factor && <form {...v.formProps} onSubmit={verify} aria-busy={busy}>
      <div><label htmlFor="code"><FieldLabel>{t('6-digit authenticator code','رمز المصادقة من 6 أرقام','6 haneli doğrulama kodu')}</FieldLabel></label>
        <input {...v.props('code')} id="code" name="code" type="text" inputMode="numeric" dir="ltr" autoComplete="one-time-code"
          maxLength={6} pattern="[0-9]{6}" required />{v.note('code')}</div>
      <button className="primary" disabled={busy}>{busy ? '…' : t('Verify','تحقق','Doğrula')}</button>
    </form>}
    {error && <p role="alert">{error === 'code'
      ? t('Invalid or expired code. Try a fresh code.', 'الرمز غير صحيح أو منتهي الصلاحية. جرّب رمزًا جديدًا.', 'Kod geçersiz veya süresi doldu. Yeni kod deneyin.')
      : t('Verification unavailable. Retry shortly.', 'التحقق غير متاح. أعد المحاولة بعد قليل.', 'Doğrulama yapılamıyor. Biraz sonra yeniden deneyin.')}</p>}
  </div>;
}
