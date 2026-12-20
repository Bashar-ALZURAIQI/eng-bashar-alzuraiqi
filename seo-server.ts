import type { IncomingMessage, ServerResponse } from 'node:http';
import { serve, staticPath, type Settings } from './src/seo/core.ts';

export function seoHandler(html:string,env:Settings) {
  return async (req:IncomingMessage,res:ServerResponse,next:()=>void)=>{
    const url=new URL(req.url??'/','http://localhost');
    if(staticPath(url.pathname))return next();
    const request=new Request(url,{method:req.method});
    const response=await serve(request,env,async()=>html);
    res.statusCode=response.status;
    response.headers.forEach((value,name)=>res.setHeader(name,value));
    res.end(await response.text());
  };
}
