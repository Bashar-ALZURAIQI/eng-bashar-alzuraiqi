import { initializeContent } from './data/content';
import './index.css';

const messages = {
  en: ['Loading…', 'Could not load the portfolio.', 'Retry'],
  ar: ['جارٍ التحميل…', 'تعذّر تحميل الموقع.', 'إعادة المحاولة'],
  tr: ['Yükleniyor…', 'Site yüklenemedi.', 'Yeniden dene'],
};
const saved = localStorage.getItem('bz-lang');
const language = saved === 'ar' || saved === 'tr' ? saved : 'en';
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
    const button = document.createElement('button');
    button.className = 'underline';
    button.textContent = retry;
    button.onclick = () => location.reload();
    panel.append(button);
  }
  root.replaceChildren(panel);
}

const timer = window.setTimeout(() => status(false), 250);
const admin = /^\/admin(?:\/|$)/.test(location.pathname);
if (admin) {
  const policy = document.createElement('meta');
  policy.name = 'referrer';
  policy.content = 'no-referrer';
  document.head.append(policy);
}
const start = admin ? import('./admin/mount') : initializeContent().then(() => import('./mount'));
start
  .catch(() => status(true))
  .finally(() => window.clearTimeout(timer));
