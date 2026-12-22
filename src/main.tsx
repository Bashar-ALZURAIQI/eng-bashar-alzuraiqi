import { initializeContent } from './data/content';
import { language as requestedLanguage, localized, publicRoute } from './seo/metadata';
import portrait from 'virtual:portrait';
import './index.css';

const route=publicRoute(location.pathname);
if(route.path==='/'){
  const preload=document.createElement('link');
  preload.rel='preload';
  preload.as='image';
  preload.fetchPriority='high';
  preload.href=portrait;
  document.head.append(preload);
}

const messages = {
  en: ['Loading…', 'Could not load the portfolio.', 'Retry'],
  ar: ['جارٍ التحميل…', 'تعذّر تحميل الموقع.', 'إعادة المحاولة'],
  tr: ['Yükleniyor…', 'Site yüklenemedi.', 'Yeniden dene'],
};
const saved = localStorage.getItem('bz-lang');
const admin = /^\/admin(?:\/|$)/.test(location.pathname);
const language = route.prefix ?? requestedLanguage(location.search) ?? (saved === 'ar' || saved === 'tr' ? saved : 'en');
if (!admin) {
  const url = new URL(location.href);
  url.pathname = localized(route.path, language);
  url.searchParams.delete('lang');
  if (url.href !== location.href) history.replaceState(history.state, '', url);
}
document.documentElement.lang = language;
document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
const [loading, failure, retry] = messages[language];
const root = document.getElementById('root')!;

function status(failed: boolean) {
  const panel = document.createElement('div');
  panel.lang = language;
  panel.dir = language === 'ar' ? 'rtl' : 'ltr';
  panel.className = 'min-h-screen grid place-content-center gap-4 text-center';
  panel.setAttribute('role', failed ? 'alert' : 'status');
  panel.textContent = failed ? failure : loading;
  if (failed) {
    document.head.querySelectorAll('[data-seo]').forEach(el=>el.remove());
    document.title = failure;
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.append(meta);
    const button = document.createElement('button');
    button.className = 'underline';
    button.textContent = retry;
    button.onclick = () => location.reload();
    panel.append(button);
  }
  root.replaceChildren(panel);
}

const timer = window.setTimeout(() => status(false), 250);
if (admin) {
  document.title = 'Administration | ENG. Bashar Alzuraiqi';
  const policy = document.createElement('meta');
  policy.name = 'referrer';
  policy.content = 'no-referrer';
  document.head.append(policy);
}
const start = admin ? import('./admin/mount') : initializeContent().then(() => import('./mount'));
start
  .catch(() => status(true))
  .finally(() => window.clearTimeout(timer));
