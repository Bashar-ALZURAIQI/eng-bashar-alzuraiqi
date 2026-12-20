import type { IncomingMessage, ServerResponse } from 'node:http';
import { createClient } from '@supabase/supabase-js';
import { eligible, language, locales, metadata, origin, paths, slugPattern, type Entry } from './src/seo/metadata.ts';

type Env = Record<string,string|undefined>;
const endpoint = 'https://gtoehzylwcnarxfrozfp.supabase.co';

export function sitemap(site:string, projects:Entry[]) {
  if (!site) throw Error('Missing site URL');
  const urls = [...paths,...projects.filter(eligible).map(p=>'/projects/'+p.id)];
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + urls.flatMap(path=>locales.map(l=>'<url><loc>'+site+path+'?lang='+l+'</loc></url>')).join('\n')
    + '\n</urlset>';
}

// Mount before the SPA fallback. Do not forward visitor credentials to the database.
export function seoHandler(html:string, env:Env, isolated=false) {
  const site = isolated && env.VITE_SUPABASE_URL==='http://127.0.0.1:26321'
    ? 'https://portfolio.example' : origin(env.VITE_SITE_URL);
  const api = env.VITE_SUPABASE_URL?.replace(/\/$/,'');
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY;
  const allowed = api===endpoint || (isolated && api==='http://127.0.0.1:26321');
  const db = allowed && key && /^sb_publishable_[\w-]+$/.test(key)
    ? createClient(api,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}}) : null;
  if (site && !db) throw Error('Public content source required for indexing');

  async function read(slug?:string) {
    const rows:Entry[]=[];
    if (!db) throw Error('No public client');
    for (;;) {
      let query=db.from('projects').select('id:slug,title,summary,description,isDemo').eq('visible',true)
        .order('slug').range(rows.length,rows.length+499);
      if (slug) query=query.eq('slug',slug);
      const {data,error}=await query.abortSignal(AbortSignal.timeout(8000));
      if(error) throw error;
      rows.push(...data);
      if(data.length<500) return rows;
    }
  }

  return async (req:IncomingMessage,res:ServerResponse,next:()=>void)=>{
    const {pathname,search}=new URL(req.url??'/','http://router.invalid');
    const path=pathname.replace(/\/+$/,'')||'/';
    if (!['GET','HEAD'].includes(req.method??'')) return next();
    const xml=path==='/sitemap.xml';
    const robots=path==='/robots.txt';
    if (!xml && !robots && (path.startsWith('/assets/') || ['/brand.svg','/share.png'].includes(path))) return next();
    const lang=language(search)??'en';
    function send(code:number, type:string, body:string) {
      res.statusCode=code;
      res.setHeader('Content-Type',type+'; charset=utf-8');
      res.setHeader('Cache-Control','no-store');
      res.end(req.method==='HEAD'?undefined:body);
    }
    const block=()=>res.setHeader('X-Robots-Tag','noindex, nofollow');
    if (robots) return send(200,'text/plain','User-agent: *\nAllow: /\n'+(site?'Sitemap: '+site+'/sitemap.xml\n':''));
    if (/^\/admin(\/|$)/i.test(path)) {
      block();
      return send(200,'text/html',html);
    }
    if (xml && !site) {
      block();
      return send(503,'text/plain','Site origin pending');
    }
    try {
      if (xml) return send(200,'application/xml',sitemap(site,await read()));
      const slug=path.startsWith('/projects/')?path.slice(10):'';
      const detail=slugPattern.test(slug);
      const project=detail && db ? (await read(slug))[0] : undefined;
      const found=paths.includes(path) || !!project || (!db && detail && !site);
      if (!site || !found || (project && !eligible(project))) block();
      const contacts=site && found && db
        ? await db.rpc('contact_presentation').abortSignal(AbortSignal.timeout(5000)) : undefined;
      const head=metadata(site,path,lang,project,contacts?.data??[]);
      const page=html.replace(/<html[^>]*>/,'<html lang="'+lang+'" dir="'+(lang==='ar'?'rtl':'ltr')+'">')
        .replace(/<title data-seo[^>]*>.*?<\/title>\s*<meta data-seo[^>]*>/s,()=>head);
      send(found?200:404,'text/html',page);
    } catch {
      block();
      res.setHeader('Retry-After','60');
      send(503,xml?'text/plain':'text/html',xml?'Temporarily unavailable':html);
    }
  };
}
