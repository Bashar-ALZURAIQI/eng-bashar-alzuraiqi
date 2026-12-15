import { Link } from 'react-router-dom';
import { Github, Linkedin, Mail } from 'lucide-react';
import { useLanguage } from '@/providers/LanguageContext';
import { XMark } from '@/components/XMark';
import { profile, emailUrl } from '@/content/profile';
import { Brand } from '@/components/Brand';

const socialIcon = {
  GitHub: Github,
  LinkedIn: Linkedin,
  X: XMark,
};

export function Footer() {
  const { t, L } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <footer className="relative border-t border-line">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="flex flex-col items-center justify-between gap-8 md:flex-row md:items-start">
          <div className="text-center md:text-start">
            <Link to="/" className="inline-flex">
              <Brand />
            </Link>
            <p className="mt-2 max-w-xs text-sm text-ink-dim">{L(profile.tagline)}</p>
          </div>

          <div className="flex items-center gap-3">
            {profile.socials.map((s) => {
              const Icon = socialIcon[s.label];
              if (!s.url) {
                const label = t('hero.unavailable').replace('{name}', s.label);
                return (
                  <span key={s.label} role="img" title={label} aria-label={label}
                    className="cursor-not-allowed rounded-full border border-line p-2.5 text-ink-dim">
                    <Icon className="h-4 w-4" />
                  </span>
                );
              }
              return (
                <a
                  key={s.label}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={s.label}
                  className="rounded-full border border-line p-2.5 text-ink-soft transition-all hover:-translate-y-0.5 hover:border-accent/50 hover:text-accent"
                >
                  <Icon className="h-4 w-4" />
                </a>
              );
            })}
            <a
              href={emailUrl}
              aria-label={t('contact.email')}
              className="rounded-full border border-line p-2.5 text-ink-soft transition-all hover:-translate-y-0.5 hover:border-accent/50 hover:text-accent"
            >
              <Mail className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-line pt-6 text-xs text-ink-dim sm:flex-row">
          <p>
            © {year} {profile.name}. {t('footer.rights')}
          </p>
          <p>{t('footer.built')}</p>
        </div>
      </div>
    </footer>
  );
}
