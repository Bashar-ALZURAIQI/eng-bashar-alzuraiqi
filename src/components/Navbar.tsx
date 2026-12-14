import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, Globe, Moon, Sun, Star, MonitorSmartphone } from 'lucide-react';
import { useLanguage } from '@/providers/LanguageProvider';
import { useTheme, themes } from '@/providers/ThemeProvider';
import { profile } from '@/content/profile';
import { languages, languageMeta } from '@/content/i18n';
import { Monogram } from '@/components/Monogram';
import type { Theme } from '@/providers/ThemeProvider';

const themeIcon: Record<Theme, typeof Sun> = {
  dark: Moon,
  light: Sun,
  midnight: Star,
};

function ThemeSwitch() {
  const { theme, setTheme } = useTheme();
  return (
    <div
      role="group"
      aria-label="Theme"
      className="flex items-center gap-0.5 rounded-full border border-line bg-surface-900/60 p-0.5"
    >
      {themes.map((t) => {
        const Icon = themeIcon[t];
        const active = theme === t;
        return (
          <button
            key={t}
            onClick={() => setTheme(t)}
            aria-pressed={active}
            aria-label={t}
            className={`relative rounded-full p-1.5 transition-colors ${
              active ? 'text-surface-950' : 'text-ink-dim hover:text-ink'
            }`}
          >
            {active && (
              <motion.span
                layoutId="theme-pill"
                className="absolute inset-0 rounded-full bg-accent"
                transition={{ type: 'spring', duration: 0.5 }}
              />
            )}
            <Icon className="relative h-3.5 w-3.5" />
          </button>
        );
      })}
    </div>
  );
}

function LangSwitch() {
  const { lang, setLang } = useLanguage();
  return (
    <div
      role="group"
      aria-label="Language"
      className="flex items-center gap-0.5 rounded-full border border-line bg-surface-900/60 p-0.5"
    >
      {languages.map((l) => {
        const active = lang === l;
        return (
          <button
            key={l}
            onClick={() => setLang(l)}
            aria-pressed={active}
            className={`relative rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide transition-colors ${
              active ? 'text-surface-950' : 'text-ink-dim hover:text-ink'
            }`}
          >
            {active && (
              <motion.span
                layoutId="lang-pill"
                className="absolute inset-0 rounded-full bg-secondary"
                transition={{ type: 'spring', duration: 0.5 }}
              />
            )}
            <span className="relative">{languageMeta[l].flag}</span>
          </button>
        );
      })}
    </div>
  );
}

const navItems = [
  { to: '/', key: 'nav.home' },
  { to: '/about', key: 'nav.about' },
  { to: '/projects', key: 'nav.projects' },
  { to: '/achievements', key: 'nav.achievements' },
  { to: '/contact', key: 'nav.contact' },
];

export function Navbar() {
  const { t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled ? 'glass border-b border-line py-2' : 'bg-transparent py-4'
      }`}
    >
      <nav
        className="mx-auto flex max-w-6xl items-center justify-between px-5 sm:px-8"
        aria-label="Main"
      >
        <Link to="/" className="group flex items-center gap-2.5" aria-label={profile.name}>
          <Monogram className="h-8 w-8 text-ink" interactive />
          <span className="font-display text-xl font-bold tracking-tight">
            <span className="text-gradient">{profile.brand}</span>
          </span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `relative rounded-full px-4 py-2 text-sm transition-colors ${
                    isActive ? 'text-ink' : 'text-ink-dim hover:text-ink'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 rounded-full bg-surface-800"
                        transition={{ type: 'spring', duration: 0.55 }}
                      />
                    )}
                    <span className="relative">{t(item.key)}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2 md:flex">
          <LangSwitch />
          <ThemeSwitch />
        </div>

        <button
          className="rounded-full border border-line p-2 text-ink md:hidden"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label={open ? t('menu.close') : t('menu.open')}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="glass overflow-hidden border-b border-line md:hidden"
          >
            <ul className="space-y-1 px-5 py-4">
              {navItems.map((item, i) => (
                <motion.li
                  key={item.to}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * i }}
                >
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      `block rounded-xl px-4 py-3 text-base ${
                        isActive
                          ? 'bg-surface-800 text-ink'
                          : 'text-ink-soft hover:bg-surface-800/60'
                      }`
                    }
                  >
                    {t(item.key)}
                  </NavLink>
                </motion.li>
              ))}
              <li className="flex items-center gap-3 px-2 pt-3">
                <Globe className="h-4 w-4 text-ink-dim" aria-hidden="true" />
                <LangSwitch />
                <MonitorSmartphone className="ms-2 h-4 w-4 text-ink-dim" aria-hidden="true" />
                <ThemeSwitch />
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
