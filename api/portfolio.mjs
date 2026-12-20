import {readFile} from 'node:fs/promises';
import {serve} from '../src/seo/core.ts';

const html=readFile(new URL('../dist/index.html',import.meta.url),'utf8');
export default {
  fetch(request) {
    const url=new URL(request.url);
    if(url.pathname==='/api/portfolio'){
      const path=url.searchParams.get('__route');
      if(path===null)return new Response(null,{status:404,headers:{'X-Robots-Tag':'noindex'}});
      url.pathname='/'+path;
    }
    url.searchParams.delete('__route');
    return serve(new Request(url,{method:request.method}),process.env,()=>html);
  },
};
