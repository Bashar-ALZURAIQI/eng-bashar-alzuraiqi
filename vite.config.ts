import { readFileSync } from 'node:fs';
import { seoHandler } from './seo-server';
import { origin } from './src/seo/metadata';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), {
    name: 'portfolio-seo',
    configResolved(config) {
      origin(config.env.VITE_SITE_URL);
    },
    configureServer(server) {
      const handle = seoHandler('',server.config.env);
      server.middlewares.use((req,res,next)=>{
        if (/^\/(robots\.txt|sitemap\.xml)(\?|$)/.test(req.url ?? '')) return handle(req,res,next);
        next();
      });
    },
    configurePreviewServer(server) {
      const html=readFileSync(server.config.build.outDir+'/index.html','utf8');
      server.middlewares.use(seoHandler(html,server.config.env));
    },
  }],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
