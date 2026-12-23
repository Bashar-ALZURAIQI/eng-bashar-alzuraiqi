import { startTransition, useEffect, useState } from 'react';
import { copy, localized, paths, publicRoute } from './seo/metadata';
import { unavailable } from './data/content';
import { messages, projectStatus } from './content/startup';
import { useLanguage } from './providers/LanguageContext';
import { LanguageProvider } from './providers/LanguageProvider';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useReducedMotion } from 'framer-motion';
import { PageHead } from './seo/PageHead';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ScrollToTop } from '@/components/ScrollToTop';
import { HomePage } from '@/pages/HomePage';
import { AboutPage } from '@/pages/AboutPage';
import { ProjectsPage } from '@/pages/ProjectsPage';
import { ProjectDetailPage } from '@/pages/ProjectDetailPage';
import { AchievementsPage } from '@/pages/AchievementsPage';
import { ContactPage } from '@/pages/ContactPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

function PageShell({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function AppRoutes() {
  const location = useLocation();
  const {lang} = useLanguage();
  const path = location.pathname.replace(/\/+$/, '') || '/';
  const missingSection = (path==='/projects' && unavailable('projects'))
    || (path==='/achievements' && (unavailable('achievements') || unavailable('achievement_categories')))
    || (path==='/contact' && unavailable('contact_presentation'));
  const unverified = /^\/projects\/[^/]+$/.test(path) && unavailable('projects');
  if (missingSection || unverified) {
    const [label,text] = copy[lang][paths.indexOf(path)] ?? [projectStatus[lang].unavailable, ''];
    return <main className="public-container startup mt-24">
      <section><h1>{label}</h1>{text && <p>{text}</p>}
        {unverified && <a href={localized('/projects',lang)}>{projectStatus[lang].back}</a>}
      </section>
    </main>;
  }
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageShell><HomePage /></PageShell>} />
        <Route path="/about" element={<PageShell><AboutPage /></PageShell>} />
        <Route path="/projects" element={<PageShell><ProjectsPage /></PageShell>} />
        <Route path="/projects/:id" element={<PageShell><ProjectDetailPage /></PageShell>} />
        <Route path="/achievements" element={<PageShell><AchievementsPage /></PageShell>} />
        <Route path="/contact" element={<PageShell><ContactPage /></PageShell>} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function LocalizedApp() {
  const current = () => publicRoute(window.location.pathname).prefix ?? 'en';
  const [lang, setLang] = useState(current);
  useEffect(() => {
    const sync = () => startTransition(() => setLang(current()));
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);
  return <BrowserRouter basename={'/' + lang}>
    <LanguageProvider requested={lang} onLanguage={next=>{
      if (next === lang) return;
      const url = new URL(window.location.href);
      url.pathname = localized(publicRoute(url.pathname).path, next);
      history.replaceState(history.state, '', url);
      window.dispatchEvent(new PopStateEvent('popstate', {state:history.state}));
    }}><App /></LanguageProvider>
  </BrowserRouter>;
}

function App() {
  const {lang} = useLanguage();
  return (
    <div className="flex min-h-screen flex-col">
      <PageHead />
      <ScrollToTop />
      <Navbar />
      <div className="flex-1">
        <AppRoutes />
        {unavailable() && <div className="public-container py-6 text-center">
          <button type="button" className="text-accent underline" onClick={()=>window.location.reload()}>
            {messages[lang][2]}
          </button>
        </div>}
      </div>
      <Footer />
    </div>
  );
}
