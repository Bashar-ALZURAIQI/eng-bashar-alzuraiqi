import { Link } from 'react-router-dom';
import { Github, Linkedin, Twitter, Mail, ArrowUpRight } from 'lucide-react';
import { useLanguage } from '@/providers/LanguageProvider';
import { profile } from '@/content/profile';
import { Monogram } from '@/components/Monogram';

const socialIcon: Record<string, typeof Github> = {
  GitHub: Github,
  LinkedIn: Linkedin,
  X: Twitter,
};

export function Footer() {
  const { t, L } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <footer className="relative border-t border-line">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="flex flex-col items-center justify-between gap-8 md:flex-row md:items-start">
          <div className="text-center md:text-start">
            <Link to="/" className="flex items-center gap-2.5 font-display text-2xl font-bold">
              <Monogram className="h-9 w-9 text-ink" />
              <span className="text-gradient">{profile.brand}</span>
            </Link>
            <p className="mt-2 max-w-xs text-sm text-ink-dim">{L(profile.tagline)}</p>
          </div>

          <div className="flex items-center gap-3">
            {profile.socials.map((s) => {
              const Icon = socialIcon[s.label] ?? ArrowUpRight;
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
              href={`mailto:${profile.email}`}
              aria-label="Email"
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
