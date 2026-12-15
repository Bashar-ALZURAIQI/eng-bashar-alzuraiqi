import { createRoot } from 'react-dom/client';
import { LanguageProvider } from '../providers/LanguageProvider';
import { ThemeProvider } from '../providers/ThemeProvider';
import { AccessPage } from './AccessPage';
import { Forgot, Reset } from './RecoveryPages';

const page = location.pathname === '/admin/forgot-password' ? <Forgot />
  : location.pathname === '/admin/reset-password' ? <Reset /> : <AccessPage />;

createRoot(document.getElementById('root')!).render(
  <ThemeProvider><LanguageProvider>{page}</LanguageProvider></ThemeProvider>
);
