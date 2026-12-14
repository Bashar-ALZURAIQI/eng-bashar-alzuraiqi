import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { useLanguage } from '@/providers/LanguageProvider';

export function NotFoundPage() {
  const { t } = useLanguage();
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
      <Compass className="h-12 w-12 text-accent" aria-hidden="true" />
      <h1 className="font-display text-5xl font-bold text-gradient">404</h1>
      <h2 className="text-xl font-semibold">{t('notfound.title')}</h2>
      <p className="max-w-sm text-ink-soft">{t('notfound.body')}</p>
      <Link
        to="/"
        className="mt-2 rounded-full bg-accent px-7 py-3 text-sm font-semibold text-surface-950 transition-transform hover:scale-[1.03] active:scale-95"
      >
        {t('notfound.cta')}
      </Link>
    </main>
  );
}
