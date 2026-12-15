import { useState, type FormEvent } from 'react';
import { access, client } from './session';
import { Password } from './ui';
import { useCopy } from './useCopy';

export function PasswordForm({ reset = false }: { reset?: boolean }) {
  const t = useCopy();
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!client || busy) return;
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
      if (await access() !== (reset ? 'recovery' : 'owner')) throw Error();
      // Supabase Auth checks the current password server-side. auth-js 2.57
      // forwards the field even though its older UserAttributes omits it.
      const attributes = reset ? { password } : { password, current_password: String(fields.get('current')) };
      const { error } = await client.auth.updateUser(attributes);
      if (error) throw error;
      setDone(true);
      const logout = await client.auth.signOut({ scope: 'global' });
      if (logout.error) {
        setError(t('Password changed. Sign out on all devices.', 'تغيرت كلمة المرور. سجّل الخروج من جميع الأجهزة.', 'Parola değişti. Tüm cihazlardan çıkın.'));
        return;
      }
      if (reset) setTimeout(() => location.replace('/admin/login'), 2200);
      else location.replace('/admin/login?changed=1');
    } catch {
      setError(reset ? t('Check your connection or request a new link.',
        'تحقق من الاتصال أو اطلب رابطًا جديدًا.', 'Bağlantınızı kontrol edin veya yeni bağlantı isteyin.')
        : t('Check your current password or sign in again.', 'تحقق من كلمة المرور الحالية أو سجّل الدخول مجددًا.', 'Mevcut parolanızı kontrol edin veya tekrar giriş yapın.'));
    } finally { setBusy(false); }
  }

  return <>
    {done ? <p role="status">{t('Password updated. Sign in again.', 'تم تغيير كلمة المرور. سجّل الدخول مجددًا.', 'Parolanız güncellendi. Tekrar giriş yapın.')}</p> :
      <form onSubmit={save} aria-busy={busy}>
        {!reset && <Password name="current" current label={t('Current password','كلمة المرور الحالية','Mevcut parola')} />}
        <Password name="new" label={t('New password','كلمة المرور الجديدة','Yeni parola')} />
        <p>{t('At least 12 characters with uppercase and lowercase letters, a number and a symbol.',
          '12 محرفًا على الأقل، تشمل أحرفًا لاتينية كبيرة وصغيرة ورقمًا ورمزًا.',
          'En az 12 karakter, büyük ve küçük harf, rakam ve simge kullanın.')}</p>
        <Password name="confirm" label={t('Confirm new password','تأكيد كلمة المرور','Yeni parolayı doğrula')} />
        <button className="primary" disabled={busy}>{busy ? '…' : reset ?
          t('Reset Password','تعيين كلمة المرور','Parolayı sıfırla') : t('Change Password','تغيير كلمة المرور','Parolayı değiştir')}</button>
      </form>}
    {error && <p role="alert">{error}</p>}
  </>;
}
