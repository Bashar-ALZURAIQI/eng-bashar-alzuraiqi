import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {dirname} from 'node:path';
import {build, loadEnv} from 'vite';
import {publicSource} from './src/seo/core.ts';
import {origin} from './src/seo/metadata.ts';
import {staticFiles} from './static-head.mjs';

const env = loadEnv('production', process.cwd(), ['VITE_', 'SEO_INDEXING']);
const source = publicSource(env);
if (!source.ready) throw Error('Static build requires the approved public portfolio connection');
// A published directory cannot enforce per-host indexing. Require a separate
// explicit build flag, never inferred from the host or from a preview URL.
const official = process.argv.includes('--official-domain');
const site = official ? origin(env.VITE_SITE_URL) : '';
const enabled = env.SEO_INDEXING === 'approved' ||
  (env.SEO_INDEXING === 'on' && site === 'https://eng.bashar-alzuraiqi.com');
if (official ? (!site || !enabled) : (env.SEO_INDEXING && env.SEO_INDEXING !== 'off')) {
  throw Error('Check static build mode and SEO_INDEXING');
}
let shares = {};
await build({build:{emptyOutDir:true},plugins:[{
  name:'static-share-images',
  configResolved(config) {
    shares = config.plugins.find(plugin=>plugin.name==='portfolio-images')?.api.shares ?? {};
  },
}]});
const [shell, projects, profile, accounts] = await Promise.all([
  readFile('dist/index.html', 'utf8'), source.projects(), source.identity(), site ? source.accounts() : [],
]);
for (const [file, value] of staticFiles(shell, projects, profile, accounts, site, shares)) {
  await mkdir(dirname('dist/'+file), {recursive:true});
  await writeFile('dist/'+file, value);
}
