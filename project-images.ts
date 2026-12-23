import {createHash} from 'node:crypto';
import type {Plugin} from 'vite';
import {endpoint} from './src/seo/core.ts';

// Only already-public, immutable portfolio uploads can be resized. Failure keeps the original.
export function projectImages():Plugin & {api:{shares:Record<string,string>; covers?:string[]}} {
  let key='';
  let portrait='';
  let build=false;
  const variants:Record<string,string>={};
  const shares:Record<string,string>={};
  const api: {shares:typeof shares; covers?:string[]} = {shares};
  return {
    name:'portfolio-images',
    api,
    configResolved({env,command}) {
      build=command==='build';
      if(command==='build' && env.VITE_SUPABASE_URL?.replace(/\/$/,'')===endpoint)
        key=env.VITE_SUPABASE_PUBLISHABLE_KEY??'';
    },
    async buildStart(){
      if(build){
        const {default:sharp}=await import('sharp');
        const source=await sharp('src/assets/portrait.png').webp({lossless:true}).toBuffer();
        portrait=this.emitFile({type:'asset',name:'portrait.webp',source});
      }
      if(!/^sb_publishable_[\w-]+$/.test(key))return;
      try {
        async function publicCovers(){
          const response=await fetch(endpoint+'/rest/v1/projects?select=image&visible=eq.true&isDemo=eq.false',{
            headers:{apikey:key},signal:AbortSignal.timeout(8000),redirect:'error',
          });
          if(!response.ok)throw Error();
          const rows=await response.json() as {image:string}[];
          return rows.map(row=>row.image);
        }
        const {default:sharp}=await import('sharp');
        const prefix=endpoint+'/storage/v1/object/public/portfolio-images/projects/';
        for(const src of new Set(api.covers ?? await publicCovers())){
          if(!src?.startsWith(prefix)||! /^[\w-]+\/[\w-]+\.(png|jpg|jpeg|webp|avif)$/i.test(src.slice(prefix.length)))continue;
          try {
            // One retry for a transient download failure before falling back to the full-size cover.
            const download=()=>fetch(src,{signal:AbortSignal.timeout(8000),redirect:'error'});
            const image=await download().catch(download);
            if(!image.ok || Number(image.headers.get('Content-Length'))>5242880)continue;
            const input=Buffer.from(await image.arrayBuffer());
            if(input.length>5242880)continue;
            const source=sharp(input,{limitInputPixels:36000000});
            const {width,height,pages}=await source.metadata();
            if(!width || (pages && pages>1))continue;
            const choices=[];
            for(const size of new Set([480,800,1280,1920].map(w=>Math.min(width,w)))){
              const {data,info}=await source.clone().rotate().resize({width:size,withoutEnlargement:true})
                .webp({quality:89,effort:4}).toBuffer({resolveWithObject:true});
              const fileName='assets/cover-'+createHash('sha256').update(data).digest('hex').slice(0,20)+'.webp';
              this.emitFile({type:'asset',fileName,source:data});
              choices.push('/'+fileName+' '+info.width+'w');
            }
            variants[src.slice(prefix.length)]=choices.join(', ');
            this.info('Public cover '+width+'x'+height+': '+choices.length+' responsive sizes');
            // Keep all cover text visible and strip EXIF. Never publish an upload URL in social tags.
            if(width>=600 && height && height>=315){
              const card=await source.clone().rotate().resize(1200,630,{fit:'contain',background:'#050e1c'})
                .flatten({background:'#050e1c'}).jpeg({quality:90}).toBuffer();
              const fileName='assets/share-'+createHash('sha256').update(card).digest('hex').slice(0,20)+'.jpg';
              this.emitFile({type:'asset',fileName,source:card});
              shares[src]='/'+fileName;
            }
          } catch { this.warn('Cover unavailable; using the original URL'); }
        }
      }catch{this.warn('Cover catalog unavailable; using original URLs');}
    },
    resolveId(id){if(['virtual:project-images','virtual:portrait'].includes(id))return '\0'+id;},
    load(id){
      if(id==='\0virtual:project-images')return 'export const shares='+JSON.stringify(shares)+';export default '+JSON.stringify(variants);
      if(id==='\0virtual:portrait')return portrait
        ? 'export default import.meta.ROLLUP_FILE_URL_'+portrait
        : "export {default} from '/src/assets/portrait.png'";
    },
  };
}
