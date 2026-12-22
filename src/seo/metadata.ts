import type { Language, Localized } from '../content/i18n';

export const locales = ['en','ar','tr'] as const;
export const paths = ['/', '/about', '/projects', '/achievements', '/contact'];
const copy = {
  en: [
    ['Computer Engineering', 'Bashar Alzuraiqi is a Computer Engineering student at Atatürk University. Explore his engineering projects, academic work and experience.'],
    ['About', 'Discover Bashar Alzuraiqi’s education at Atatürk University, technical skills, professional experience and volunteering.'],
    ['Projects', 'Explore Bashar Alzuraiqi’s engineering projects, the problems they address, technologies used and project documentation.'],
    ['Achievements', 'Browse Bashar Alzuraiqi’s certificates, academic achievements and photo gallery.'],
    ['Contact', 'Get in touch with Bashar Alzuraiqi about engineering projects, academic work and professional collaboration.'],
  ],
  ar: [
    ['هندسة الحاسوب', 'بشار الزريقي، طالب هندسة الحاسوب في جامعة أتاتورك. تعرّف على مشاريعه الهندسية ومسيرته الأكاديمية وخبراته.'],
    ['نبذة عني', 'تعرّف على دراسة بشار الزريقي في جامعة أتاتورك ومهاراته التقنية وخبراته المهنية وأنشطته التطوعية.'],
    ['المشاريع', 'استكشف مشاريع بشار الزريقي الهندسية والمشكلات التي تعالجها والتقنيات المستخدمة ووثائق المشاريع.'],
    ['الإنجازات', 'تصفّح شهادات بشار الزريقي وإنجازاته الأكاديمية ومعرض الصور.'],
    ['التواصل', 'تواصل مع بشار الزريقي بشأن المشاريع الهندسية والأنشطة الأكاديمية وفرص التعاون المهني.'],
  ],
  tr: [
    ['Bilgisayar Mühendisliği', 'Atatürk Üniversitesi Bilgisayar Mühendisliği öğrencisi Bashar Alzuraiqi’nin mühendislik projelerini, akademik çalışmalarını ve deneyimlerini keşfedin.'],
    ['Hakkımda', 'Bashar Alzuraiqi’nin Atatürk Üniversitesindeki eğitimi, teknik becerileri, mesleki deneyimleri ve gönüllü çalışmaları.'],
    ['Projeler', 'Bashar Alzuraiqi’nin mühendislik projelerini, ele aldığı sorunları, kullandığı teknolojileri ve proje belgelerini inceleyin.'],
    ['Başarılar', 'Bashar Alzuraiqi’nin sertifikalarına, akademik başarılarına ve fotoğraf galerisine göz atın.'],
    ['İletişim', 'Mühendislik projeleri, akademik çalışmalar ve mesleki iş birliği için Bashar Alzuraiqi ile iletişime geçin.'],
  ],
};

export type Entry = {id:string; title:Localized; summary:Localized; description:Localized; isDemo:boolean};
type Account = {kind:string; value:string};
export const slugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const eligible = (p:Entry) => p.isDemo === false && slugPattern.test(p.id)
  && locales.every(l=>p.title[l]?.trim() && (p.summary[l]?.trim() || p.description[l]?.trim()));

export function origin(value?:string) {
  if (!value?.trim()) return '';
  const url = new URL(value);
  // A Render preview origin can be present in an existing build environment.
  if (url.hostname.endsWith('.onrender.com')) return '';
  if (url.protocol !== 'https:' || url.origin !== value.trim().replace(/\/$/,'')
    || !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(url.hostname)
    || /(^|\.)(localhost|local|test|invalid|example|internal|example\.(com|org|net)|vercel\.app|netlify\.app|pages\.dev|ngrok\S*|trycloudflare\.com)$/.test(url.hostname))
    throw Error('Expected the approved HTTPS site origin');
  return url.origin;
}

export function language(search:string) {
  const requested = new URLSearchParams(search).get('lang');
  return locales.find(l=>l===requested);
}

export function localized(path:string, lang:Language) {
  return '/'+lang+(path==='/'?'':path);
}

export function publicRoute(pathname:string) {
  const prefix = locales.find(l=>pathname==='/'+l || pathname.startsWith('/'+l+'/'));
  const path = (prefix ? pathname.slice(prefix.length + 1) : pathname).replace(/\/+$/,'') || '/';
  return {prefix,path};
}

export type Identity = {name:string; brand:string; role:Localized; about:Localized};

export function escapeHtml(s:string) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

export function metadata(site:string, path:string, lang:Language, project?:Entry, accounts:Account[] = [], profile?:Identity) {
  const index = paths.indexOf(path);
  const valid = index >= 0 || (project && eligible(project) && path==='/projects/'+project.id);
  const name = profile?.name.trim() || (lang==='ar'?'بشار الزريقي':'Bashar Alzuraiqi');
  const brand = profile ? [profile.brand,name].filter(Boolean).join(' ') : 'ENG. Bashar Alzuraiqi';
  const [label,fallback] = project
    ? [project.title[lang], project.summary[lang]?.trim() || project.description[lang]]
    : copy[lang][index] ?? ['404',''];
  const description = !profile || project ? fallback
    : index===0 ? name+' — '+profile.role[lang]
    : index===1 ? profile.about[lang]
    : fallback.replace(/Bashar Alzuraiqi|بشار الزريقي/g,()=>name);
  const title = index===0 ? name+' | '+(profile?.role[lang] || label) : label+' | '+name;
  const tags = ['<title data-seo>'+escapeHtml(title)+'</title>'];
  function meta(key:string, value:string) {
    tags.push('<meta data-seo '+(key.startsWith('og:')?'property':'name')+'="'+key+'" content="'+escapeHtml(value)+'">');
  }
  meta('robots',site && valid?'index, follow':'noindex, nofollow');
  if (!valid && !project) return tags.join('\n');
  meta('description',description);
  meta('og:type',index===1?'profile':'website');
  meta('og:site_name',brand);
  meta('og:locale', {en:'en_US',ar:'ar_YE',tr:'tr_TR'}[lang]);
  meta('twitter:card','summary_large_image');
  for (const prefix of ['og:', 'twitter:']) {
    meta(prefix+'title', title);
    meta(prefix+'description', description);
    if (site) {
      meta(prefix+'image',site+'/share.png');
      meta(prefix+'image:alt',brand);
    }
  }
  if (!site || !valid) return tags.join('\n');
  const url = site+localized(path,lang);
  meta('og:url',url);
  meta('og:image:width','1200');
  meta('og:image:height','630');
  tags.push('<link data-seo rel="canonical" href="'+url+'">');
  for (const l of [...locales,'x-default']) {
    const alternate = locales.find(code=>code===l) ?? 'en';
    tags.push('<link data-seo rel="alternate" hreflang="'+l+'" href="'+site+localized(path,alternate)+'">');
  }
  const sameAs = [...new Set(accounts.filter(a=>a.kind==='social'
    && /^https:\/\/(github\.com\/Bashar-ALZURAIQI|www\.linkedin\.com\/in\/bashar-alzuraiqi)\/?$/i.test(a.value)).map(a=>a.value))];
  const person = {'@id':site+'/#person'};
  const website = {'@id':site+'/#site'};
  const crumbs = [0,...(project?[2]:[]),...(index===0?[]:[index])];
  const graph = [
    {...person,'@type':'Person',name,url:site+'/en',sameAs,description:profile?.role[lang],
      ...(profile && profile.name.trim().toLowerCase()!=='bashar alzuraiqi' ? {} : {alternateName:['Bashar Al-Zuraiqi','Bashar Mohammed Alzuraiqi','بشار الزريقي','بشار محمد الزريقي']})},
    {...website,'@type':'WebSite',name:brand,url:site+'/en',author:person,inLanguage:locales},
    {'@type':index===1?'ProfilePage':'WebPage','@id':url+'#page',url,name:title,description,inLanguage:lang,isPartOf:website,
      mainEntity:project?{'@type':'CreativeWork',name:label,description,url,author:person,inLanguage:lang}:index===1?person:undefined,
      breadcrumb:index===0?undefined:{'@id':url+'#breadcrumb'}},
  ];
  const breadcrumbs = {'@type':'BreadcrumbList','@id':url+'#breadcrumb',itemListElement:crumbs.map((i,n)=>({
    '@type':'ListItem',position:n+1,name:i===0?name:i===-1?label:copy[lang][i][0],item:i===-1?url:site+localized(paths[i],lang),
  }))};
  const json = JSON.stringify({'@context':'https://schema.org','@graph':index===0?graph:[...graph,breadcrumbs]}).replace(/</g,'\\u003c');
  tags.push('<script data-seo type="application/ld+json">'+json+'</script>');
  return tags.join('\n');
}
