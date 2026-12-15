import { useState, type FormEvent } from 'react';
import { Mail, MessageCircle, Send, Tag, User } from 'lucide-react';
import { subjects } from '@/content/publicPages';
import { emailUrl } from '@/content/profile';
import { useLanguage } from '@/providers/LanguageContext';

const limit = 1000;

export function EmailComposer({ subject, setSubject }: { subject: string; setSubject: (id: string) => void }) {
  const { L, t } = useLanguage();
  const [count, setCount] = useState(0);

  function compose(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const selected = subjects.find(entry => entry.id === subject);
    for (const field of form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input, select, textarea')) {
      field.setCustomValidity(field.value.trim() ? '' : t('contact.required'));
      if (field.validity.typeMismatch) field.setCustomValidity(t('contact.invalid'));
    }
    if (!form.reportValidity() || !selected) return;

    const fields = new FormData(form);
    const body = [
      t('contact.sender') + ': ' + String(fields.get('name')).trim(),
      t('contact.reply') + ': ' + String(fields.get('email')).trim(),
      '',
      String(fields.get('message')).trim().replace(/\r?\n/g, '\r\n'),
    ].join('\r\n');
    const draft = document.createElement('a');
    draft.href = emailUrl + '?subject=' + encodeURIComponent(L(selected.label)) + '&body=' + encodeURIComponent(body);
    draft.click();
  }

  return (
    <form className="contact-form mt-6 grid gap-4" autoComplete="off" noValidate onSubmit={compose}
      onInput={event => {
        const field = event.target as HTMLInputElement;
        field.setCustomValidity(field.value.trim() ? '' : t('contact.required'));
      }}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <User aria-hidden="true" />
          <input name="name" required maxLength={100} aria-label={t('contact.sender')} placeholder={t('contact.sender') + ' *'} />
        </label>
        <label>
          <Mail aria-hidden="true" />
          <input type="email" name="email" required maxLength={254} aria-label={t('contact.reply')} placeholder={t('contact.reply') + ' *'} />
        </label>
      </div>
      <label>
        <Tag aria-hidden="true" />
        <select name="subject" required value={subject} aria-label={t('contact.subject')}
          onChange={event => setSubject(event.target.value)}>
          <option disabled value="">{t('contact.subject')} *</option>
          {subjects.map(item => <option key={item.id} value={item.id}>{L(item.label)}</option>)}
        </select>
      </label>
      <label>
        <MessageCircle aria-hidden="true" />
        <textarea name="message" id="contact-message" required maxLength={limit} rows={5}
          onChange={event => setCount(event.target.value.length)}
          aria-label={t('contact.message')} placeholder={t('contact.message') + ' *'} />
        <span dir="ltr" className="absolute bottom-3 end-4 text-xs text-ink-soft">{count} / {limit}</span>
      </label>
      <button type="submit" className="inline-flex items-center justify-center gap-3 justify-self-start rounded-full bg-accent px-6 py-3 text-sm font-bold text-surface-950">
        <Send size={18} className="rtl:-scale-x-100" aria-hidden="true" />{t('contact.draft')}
      </button>
    </form>
  );
}
