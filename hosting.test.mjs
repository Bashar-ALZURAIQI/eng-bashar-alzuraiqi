// Run after npm run build on Node 24. All public data requests are mocked here.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {onRequest} from './functions/[[path]].ts';
import vercel from './api/portfolio.mjs';
import {serve,endpoint} from './src/seo/core.ts';
import {staticFiles} from './static-head.mjs';
import {locales, paths} from './src/seo/metadata.ts';
import {existsSync} from 'node:fs';

const isStatic=existsSync('dist/spa.html');
const html=await readFile('dist/index.html','utf8');
const site='https://portfolio.home.arpa';
const env={VITE_SITE_URL:site,SEO_INDEXING:'approved',VITE_SUPABASE_URL:endpoint,
  VITE_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_fixture'};
const label={en:'Fixture',tr:'Test',ar:'اختبار'};
const example={title:label,summary:label,description:label,id:'visible',isDemo:false};

test('Static preview separates the neutral auth shell from eligible public heads',async()=>{
  const html=await readFile(isStatic?'dist/spa.html':'dist/index.html','utf8');
  assert.match(html,/noindex/);
  assert.doesNotMatch(html,/data-index-origin|rel="canonical"|og:title/);
  const entries=[example,{...example,id:'demo',isDemo:true},{...example,id:'../admin'}];
  const files=staticFiles(html,entries);
  const official=staticFiles(html,entries,undefined,[],site);
  const removed=staticFiles(html,[],undefined,[],site);
  assert.equal(files.size,22);
  assert.equal(files.has('sitemap.xml'),false);
  assert.match(official.get('robots.txt'),/Sitemap:/);
  assert.doesNotMatch(removed.get('sitemap.xml'),/visible/);
  for(const lang of locales){
    for (const route of [...paths,'/projects/visible']) {
      const path='/'+lang+(route==='/'?'':route);
      const file=path.slice(1)+'/index.html';
      const page=files.get(file);
      assert.ok(page.includes(`lang="${lang}" dir="${lang==='ar'?'rtl':'ltr'}"`));
      assert.match(page,/noindex, nofollow/);
      assert.match(page,/name="description"/);
      assert.match(page,/property="og:title"/);
      assert.doesNotMatch(page,/data-index-origin|rel="canonical"|hreflang=/);
      assert.equal(page.match(/<title /g).length,1);
      const indexed=official.get(file);
      assert.ok(indexed.includes('rel="canonical" href="'+site+path+'"'));
      assert.equal(indexed.match(/hreflang=/g).length,4);
      assert.match(indexed,/"@type":"Person"/);
      assert.ok(official.get('sitemap.xml').includes('<loc>'+site+path+'</loc>'));
      if(route==='/projects/visible')assert.ok(!removed.has(file));
      else if(isStatic){
        const built=await readFile('dist/'+file,'utf8');
        if(process.env.SEO_INDEXING==='on'){
          const url='https://eng.bashar-alzuraiqi.com'+path;
          assert.match(built,/name="robots" content="index, follow"/);
          assert.doesNotMatch(built,/noindex/);
          assert.ok(built.includes('rel="canonical" href="'+url+'"'));
          assert.ok((await readFile('dist/sitemap.xml','utf8')).includes('<loc>'+url+'</loc>'));
        } else assert.match(built,/noindex, nofollow/);
      }
    }
  }
  for(const key of ['index.html','404.html','spa.html'])assert.match(official.get(key),/noindex/);
  assert.match(official.get('index.html'),/property="og:locale" content="en_US"/);
  for (const [file,page] of official) {
    if (!file.endsWith('index.html')) continue;
    const props = [...page.matchAll(/<meta property="(og:[^"]+)" content="([^"]+)"/g)];
    const image = props.findIndex(m=>m[1]==='og:image');
    assert.ok(image>=0 && props[image].index<page.indexOf('rel="icon"'));
    assert.deepEqual(props.slice(image,image+6).map(m=>m[1]),[
      'og:image','og:image:secure_url','og:image:type','og:image:width','og:image:height','og:image:alt',
    ]);
    assert.equal(props[image][2],props[image+1][2]);
    assert.equal(new Set(props.map(m=>m[1])).size,props.length);
  }
  assert.match(official.get('index.html'),/rel="canonical" href="https:\/\/[^"]+\/en"/);
  for(const key of ['404.html','spa.html'])assert.doesNotMatch(official.get(key),/og:title|canonical|data-index-origin/);
  assert.throws(()=>staticFiles(html,[example,example]));
});

test('Render provider host cannot be approved as the primary domain',async t=>{
  t.mock.method(globalThis,'fetch',async()=>Response.json([{name:'Fixture',brand:'Test',role:label,about:label}]));
  const host='https://preview.onrender.com';
  const response=await serve(new Request(host+'/en'),{...env,VITE_SITE_URL:host},async()=>html);
  assert.match(response.headers.get('X-Robots-Tag'),/noindex/);
  assert.doesNotMatch(await response.text(),/data-index-origin/);
});

test('Production shell and all three adapters agree without live network access',async t=>{
  const saved={...process.env};
  Object.assign(process.env,env);
  t.after(()=>{for(const key in env)if(saved[key]===undefined)delete process.env[key];else process.env[key]=saved[key];});
  let published=true;
  t.mock.method(globalThis,'fetch',async (url,options)=>{
    const u=new URL(url);
    assert.equal(u.origin,endpoint);
    if(u.pathname.endsWith('/profile'))return Response.json([{name:'Fixture',brand:'Test',role:label,about:label}]);
    assert.deepEqual(Object.keys(options.headers),['apikey','Content-Type']);
    if(u.pathname.endsWith('/contact_presentation'))return Response.json([]);
    assert.equal(u.searchParams.get('visible'),'eq.true');
    return Response.json(published?[example,{...example,id:'draft',isDemo:true}]:[]);
  });
  const fetchShell=async()=>new Response(html);
  async function compare(path,code){
    const request=new Request(site+path);
    const results=await Promise.all([
      serve(request,env,async()=>html),
      onRequest({request,env:{...env,ASSETS:{fetch:fetchShell}}}),
      vercel.fetch(request),
    ]);
    const bodies=await Promise.all(results.map(r=>r.text()));
    for (const [i,r] of results.entries()){
      assert.equal(r.status,code);
      assert.equal(r.headers.get('X-Robots-Tag'),results[0].headers.get('X-Robots-Tag'));
      assert.equal(bodies[i],bodies[0]);
    }
    return bodies[0];
  }
  const map=await compare('/sitemap.xml',200);
  assert.equal(map.match(/<loc>/g).length,18);
  assert.doesNotMatch(map,/draft|hidden|admin|localhost/);
  assert.match(await compare('/robots.txt',200),/Sitemap:/);
  for (const lang of ['en','ar','tr']){
    const page=await compare('/'+lang+'/projects/visible',200);
    assert.equal(page.match(/name="description"/g).length,1);
    assert.ok(page.includes('href="'+site+'/'+lang+'/projects/visible"'));
    assert.equal(page.match(/hreflang=/g).length,4);
    assert.match(page,/index, follow/);
    assert.match(page,/application\/ld\+json/);
  }
  for(const path of ['/','/about?lang=ar','/projects/visible','/admin','/admin/forgot-password','/admin/reset-password','/projects/draft'])
    assert.match(await compare(path,200),/noindex/);
  published=false;
  assert.match(await compare('/projects/visible',404),/noindex/);
  assert.match(await compare('/ar/projects/visible',404),/noindex/);
  assert.doesNotMatch(await compare('/sitemap.xml',200),/projects\/visible/);
  await compare('/unknown',404);
});

test('No indexing without both explicit approval and the exact primary HTTPS origin',async t=>{
  t.mock.method(globalThis,'fetch',async()=>Response.json([{name:'Fixture',brand:'Test',role:label,about:label}]));
  for(const [host,flag] of [[site,'off'],[site,undefined],['https://backup.vercel.app','approved'],
    ['https://preview.pages.dev','approved'],['https://backup.onrender.com','approved'],[site.replace('https','http'),'approved']]){
    const run=path=>serve(new Request(host+path),{...env,SEO_INDEXING:flag},async()=>html);
    const response=await run('/en');
    assert.match(response.headers.get('X-Robots-Tag'),/noindex/);
    const body=await response.text();
    assert.match(body,/noindex/);
    assert.doesNotMatch(body,/data-index-origin|canonical|hreflang/);
    assert.equal((await run('/sitemap.xml')).status,503);
    assert.doesNotMatch(await (await run('/robots.txt')).text(),/Sitemap/);
  }
});
