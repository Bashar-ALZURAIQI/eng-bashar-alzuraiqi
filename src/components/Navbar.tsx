import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, Globe, Moon, Sun, Star, MonitorSmartphone } from 'lucide-react';
import { useLanguage } from '@/providers/LanguageContext';
import { useTheme, themes } from '@/providers/ThemeContext';
import { profile } from '@/content/profile';
import { languages, languageMeta } from '@/content/i18n';
import { Brand } from '@/components/Brand';
import type { Theme } from '@/providers/ThemeContext';

const themeIcon: Record<Theme, typeof Sun> = {
  dark: Moon,
  light: Sun,
  midnight: Star,
};

function ThemeSwitch() {
  const { t: translate } = useLanguage();
  const { theme, setTheme } = useTheme();
  return (
    <div
      role="group"
      aria-label={translate('theme.label')}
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
            aria-label={translate('theme.' + t)}
            className={`relative rounded-full p-1.5 xl:p-2 transition-colors ${
              active ? 'text-accent' : 'text-ink-soft hover:text-accent'
            }`}
          >
            {active && (
              <motion.span
                layoutId="theme-pill"
                className="absolute inset-0 rounded-full border border-accent bg-accent/10 shadow-[0_0_12px_rgb(var(--c-accent)/0.16)]"
                transition={{ type: 'spring', duration: 0.5 }}
              />
            )}
            <Icon className="relative h-3.5 w-3.5 xl:h-5 xl:w-5" />
          </button>
        );
      })}
    </div>
  );
}

function LangSwitch() {
  const { lang, setLang, t } = useLanguage();
  return (
    <div
      role="group"
      aria-label={t('lang.label')}
      className="flex items-center gap-0.5 rounded-full border border-line bg-surface-900/60 p-0.5"
    >
      {languages.map((l) => {
        const active = lang === l;
        return (
          <button
            key={l}
            onClick={() => setLang(l)}
            aria-pressed={active}
            className={`relative rounded-full px-2.5 py-1 text-xs xl:text-base font-semibold tracking-wide transition-colors ${
              active ? 'text-surface-950' : 'text-ink-soft hover:text-accent'
            }`}
          >
            {active && (
              <motion.span
                layoutId="lang-pill"
                className="absolute inset-0 rounded-full bg-accent"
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
      className={`fixed inset-x-0 top-0 z-50 border-b border-line transition-all duration-500 ${
        scrolled || open ? 'glass py-2' : 'bg-transparent py-4 xl:py-[min(1.55vw,26px)]'
      }`}
    >
      <nav
        className="mx-auto flex max-w-[1672px] items-center justify-between px-5 sm:px-8 xl:ps-[6.7%] xl:pe-[3.8%]"
        aria-label={t('home.navigation')}
      >
        <Link to="/" className="group flex items-center gap-2.5" aria-label={profile.brand + " " + profile.name}>
          <Brand interactive />
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `relative rounded-full px-2 xl:px-[1.15vw] 2xl:px-5 py-2.5 text-sm xl:text-[clamp(15px,1.22vw,20px)] transition-colors ${
                    isActive ? 'text-ink' : 'text-ink-dim hover:text-ink'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 rounded-full border border-accent/50 bg-accent/10 shadow-[inset_0_-5px_18px_rgb(var(--c-accent)/0.2),0_3px_18px_rgb(var(--c-accent)/0.12)]"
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

        <div className="hidden items-center gap-2 xl:gap-5 lg:flex">
          <LangSwitch />
          <ThemeSwitch />
        </div>

        <button
          className="rounded-full border border-line p-2 text-ink lg:hidden"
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
            className="glass overflow-hidden border-b border-line lg:hidden"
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
                          ? 'bg-accent/10 ring-1 ring-accent/50 text-ink'
                          : 'text-ink-soft hover:bg-surface-800/60'
                      }`
                    }
                  >
                    {t(item.key)}
                  </NavLink>
                </motion.li>
              ))}
              <li className="flex flex-wrap items-center gap-3 px-2 pt-3">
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
