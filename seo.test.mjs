// Run with Node 24: node --test seo.test.mjs. No database or network required.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {metadata, origin, paths, locales} from './src/seo/metadata.ts';
import {sitemap} from './src/seo/core.ts';

const site='https://portfolio.example';
const title={en:'A & B',ar:'مشروع',tr:'Proje'};
const summary={en:'</script><script>',ar:'الوصف',tr:'Açıklama'};
const project={id:'project',title,summary,description:summary,isDemo:false};

test('Unconfigured builds cannot advertise a local or preview domain',()=>{
  for(const value of ['http://localhost:5173','https://127.0.0.1','https://preview.vercel.app',site])
    assert.throws(()=>origin(value));
  assert.throws(()=>sitemap('',[]));
  const head=metadata('','/','en');
  assert.match(head,/noindex/);
  assert.doesNotMatch(head,/canonical|hreflang|og:url|application\/ld/);
});

test('Only eligible records enter the sitemap',()=>{
  const map=sitemap(site,[project,{...project,id:'hidden-demo',isDemo:true},{...project,id:'../admin'}]);
  assert.equal(map.match(/<loc>/g).length,(paths.length+1)*3);
  assert.doesNotMatch(map,/admin|lastmod|hidden-demo/);
  for(const lang of locales)assert.ok(map.includes('/projects/project?lang='+lang));
  assert.match(metadata(site,'/projects/missing','ar'),/noindex/);
});

test('The three translations are distinct, reciprocal and escaped',()=>{
  for(const lang of locales){
    const head=metadata(site,'/projects/project',lang,project);
    assert.equal(head.match(/rel="canonical"/g).length,1);
    assert.equal(head.match(/hreflang=/g).length,4);
    assert.equal(head.match(/<\/script>/g).length,1);
    const graph=JSON.parse(head.match(/application\/ld\+json">(.+)<\/script>/)[1])['@graph'];
    assert.equal(graph[2].mainEntity.description,summary[lang]);
    assert.equal(graph[2].url,site+'/projects/project?lang='+lang);
    assert.equal(graph[3].itemListElement.length,3);
  }
});
