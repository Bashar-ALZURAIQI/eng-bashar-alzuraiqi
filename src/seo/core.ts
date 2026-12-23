import {eligible, language, localized, locales, metadata, origin, paths, publicRoute, slugPattern, type Entry, type Identity} from './metadata.ts';

export type Settings = {
  VITE_SITE_URL?:string;
  VITE_SUPABASE_URL?:string;
  VITE_SUPABASE_PUBLISHABLE_KEY?:string;
  SEO_INDEXING?:string;
};

export const endpoint='https://gtoehzylwcnarxfrozfp.supabase.co';
export function sitemap(site:string, projects:Entry[]) {
  if (!site) throw Error('Missing site URL');
  const urls = [...paths,...projects.filter(eligible).map(p=>'/projects/'+p.id)];
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + urls.flatMap(path=>locales.map(l=>'<url><loc>'+site+localized(path,l)+'</loc></url>')).join('\n')
    + '\n</urlset>';
}

export function staticPath(path:string) {
  return /^\/assets\/[a-z0-9_-][a-z0-9_.-]*$/i.test(path) ||
    ['/share.png','/brand.svg','/favicon.svg','/favicon-96.png','/favicon.ico','/apple-touch-icon.png'].includes(path);
}

export function publicSource(env:Settings, transport:typeof fetch=fetch) {
  const key=env.VITE_SUPABASE_PUBLISHABLE_KEY;
  const ready=env.VITE_SUPABASE_URL?.replace(/\/$/,'')===endpoint && !!key && /^sb_publishable_[\w-]+$/.test(key);
  async function read(resource:string,method='GET') {
    if(!ready) throw Error('Missing public configuration');
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),8000);
    try {
      const result=await transport(endpoint+'/rest/v1/'+resource,{
        method,signal:controller.signal,redirect:'manual',headers:{apikey:key,'Content-Type':'application/json'},
        body:method==='POST'?'{}':undefined,
      });
      if (!result.ok) throw Error('Content unavailable');
      const rows=await result.json();
      if(!Array.isArray(rows))throw Error('Unexpected public result');
      return rows;
    } finally {clearTimeout(timer);}
  }
  return {
    ready,
    async identity():Promise<Identity|undefined> {
      if(!ready)return undefined;
      const [row]=await read('profile?select=name,brand,role,about&visible=eq.true&order=position&limit=1');
      if(!row?.name?.trim() || !locales.every(l=>row.role?.[l]?.trim() && row.about?.[l]?.trim()))
        throw Error('Published profile unavailable');
      return row;
    },
    async accounts():Promise<{kind:string;value:string}[]> {
      return read('rpc/contact_presentation','POST');
    },
    async projects(slug?:string):Promise<Entry[]> {
      const rows:Entry[]=[];
      for (;;) {
        const query=new URLSearchParams({select:'id:slug,title,summary,description,isDemo,image',visible:'eq.true',
          order:'slug',offset:String(rows.length),limit:'500'});
        if (slug) query.set('slug','eq.'+slug);
        const data:Entry[]=await read('projects?'+query);
        rows.push(...data);
        if(data.length<500) return rows;
      }
    },
  };
}

export function serve(request:Request,env:Settings,template:()=>Promise<string>) {
  const url=new URL(request.url);
  const db=publicSource(env);
  const primary=origin(env.VITE_SITE_URL);
  const site=db.ready && env.SEO_INDEXING==='approved' && url.origin===primary ? primary : '';
  return render(request,site,db,template);
}

// Also used by isolated tests with a reserved origin and a local public data source.
export async function render(request:Request,site:string,db:ReturnType<typeof publicSource>,template:()=>Promise<string>) {
  const url=new URL(request.url);
  const {path,prefix}=publicRoute(url.pathname);
  const lang=prefix??language(url.search)??'en';
  const xml=url.pathname==='/sitemap.xml';
  function send(status:number,body:string,type='text/html',blocked=true) {
    const headers=new Headers({'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store'});
    if (blocked) headers.set('X-Robots-Tag','noindex, nofollow');
    if (status===503) headers.set('Retry-After','60');
    return new Response(request.method==='HEAD'?null:body,{status,headers});
  }
  if(!['GET','HEAD'].includes(request.method))return send(405,'','text/plain');
  if(url.pathname==='/robots.txt')return send(200,'User-agent: *\nAllow: /\n'+(site?'Sitemap: '+site+'/sitemap.xml\n':''),'text/plain',false);
  if(xml&&!site)return send(503,'Site origin pending','text/plain');
  try {
    if(xml)return send(200,sitemap(site,await db.projects()),'application/xml',false);
    // Dynamic adapters may receive the static root instead of the neutral SPA shell.
    const shell = async () => (await template()).replace(/ data-index-origin="[^"]+"/,'')
      .replace(/<!--intro-->.*?<!--\/intro-->/s,'')
      .replace(/<!--root-preview-->.*?<!--\/root-preview-->/s,
        '<title data-seo>ENG. Bashar Alzuraiqi</title><meta data-seo name="robots" content="noindex, nofollow">');
    if(/^\/admin(\/|$)/i.test(url.pathname))return send(200,await shell());
    const slug=path.startsWith('/projects/')?path.slice(10):'';
    const detail=slugPattern.test(slug);
    const known=paths.includes(path);
    const [html,projects,contacts,profile]=await Promise.all([
      shell(),detail?db.projects(slug):[],
      site && prefix && (detail||known)?db.accounts().catch(()=>[]):[],
      prefix && (detail||known)?db.identity():undefined,
    ]);
    const project=projects.find(p=>p.id===slug);
    const found=known||!!project;
    const primary=prefix && found && !project?.isDemo ? site : '';
    const root=url.pathname==='/';
    const head=metadata(root?site:primary,path,root?'en':lang,project,contacts,profile,{root});
    const marker=site?' data-index-origin="'+site+'"':'';
    const page=html.replace(/<html[^>]*>/,'<html lang="'+lang+'" dir="'+(lang==='ar'?'rtl':'ltr')+'"'+marker+'>')
      .replace(/<title data-seo[^>]*>.*?<\/title>(?:\s*<meta data-seo[^>]*>)+/s,()=>head);
    return send(found?200:404,page,'text/html',!primary||!!(project&&!eligible(project)));
  } catch {
    return send(503,'Temporarily unavailable','text/plain');
  }
}
