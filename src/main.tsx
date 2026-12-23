import { initializeContent } from './data/content';
import { language as requestedLanguage, localized, metadata, publicRoute } from './seo/metadata';
import portrait from 'virtual:portrait';
import './index.css';
import { messages, projectStatus } from './content/startup';

const route=publicRoute(location.pathname);
if(route.path==='/'){
  const preload=document.createElement('link');
  preload.rel='preload';
  preload.as='image';
  preload.fetchPriority='high';
  preload.href=portrait;
  document.head.append(preload);
}
const saved = localStorage.getItem('bz-lang');
const admin = /^\/admin(?:\/|$)/.test(location.pathname);
const language = route.prefix ?? requestedLanguage(location.search) ?? (saved === 'ar' || saved === 'tr' ? saved : 'en');
const root = document.getElementById('root')!;
const intro = root.querySelector<HTMLElement>(':scope > main[data-intro]');
let changingLanguage = false;
if (intro) {
  const theme = localStorage.getItem('bz-theme');
  document.documentElement.classList.add(theme==='light'||theme==='midnight' ? 'theme-'+theme : 'theme-dark');
}
if (!admin) {
  const url = new URL(location.href);
  url.pathname = localized(route.path, language);
  url.searchParams.delete('lang');
  if (intro && !route.prefix && intro.lang !== language) {
    changingLanguage = true;
    location.replace(url.href);
  }
  else if (url.href !== location.href) history.replaceState(history.state, '', url);
}
document.documentElement.lang = language;
document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
const [loading, genericFailure, retry] = messages[language];
const detail = /^\/projects\/[^/]+\/?$/.test(route.path);
const failure = detail ? projectStatus[language].unavailable : genericFailure;

function status(failed: boolean) {
  // A valid, route-specific introduction must outlive both the timer and a failed import.
  const safe = intro && !admin && intro.dataset.intro === route.path && intro.lang === language;
  if (intro && !failed) return;
  const panel = document.createElement('div');
  panel.lang = language;
  panel.dir = language === 'ar' ? 'rtl' : 'ltr';
  panel.className = 'min-h-screen grid place-content-center gap-4 text-center';
  panel.setAttribute('role', failed ? 'alert' : 'status');
  panel.textContent = safe ? '' : failed ? failure : loading;
  if (failed && !safe) {
    document.head.querySelectorAll('[data-seo]').forEach(el=>el.remove());
    document.title = failure;
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.append(meta);
  }
  if (failed) {
    if (detail) {
      const back = document.createElement('a');
      back.href = localized('/projects', language);
      back.textContent = projectStatus[language].back;
      back.className = 'underline';
      panel.append(back);
    }
    const button = document.createElement('button');
    button.className = 'underline';
    button.textContent = retry;
    button.onclick = () => location.reload();
    panel.append(button);
  }
  if (safe) {
    // Drop unverified account links and profile fields. Keep the original root policy.
    const site = document.documentElement.dataset.indexOrigin === location.origin ? location.origin : '';
    const template = document.createElement('template');
    template.innerHTML = metadata(site,route.path,language,undefined,[],undefined,{root:!route.prefix});
    document.head.querySelectorAll('[data-seo]').forEach(el=>el.remove());
    document.head.append(template.content);
    panel.className = 'flex flex-wrap gap-4 text-ink-soft';
    intro.append(panel);
  } else root.replaceChildren(panel);
}

const timer = window.setTimeout(() => status(false), 250);
if (admin) {
  document.title = 'Administration | ENG. Bashar Alzuraiqi';
  const policy = document.createElement('meta');
  policy.name = 'referrer';
  policy.content = 'no-referrer';
  document.head.append(policy);
}
const start = admin ? import('./admin/mount') : changingLanguage ? Promise.resolve()
  : initializeContent().then(() => import('./mount'));
start
  .catch(() => status(true))
  .finally(() => window.clearTimeout(timer));
