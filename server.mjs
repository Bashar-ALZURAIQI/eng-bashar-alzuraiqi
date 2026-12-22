import {gzip} from 'node:zlib';
import {promisify} from 'node:util';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';
import {serve,staticPath} from './src/seo/core.ts';

const types={'.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png',
  '.webp':'image/webp','.jpg':'image/jpeg','.ico':'image/x-icon','.woff2':'font/woff2'};
const root=new URL('./dist/',import.meta.url);
const compress=promisify(gzip);
const html=await readFile(new URL('index.html',root),'utf8');
const port=Number(process.env.PORT||3000);
createServer(async(req,res)=>{
  try {
    const host=req.headers.host;
    const protocol=process.env.RENDER==='true' && req.headers['x-forwarded-proto']==='https'?'https':'http';
    const url=new URL(protocol+'://'+host);
    if(!req.url.startsWith('/')||url.host!==host)throw Error();
    const target=new URL(req.url,url);
    if(target.origin!==url.origin)throw Error();
    if(staticPath(target.pathname)){
      const raw=await readFile(new URL(target.pathname.slice(1),root));
      const encoded=/\bgzip\b/.test(req.headers['accept-encoding']||'') && /\.(js|css|svg)$/.test(target.pathname);
      const bytes=encoded?await compress(raw):raw;
      res.setHeader('Vary','Accept-Encoding');
      if(encoded)res.setHeader('Content-Encoding','gzip');
      res.writeHead(200,{'Content-Type':types[extname(target.pathname)]||'application/octet-stream',
        'Content-Length':bytes.length,'X-Content-Type-Options':'nosniff',
        'Cache-Control':target.pathname.startsWith('/assets/')?'public,max-age=31536000,immutable':'public,max-age=3600'});
      res.end(req.method==='HEAD'?undefined:bytes);
      return;
    }
    const result=await serve(new Request(target,{method:req.method}),process.env,async()=>html);
    res.writeHead(result.status,Object.fromEntries(result.headers));
    res.end(await result.text());
  }catch(error){
    res.writeHead(error.code==='ENOENT'?404:400,{'X-Robots-Tag':'noindex'});
    res.end();
  }
}).listen(port,process.env.HOST||'0.0.0.0',()=>console.log('Portfolio listening on port',port));
