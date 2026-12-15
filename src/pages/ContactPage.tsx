import { useEffect, useState } from 'react';
import { EmailComposer } from '@/components/EmailComposer';
import { HeroSocials } from '@/components/HeroSocials';
import {
  CalendarCheck, Info, Mail, Copy, Check, Zap, Code2, FlaskConical, GraduationCap,
  BriefcaseBusiness, Ellipsis, Share2, type LucideIcon,
} from 'lucide-react';
import { CircuitHeader } from '@/components/CircuitHeader';
import { PageReveal as Reveal } from '@/components/PageReveal';
import { contactCopy as copy, subjects } from '@/content/publicPages';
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

const icons = { project: Code2, research: FlaskConical, academic: GraduationCap, job: BriefcaseBusiness, other: Ellipsis };

function ContactInformation() {
  const { t, L } = useLanguage();
  const [feedback, setFeedback] = useState('');
  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(''), 3000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setFeedback('contact.copied');
    } catch {
      setFeedback('contact.failed');
    }
  }

  return (
    <Reveal delay={.1} className="contact-panel">
      <PanelTitle icon={Info} title={L(copy.info)} text={L(copy.infoIntro)} />
      <div className="mt-6 flex items-center gap-3 border-t border-accent/15 pt-5">
        <Mail size={22} className="shrink-0 text-accent" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-sm font-bold">{t('contact.email')}</p>
          <a href={emailUrl} dir="ltr" className="text-sm hover:text-accent">{profile.email}</a>
        </div>
        <button className="copy-email ms-auto rounded-xl border border-accent/25 p-3 text-accent hover:bg-accent/10"
          onClick={copyEmail} aria-label={t('contact.copy')}>
          {feedback === 'contact.copied' ? <Check size={18} /> : <Copy size={18} />}
        </button>
      </div>
      <p role="status" className="mt-2 min-h-5 text-sm text-accent">{feedback && t(feedback)}</p>
    </Reveal>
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
            <ContactInformation />
            <Reveal delay={.2} className="contact-panel">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <PanelTitle icon={CalendarCheck} title={L(copy.availability)} />
                <span className="availability-status flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />{L(copy.status)}
                </span>
              </div>
              <p className="mt-4 leading-relaxed text-ink-soft">{L(copy.collaboration)}</p>
            </Reveal>
          </div>
        </div>
        <Reveal className="contact-panel">
          <PanelTitle icon={Zap} title={L(copy.quick)} text={L(copy.choose)} />
          <div className="contact-shortcuts mt-5 grid grid-cols-2 gap-3 md:grid-cols-5">
            {subjects.map(item => {
              const Icon = icons[item.id] ?? Ellipsis;
              return (
                <button type="button" key={item.id} aria-pressed={subject === item.id}
                  onClick={() => {
                    setSubject(item.id);
                    const message = document.getElementById('contact-message');
                    message?.focus({ preventScroll: true });
                    message?.scrollIntoView({ block: 'center' });
                  }}>
                  <Icon size={28} className="text-accent" aria-hidden="true" />
                  <span className="max-w-[15ch]">{L(item.label)}</span>
                </button>
              );
            })}
          </div>
        </Reveal>
        <Reveal delay={.1} className="contact-panel flex flex-wrap items-center justify-between gap-5">
          <PanelTitle icon={Share2} title={L(copy.online)} text={L(copy.connect)} />
          <HeroSocials labeled />
        </Reveal>
      </div>
    </main>
  );
}
