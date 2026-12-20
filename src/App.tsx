import { language } from './seo/metadata';
import { LanguageProvider } from './providers/LanguageProvider';
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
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
  const {pathname,search,hash} = useLocation();
  const navigate = useNavigate();
  return <LanguageProvider requested={language(search)} onLanguage={lang=>{
    const params = new URLSearchParams(search);
    params.set('lang',lang);
    navigate({pathname,search:params.toString(),hash},{replace:true,preventScrollReset:true});
  }}><App /></LanguageProvider>;
}

function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <PageHead />
      <ScrollToTop />
      <Navbar />
      <div className="flex-1">
        <AppRoutes />
      </div>
      <Footer />
    </div>
  );
}
