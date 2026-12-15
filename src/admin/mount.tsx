import { createRoot } from 'react-dom/client';
import { LanguageProvider } from '../providers/LanguageProvider';
import { ThemeProvider } from '../providers/ThemeProvider';
import { AccessPage } from './AccessPage';

createRoot(document.getElementById('root')!).render(
  <ThemeProvider><LanguageProvider><AccessPage /></LanguageProvider></ThemeProvider>
);
