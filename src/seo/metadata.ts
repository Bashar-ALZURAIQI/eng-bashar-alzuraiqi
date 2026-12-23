import type { Language, Localized } from '../content/i18n';
import { publicProjectTitle } from '../content/publicProjectTitle.ts';

export const locales = ['en','ar','tr'] as const;
export const paths = ['/', '/about', '/projects', '/achievements', '/contact'];
export const copy = {
  en: [
    ['Computer Engineering & AI', 'Bashar Alzuraiqi is a computer engineering student and software developer who builds AI solutions, intelligent systems and computer vision applications.'],
    ['About', 'Bashar Alzuraiqi’s education, technical skills, professional experience and volunteer work.'],
    ['Projects', 'Bashar Alzuraiqi’s engineering projects, the problems they address, technologies used and project documentation.'],
    ['Achievements', 'Bashar Alzuraiqi’s certificates, academic achievements and photo gallery.'],
    ['Contact', 'Contact details for Bashar Alzuraiqi for engineering projects, academic work and professional collaboration.'],
  ],
  ar: [
    ['هندسة الحاسوب والذكاء الاصطناعي', 'بشار الزريقي، طالب هندسة حاسوب ومطوّر برمجيات وذكاء اصطناعي، يعمل على تطوير الحلول البرمجية والأنظمة الذكية وتطبيقات الرؤية الحاسوبية.'],
    ['نبذة عني', 'دراسة بشار الزريقي ومهاراته التقنية وخبراته المهنية وأنشطته التطوعية.'],
    ['المشاريع', 'مشاريع بشار الزريقي الهندسية والمشكلات التي تعالجها والتقنيات المستخدمة ووثائق المشاريع.'],
    ['الإنجازات', 'شهادات بشار الزريقي وإنجازاته الأكاديمية ومعرض الصور.'],
    ['التواصل', 'وسائل التواصل مع بشار الزريقي بشأن المشاريع الهندسية والأنشطة الأكاديمية وفرص التعاون المهني.'],
  ],
  tr: [
    ['Bilgisayar Mühendisliği ve Yapay Zekâ', 'Bilgisayar mühendisliği öğrencisi Bashar Alzuraiqi, yapay zekâ ve yazılım alanında akıllı sistemler ve bilgisayarlı görü uygulamaları geliştiriyor.'],
    ['Hakkımda', 'Bashar Alzuraiqi’nin eğitimi, teknik becerileri, mesleki deneyimi ve gönüllü çalışmaları.'],
    ['Projeler', 'Bashar Alzuraiqi’nin mühendislik projeleri, ele aldığı sorunlar, kullandığı teknolojiler ve proje belgeleri.'],
    ['Başarılar', 'Bashar Alzuraiqi’nin sertifikaları, akademik başarıları ve fotoğraf galerisi.'],
    ['İletişim', 'Mühendislik projeleri, akademik çalışmalar ve mesleki iş birliği için Bashar Alzuraiqi’nin iletişim bilgileri.'],
  ],
};

export type Entry = {id:string; title:Localized; summary:Localized; description:Localized; isDemo:boolean; image?:string};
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

type Preview = {root?:boolean; shares?:Record<string,string>};
export function metadata(site:string, path:string, lang:Language, project?:Entry, accounts:Account[] = [], profile?:Identity, {root,shares}:Preview = {}) {
  const index = paths.indexOf(path);
  const valid = index >= 0 || (project && eligible(project) && path==='/projects/'+project.id);
  const personal = !profile || profile.name.trim().toLowerCase()==='bashar alzuraiqi';
  const name = personal ? (lang==='ar'?'بشار الزريقي':'Bashar Alzuraiqi') : profile.name.trim();
  const brand = personal ? 'ENG. Bashar Alzuraiqi' : [profile.brand,name].filter(Boolean).join(' ');
  const [label,fallback] = project
    ? [publicProjectTitle(project)[lang], project.summary[lang]?.trim() || project.description[lang]]
    : copy[lang][index] ?? ['404',''];
  const description = project ? fallback
    : fallback.replace(/Bashar Alzuraiqi|بشار الزريقي/g,()=>name);
  const title = index===0 ? name+' | '+label : label+' | '+name;
  const tags = ['<title data-seo>'+escapeHtml(title)+'</title>'];
  function meta(key:string, value:string) {
    tags.push('<meta '+(key.startsWith('og:')?'property':'name')+'="'+key+'" content="'+escapeHtml(value)+'" data-seo>');
  }
  meta('robots',site && valid && !root?'index, follow':'noindex, nofollow');
  if (!valid && !project) return tags.join('\n');
  const cover = valid && project?.image ? shares?.[project.image] : undefined;
  const hasCover = !!cover && /^\/assets\/share-[0-9a-f]{20}\.jpg$/.test(cover);
  const image = site+(hasCover ? cover : '/share.png');
  const alt = hasCover ? label : brand+' — Computer Engineering | AI & Software';
  const url = site+localized(path,lang);
  meta('og:title',title);
  meta('og:description',description);
  if (site && valid) meta('og:url',root ? site+'/' : url);
  // Keep all structured image properties together before the next Open Graph property.
  if (site) {
    meta('og:image',image);
    if (valid) {
      meta('og:image:secure_url',image);
      meta('og:image:type',hasCover ? 'image/jpeg' : 'image/png');
      meta('og:image:width','1200');
      meta('og:image:height','630');
    }
    meta('og:image:alt',alt);
  }
  meta('og:type',index===1?'profile':'website');
  meta('og:site_name',brand);
  meta('og:locale', {en:'en_US',ar:'ar_YE',tr:'tr_TR'}[lang]);
  meta('description',description);
  meta('twitter:card','summary_large_image');
  meta('twitter:title',title);
  meta('twitter:description',description);
  if (site) {
    meta('twitter:image',image);
    meta('twitter:image:alt',alt);
  }
  if (!site || !valid) return tags.join('\n');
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
      ...(!personal || root ? {} : {alternateName:['Bashar Al-Zuraiqi',lang==='ar'?'Bashar Alzuraiqi':'بشار الزريقي']})},
    {...website,'@type':'WebSite',name:brand,url:site+'/',author:person,inLanguage:locales},
    {'@type':index===1?'ProfilePage':'WebPage','@id':url+'#page',url,name:title,description,inLanguage:lang,isPartOf:website,
      mainEntity:project?{'@type':'CreativeWork',name:label,description,url,image,author:person,inLanguage:lang}:index===1?person:undefined,
      breadcrumb:index===0?undefined:{'@id':url+'#breadcrumb'}},
  ];
  const breadcrumbs = {'@type':'BreadcrumbList','@id':url+'#breadcrumb',itemListElement:crumbs.map((i,n)=>({
    '@type':'ListItem',position:n+1,name:i===0?name:i===-1?label:copy[lang][i][0],item:i===-1?url:site+localized(paths[i],lang),
  }))};
  const json = JSON.stringify({'@context':'https://schema.org','@graph':index===0?graph:[...graph,breadcrumbs]}).replace(/</g,'\\u003c');
  tags.push('<script data-seo type="application/ld+json">'+json+'</script>');
  return tags.join('\n');
}
