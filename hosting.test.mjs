// Run after npm run build on Node 24. All public data requests are mocked here.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {onRequest} from './functions/[[path]].ts';
import vercel from './api/portfolio.mjs';
import {serve,endpoint} from './src/seo/core.ts';

const html=await readFile('dist/index.html','utf8');
const site='https://eng.bashar-alzuraiqi.com';
const env={VITE_SITE_URL:site,SEO_INDEXING:'approved',VITE_SUPABASE_URL:endpoint,
  VITE_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_fixture'};
const label={en:'Fixture',tr:'Test',ar:'اختبار'};
const example={title:label,summary:label,description:label,id:'visible',isDemo:false};

test('Production shell and all three adapters agree without live network access',async t=>{
  const saved={...process.env};
  Object.assign(process.env,env);
  t.after(()=>{for(const key in env)if(saved[key]===undefined)delete process.env[key];else process.env[key]=saved[key];});
  let published=true;
  t.mock.method(globalThis,'fetch',async (url,options)=>{
    const u=new URL(url);
    assert.equal(u.origin,endpoint);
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
    const page=await compare('/projects/visible?lang='+lang,200);
    assert.ok(page.includes('href="'+site+'/projects/visible?lang='+lang+'"'));
    assert.equal(page.match(/hreflang=/g).length,4);
    assert.match(page,/index, follow/);
    assert.match(page,/application\/ld\+json/);
  }
  for(const path of ['/admin','/admin/forgot-password','/admin/reset-password','/projects/draft'])
    assert.match(await compare(path,200),/noindex/);
  published=false;
  assert.match(await compare('/projects/visible',404),/noindex/);
  assert.doesNotMatch(await compare('/sitemap.xml',200),/projects\/visible/);
  await compare('/unknown',404);
});

test('No indexing without both explicit approval and the exact primary HTTPS origin',async()=>{
  for(const [host,flag] of [[site,'off'],[site,undefined],['https://backup.vercel.app','approved'],
    ['https://preview.pages.dev','approved'],['https://backup.onrender.com','approved'],[site.replace('https','http'),'approved']]){
    const run=path=>serve(new Request(host+path),{...env,SEO_INDEXING:flag},async()=>html);
    const response=await run('/');
    assert.match(response.headers.get('X-Robots-Tag'),/noindex/);
    const body=await response.text();
    assert.match(body,/noindex/);
    assert.doesNotMatch(body,/data-index-origin|canonical|hreflang/);
    assert.equal((await run('/sitemap.xml')).status,503);
    assert.doesNotMatch(await (await run('/robots.txt')).text(),/Sitemap/);
  }
});
