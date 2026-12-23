import {copy, eligible, escapeHtml, localized, locales, metadata, paths} from './src/seo/metadata.ts';
import {homeLabel, projectStatus} from './src/content/startup.ts';
import {sitemap} from './src/seo/core.ts';

// Only the approved editorial copy is durable. No database rows or contact values here.
function introduction(path, lang, detail) {
  const labels = copy[lang];
  const navigation = paths.map((target,i)=>
    `<a href="${localized(target,lang)}">${escapeHtml(i ? labels[i][0] : homeLabel[lang])}</a>`).join(' ');
  const languages = locales.map(l=>
    `<a lang="${l}" href="${localized(path,l)}">${l.toUpperCase()}</a>`).join(' ');
  const [label, text] = labels[detail ? 2 : paths.indexOf(path)];
  const name = lang==='ar'?'بشار الزريقي':'Bashar Alzuraiqi';
  const heading = path==='/' ? name+' | '+label : label+' | '+name;
  const body = detail
    ? `<noscript><p>${escapeHtml(projectStatus[lang].script)}</p></noscript><a href="/${lang}/projects">${escapeHtml(projectStatus[lang].back)}</a>`
    : `<h1>${escapeHtml(heading)}</h1><p>${escapeHtml(text)}</p>`;
  return `<!--intro--><main class="public-container startup" data-intro="${detail?'detail':path}" lang="${lang}" dir="${lang==='ar'?'rtl':'ltr'}">
    <nav>${navigation}</nav><nav dir="ltr">${languages}</nav><section>${body}</section>
  </main><!--/intro-->`;
}

export function staticFiles(shell, projects, profile, accounts = [], site = '', shares = {}) {
  const files = new Map();
  const entries = projects.filter(eligible);
  function add(path, lang, project, root = false) {
    const head = metadata(site, path, lang, project, accounts, profile, {root,shares});
    const marker = site ? ' data-index-origin="'+site+'"' : '';
    const html = shell.replace(/<html[^>]*>/, `<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}"${marker}>`)
      .replace('<div id="root"></div>',()=>'<div id="root">'+introduction(path,lang,!!project)+'</div>')
      .replace(/<title data-seo[^>]*>.*?<\/title>\s*<meta data-seo[^>]*>/s,
        () => root ? '<!--root-preview-->'+head+'<!--/root-preview-->' : head);
    if (!html.includes(head) || !html.includes('<!--intro-->') ||
        (!site && (!html.includes('noindex, nofollow') || html.includes('data-index-origin')))) {
      throw Error('Unsafe or missing static metadata');
    }
    const file = root ? 'index.html' : localized(path,lang).slice(1)+'/index.html';
    if (files.has(file)) throw Error('Duplicate static route');
    files.set(file,html);
  }
  for (const lang of locales) {
    for (const path of paths) add(path,lang);
    for (const project of entries) add('/projects/'+project.id,lang,project);
  }
  // Only the bare domain gets an English card. Auth and legacy rewrites stay neutral.
  if(site) add('/','en',undefined,true);
  else files.set('index.html',shell);
  files.set('spa.html',shell);
  files.set('404.html',shell.replace(/<title data-seo>.*?<\/title>/,'<title data-seo>404</title>'));
  files.set('robots.txt','User-agent: *\nAllow: /\n'+(site?'Sitemap: '+site+'/sitemap.xml\n':''));
  if (site) files.set('sitemap.xml',sitemap(site,entries));
  return files;
}
