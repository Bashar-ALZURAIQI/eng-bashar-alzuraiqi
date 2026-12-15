import { projectLink } from '../../content/projectLinks';
import { languages, type Localized } from '../../content/i18n';
import { uploadPhoto } from '../photo';
import { client } from '../session';
import { kinds, type Row } from './data';

const complete=(v:Localized|null)=>v&&languages.every(l=>v[l].trim());
const empty=(v:Localized|null)=>!v||languages.every(l=>!v[l].trim());

export function validate(r:Row,original?:Row) {
  if(!r.image||!r.year.trim()||!r.category||r.category==='all'||!r.slug)return 'required';
  if(![r.title,r.summary,r.description].every(complete)
    || [r.problem,r.solution,r.contributions].some(v=>!empty(v)&&!complete(v)))return 'translations';
  for(const item of r.project_items){
    if(item.kind==='technologies'&&!item.technology?.trim())return 'required';
    if(['features','outcomes','publicDocs'].includes(item.kind)&&!complete(item.label))return 'translations';
    if(item.kind==='publicDocs'&&!projectLink(item.link??''))return 'links';
  }
  if(r.demoUrl&&!projectLink(r.demoUrl))return 'links';
  if(r.repoUrl&&r.repoUrl!==original?.repoUrl&&(!projectLink(r.repoUrl,true)
    || !/^(www\.)?github\.com$/.test(new URL(r.repoUrl).hostname)))return 'links';
}

export async function write(prior:Row|null,draft:Row|null,files=new Map<string,File>()){
  if(!client)throw Error();
  const uploads:Awaited<ReturnType<typeof uploadPhoto>>[]=[];
  let sent=false;
  async function resolve(url:string){
    const file=files.get(url);
    if(!file)return url;
    const folder='projects/'+draft!.id.toLowerCase().replace(/[^a-z0-9_-]/g,'-');
    const upload=await uploadPhoto(file,folder);
    uploads.push(upload);
    return upload.url;
  }
  try {
    const next=draft&&structuredClone(draft);
    if(next){
      next.image=await resolve(next.image);
      if(next.imageAlt)next.imageAlt=await resolve(next.imageAlt);
      for(const key of ['problem','solution','contributions'] as const)if(empty(next[key]))next[key]=null;
      for(const kind of kinds){
        let position=0;
        for(const item of next.project_items.filter(i=>i.kind===kind)){
          item.position=position++;
          if(kind==='screenshots'&&item.link)item.link=await resolve(item.link);
        }
      }
    }
    sent=true;
    const {data,error,status}=await client.rpc('write_project',{prior,draft:next});
    if(error){
      // Explicit database rejections roll back every reference in this transaction.
      if(status>=400&&status<500&&error.code)sent=false;
      throw error;
    }
    if(data!==(prior??draft)?.id)throw Error();
  } catch(error){
    // UUID paths belong only to this submission. Retain on uncertain commit status.
    if(!sent)await Promise.allSettled(uploads.map(upload=>upload.discard()));
    throw error;
  }
}
