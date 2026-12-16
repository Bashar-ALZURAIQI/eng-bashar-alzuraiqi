import { useEffect, useState } from 'react';
import { EmailComposer } from '@/components/EmailComposer';
import { ContactIcon, HeroSocials } from '@/components/HeroSocials';
import {
  CalendarCheck, Info, Mail, Copy, Check, Zap, Code2, FlaskConical, GraduationCap,
  BriefcaseBusiness, Ellipsis, Share2, type LucideIcon,
} from 'lucide-react';
import { CircuitHeader } from '@/components/CircuitHeader';
import { PageReveal as Reveal } from '@/components/PageReveal';
import { contactCopy as copy, subjects } from '@/content/publicPages';
import { contactHref, placementItems, preferredEmail } from '@/content/contact';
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

  const channels=placementItems('contact').filter(item=>item.kind!=='social');
  if(!channels.length)return null;
  async function copyEmail(value:string) {
    try {
      await navigator.clipboard.writeText(value);
      setFeedback('contact.copied');
    } catch {
      setFeedback('contact.failed');
    }
  }

  return (
    <Reveal delay={.1} className="contact-panel">
      <PanelTitle icon={Info} title={copy.info?L(copy.info):t('nav.contact')} text={copy.infoIntro&&L(copy.infoIntro)} />
      {channels.map(item=>{
        const href=contactHref(item.kind,item.value);
        return <div key={item.id} className="mt-4 flex items-center gap-3 border-t border-accent/15 pt-4">
          <ContactIcon item={item} className="h-5 w-5 shrink-0 text-accent"/>
          <div className="min-w-0 break-words">
            <p className="text-sm font-bold">{item.label?L(item.label):t('contact.email')}</p>
            {href?<a href={href} dir="ltr" className="text-sm hover:text-accent" target={href.startsWith('https:')?'_blank':undefined}
              rel={href.startsWith('https:')?'noopener noreferrer':undefined}>{item.value}</a>:<span>{item.localized_value?L(item.localized_value):item.value}</span>}
            {item.description&&<p className="text-sm text-ink-soft">{L(item.description)}</p>}
          </div>
          {item.kind==='email'&&<button className="copy-email ms-auto rounded-xl border border-accent/25 p-3 text-accent hover:bg-accent/10"
            onClick={()=>void copyEmail(item.value)} aria-label={t('contact.copy')}>
            {feedback==='contact.copied'?<Check size={18}/>:<Copy size={18}/>}
          </button>}
        </div>;
      })}
      <p role="status" className="mt-2 min-h-5 text-sm text-accent">{feedback && t(feedback)}</p>
    </Reveal>
  );
}

export function ContactPage() {
  const [subject, setSubject] = useState('');
  const email=preferredEmail();
  const composer=email&&contactHref('email',email.value);
  const contactItems=placementItems('contact');
  const socials=contactItems.some(item=>item.kind==='social');
  const channels=contactItems.some(item=>item.kind!=='social');
  const availability=Boolean(copy.status||copy.collaboration||copy.research||copy.professional);
  const canCompose=Boolean(composer&&subjects.length);
  const { t, L } = useLanguage();
  return (
    <main className="circuit-page contact-page pb-20">
      <CircuitHeader badge={t('nav.contact')} title={copy.heading?L(copy.heading):t('nav.contact')} intro={copy.subtitle?L(copy.subtitle):copy.intro?L(copy.intro):''} />
      <div className="public-container space-y-6">
        {copy.subtitle&&copy.intro&&<p className="text-ink-soft">{L(copy.intro)}</p>}
        {(canCompose||channels||availability)&&<div className={'grid gap-6'+(canCompose&&(channels||availability)?' lg:grid-cols-[1.45fr_1fr]':'')}>
          {composer&&subjects.length>0&&<Reveal className="contact-panel">
            <PanelTitle icon={Mail} title={copy.send?L(copy.send):t('contact.draft')} text={copy.draftNote&&L(copy.draftNote)} />
            <EmailComposer subject={subject} setSubject={setSubject} emailUrl={composer} />
          </Reveal>}
          {(channels||availability)&&<div className="grid min-w-0 gap-6">
            <ContactInformation />
            {availability&&<Reveal delay={.2} className="contact-panel">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <PanelTitle icon={CalendarCheck} title={copy.availability?L(copy.availability):t('nav.contact')} />
                {copy.status&&<span className="availability-status flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />{L(copy.status)}
                </span>}
              </div>
              {[copy.collaboration,copy.professional,copy.research].filter(Boolean).map((message,i)=><p key={i} className="mt-4 leading-relaxed text-ink-soft">{L(message)}</p>)}
            </Reveal>}
          </div>}
        </div>}
        {composer&&subjects.length>0&&<Reveal className="contact-panel">
          <PanelTitle icon={Zap} title={copy.quick?L(copy.quick):t('contact.subject')} text={copy.choose&&L(copy.choose)} />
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
        </Reveal>}
        {socials&&<Reveal delay={.1} className="contact-panel flex flex-wrap items-center justify-between gap-5">
          <PanelTitle icon={Share2} title={copy.online?L(copy.online):t('hero.social')} text={copy.connect&&L(copy.connect)} />
          <HeroSocials labeled />
        </Reveal>}
        {copy.closing&&<p className="text-ink-soft">{L(copy.closing)}</p>}
      </div>
    </main>
  );
}
