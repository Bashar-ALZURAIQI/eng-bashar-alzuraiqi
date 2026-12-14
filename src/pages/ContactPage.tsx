import { useState } from 'react';
import { Mail, Check, Copy, Github, Linkedin, Twitter, ArrowUpRight, MapPin } from 'lucide-react';
import { useLanguage } from '@/providers/LanguageProvider';
import { profile } from '@/content/profile';
import { Reveal } from '@/components/Reveal';
import { PageHeader } from '@/sections/Hero';

const socialIcon: Record<string, typeof Github> = {
  GitHub: Github,
  LinkedIn: Linkedin,
  X: Twitter,
};

export function ContactPage() {
  const { t, L } = useLanguage();
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <PageHeader badge={t('nav.contact')} title={t('contact.title')} subtitle={t('contact.subtitle')} />
      <main className="pb-24">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <Reveal>
            <div className="card-glow flex flex-col items-start gap-6 rounded-3xl border border-line bg-surface-900 p-7 sm:p-9 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent/10 text-accent">
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-ink-dim">{t('contact.email')}</p>
                  <a
                    href={`mailto:${profile.email}`}
                    className="mt-0.5 block font-display text-lg font-semibold transition-colors hover:text-accent sm:text-xl"
                  >
                    {profile.email}
                  </a>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-dim">
                    <MapPin className="h-3 w-3" aria-hidden="true" />
                    {L(profile.location)}
                  </p>
                </div>
              </div>
              <button
                onClick={copyEmail}
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm font-medium text-ink-soft transition-all hover:border-accent/60 hover:text-accent active:scale-95"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-secondary" aria-hidden="true" />
                    {t('contact.copied')}
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    {t('contact.copyHint')}
                  </>
                )}
              </button>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <h2 className="mt-12 font-display text-lg font-semibold">{t('contact.socials')}</h2>
            <ul className="mt-5 divide-y divide-line rounded-2xl border border-line bg-surface-900">
              {profile.socials.map((s) => {
                const Icon = socialIcon[s.label] ?? ArrowUpRight;
                return (
                  <li key={s.label}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-surface-800/60"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-800 text-ink-soft transition-colors group-hover:text-accent">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold">{s.label}</span>
                        <span className="block truncate text-xs text-ink-dim">{s.handle}</span>
                      </span>
                      <ArrowUpRight className="ms-auto h-4 w-4 shrink-0 text-ink-dim transition-all group-hover:rotate-45 group-hover:text-accent" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </Reveal>

          <Reveal delay={0.15}>
            <p className="mt-8 text-center text-xs leading-relaxed text-ink-dim">{t('contact.note')}</p>
          </Reveal>
        </div>
      </main>
    </>
  );
}
