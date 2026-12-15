import { FieldLabel } from '../forms/FieldLabel';
import { useFormFields } from '../forms/useFormFields';
import { useEffect, useState, type FormEvent } from 'react';
import { Mail, MessageCircle, Send, Tag, User } from 'lucide-react';
import { subjects } from '@/content/publicPages';
import { emailUrl } from '@/content/profile';
import { useLanguage } from '@/providers/LanguageContext';

const limit = 1000;

export function EmailComposer({ subject, setSubject }: { subject: string; setSubject: (id: string) => void }) {
  const { L, t } = useLanguage();
  const [count, setCount] = useState(0);

  const v=useFormFields();
  const {setLive}=v;
  useEffect(()=>{
    if(subject)setLive(current=>({...current,subject:undefined}));
  },[subject,setLive]);

  function compose(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const selected = subjects.find(entry => entry.id === subject);
    if (!v.valid(form) || !selected) return;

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
    <form className="contact-form mt-6 grid gap-4" autoComplete="off" {...v.formProps} onSubmit={compose}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <FieldLabel>{t('contact.sender')}</FieldLabel>
          <span className="relative block mt-1"><User aria-hidden="true" />
          <input {...v.props('name')} name="name" required maxLength={100} aria-label={t('contact.sender')} placeholder={t('contact.sender')} />
        </span>{v.note('name')}</label>
        <label>
          <FieldLabel>{t('contact.reply')}</FieldLabel>
          <span className="relative block mt-1"><Mail aria-hidden="true" />
          <input type="email" {...v.props('email')} name="email" required maxLength={254} aria-label={t('contact.reply')} placeholder={t('contact.reply')} />
        </span>{v.note('email')}</label>
      </div>
      <label>
        <FieldLabel>{t('contact.subject')}</FieldLabel>
        <span className="relative block mt-1"><Tag aria-hidden="true" />
        <select {...v.props('subject')} name="subject" required value={subject} aria-label={t('contact.subject')}
          onChange={event => setSubject(event.target.value)}>
          <option disabled value="">{t('contact.subject')}</option>
          {subjects.map(item => <option key={item.id} value={item.id}>{L(item.label)}</option>)}
        </select>
      </span>{v.note('subject')}</label>
      <label>
        <FieldLabel>{t('contact.message')}</FieldLabel>
        <span className="relative block mt-1"><MessageCircle aria-hidden="true" />
        <textarea {...v.props('message')} name="message" id="contact-message" required maxLength={limit} rows={5}
          onChange={event => setCount(event.target.value.length)}
          aria-label={t('contact.message')} placeholder={t('contact.message')} />
        <span dir="ltr" className="absolute bottom-3 end-4 text-xs text-ink-soft">{count} / {limit}</span>
      </span>{v.note('message')}</label>
      <button type="submit" className="inline-flex items-center justify-center gap-3 justify-self-start rounded-full bg-accent px-6 py-3 text-sm font-bold text-surface-950">
        <Send size={18} className="rtl:-scale-x-100" aria-hidden="true" />{t('contact.draft')}
      </button>
    </form>
  );
}
