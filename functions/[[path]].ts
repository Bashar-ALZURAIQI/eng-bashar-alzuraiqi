import { serve, type Settings } from '../src/seo/core.ts';

type Env = Settings & {ASSETS:{fetch:(request:Request)=>Promise<Response>}};
export function onRequest({request,env}:{request:Request;env:Env}) {
  return serve(request,env,async()=>{
    const response=await env.ASSETS.fetch(new Request(new URL('/',request.url)));
    if(!response.ok)throw Error('Missing application shell');
    return response.text();
  });
}
