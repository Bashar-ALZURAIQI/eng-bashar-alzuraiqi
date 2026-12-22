import {eligible, localized, locales, metadata, paths} from './src/seo/metadata.ts';
import {sitemap} from './src/seo/core.ts';

export function staticFiles(shell, projects, profile, accounts = [], site = '', shares = {}) {
  const files = new Map();
  const entries = projects.filter(eligible);
  function add(path, lang, project, root = false) {
    const head = metadata(site, path, lang, project, accounts, profile, {root,shares});
    const marker = site ? ' data-index-origin="'+site+'"' : '';
    const html = shell.replace(/<html[^>]*>/, `<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}"${marker}>`)
      .replace(/<title data-seo[^>]*>.*?<\/title>\s*<meta data-seo[^>]*>/s,
        () => root ? '<!--root-preview-->'+head+'<!--/root-preview-->' : head);
    if (!html.includes(head) || (!site && (!html.includes('noindex, nofollow') || html.includes('data-index-origin')))) {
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
