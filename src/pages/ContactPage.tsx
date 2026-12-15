import { useState } from 'react';
import { EmailComposer } from '@/components/EmailComposer';
import { CalendarCheck, Info, Mail, type LucideIcon } from 'lucide-react';
import { CircuitHeader } from '@/components/CircuitHeader';
import { Reveal } from '@/components/Reveal';
import { contactCopy as copy } from '@/content/publicPages';
import { emailUrl, profile } from '@/content/profile';
import { useLanguage } from '@/providers/LanguageContext';
import './Contact.css';

function PanelTitle({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text?: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="contact-icon"><Icon size={23} aria-hidden="true" /></span>
      <div>
        <h2 className="text-xl font-bold">{title}</h2>
        {text && <p className="mt-1 text-sm leading-relaxed text-ink-soft">{text}</p>}
      </div>
    </div>
  );
}

export function ContactPage() {
  const [subject, setSubject] = useState('');
  const { t, L } = useLanguage();
  return (
    <main className="circuit-page contact-page pb-20">
      <CircuitHeader badge={t('nav.contact')} title={L(copy.heading)} intro={L(copy.intro)} />
      <div className="public-container space-y-6">
        <div className="grid gap-6 lg:grid-cols-[1.45fr_1fr]">
          <Reveal className="contact-panel">
            <PanelTitle icon={Mail} title={L(copy.send)} text={L(copy.draftNote)} />
            <EmailComposer subject={subject} setSubject={setSubject} />
          </Reveal>
          <div className="grid min-w-0 gap-6">
            <Reveal delay={.1} className="contact-panel">
              <PanelTitle icon={Info} title={L(copy.info)} text={L(copy.infoIntro)} />
              <a href={emailUrl} dir="ltr" className="mt-6 block text-sm font-semibold">{profile.email}</a>
            </Reveal>
            <Reveal delay={.2} className="contact-panel">
              <PanelTitle icon={CalendarCheck} title={L(copy.availability)} />
              <p className="mt-4 leading-relaxed text-ink-soft">{L(copy.collaboration)}</p>
            </Reveal>
          </div>
        </div>
      </div>
    </main>
  );
}
