import { linkIssue } from '../../content/projectLinks';
import { positionIssue, translations, type Issues } from '../../forms/validation';
import { languages, type Localized } from '../../content/i18n';
import { uploadPhoto } from '../photo';
import { client } from '../session';
import { kinds, type Row } from './data';

const empty=(v:Localized|null)=>!v||languages.every(l=>!v[l].trim());

export function initialSlug(title:string) {
  return title.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'')
    .replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
}

export function validate(r:Row, duplicate:boolean, original?:Row) {
  const issues:Issues={};
  for(const key of ['title','summary','description'] as const)translations(issues,key,r[key]);
  for(const key of ['problem','solution','contributions'] as const)translations(issues,key,r[key],true);
  if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(r.slug))issues.slug='slug';
  else if(duplicate)issues.slug='duplicate';
  if(!r.category||r.category==='all')issues.category='category';
  if(!/^\d{4}$/.test(r.year))issues.year='year';
  issues.position=positionIssue(r.position);
  if(!r.image)issues.image='cover';
  // Existing demo rows have a suppressed GitHub homepage placeholder.
  if(r.repoUrl && !(original?.repoUrl===r.repoUrl && r.repoUrl==='https://github.com/'))
    issues.repoUrl=linkIssue(r.repoUrl,true);
  if(r.demoUrl)issues.demoUrl=linkIssue(r.demoUrl);
  for(const kind of kinds)r.project_items.filter(i=>i.kind===kind).forEach((item,i)=>{
    const key=kind+i;
    if(kind==='technologies'&&!item.technology?.trim())issues[key]='required';
    if(['features','outcomes','publicDocs'].includes(kind))translations(issues,key,item.label);
    if(kind==='publicDocs')issues[key+'Url']=item.link?linkIssue(item.link):'https';
  });
  return issues;
}

export async function write(prior:Row|null,draft:Row|null,files=new Map<string,File>()){
  if(!client)throw Error();
  // The catalog may have changed since the editor opened. Check before uploading.
  if(draft && draft.slug!==prior?.slug){
    const {data,error}=await client.from('projects').select('id').eq('slug',draft.slug).maybeSingle();
    if(error)throw error;
    if(data && data.id!==draft.id)throw Object.assign(Error('Duplicate slug'),{code:'23505'});
  }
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
    // The edit RPC verifies the full snapshot but leaves visibility unchanged.
    // Hide first so edits never go public before approval. Reveal only after success.
    const api=client;
    async function visibility(id:string,from:boolean){
      const {data,error}=await api.from('projects').update({visible:!from})
        .eq('id',id).eq('visible',from).select('visible').maybeSingle();
      if(error)throw error;
      if(data?.visible!==!from)throw Object.assign(Error('Stale project visibility'),{code:'40001'});
    }
    let snapshot=prior;
    if(prior?.visible&&next&&!next.visible){
      await visibility(prior.id,true);
      snapshot={...prior,visible:false};
    }
    sent=true;
    const {data,error,status}=await client.rpc('write_project',{prior:snapshot,draft:next});
    if(error){
      // Explicit database rejections roll back every reference in this transaction.
      if(status>=400&&status<500&&error.code)sent=false;
      throw error;
    }
    if(data!==(prior??draft)?.id)throw Error();
    if(prior&&!prior.visible&&next?.visible)await visibility(prior.id,false);
  } catch(error){
    // UUID paths belong only to this submission. Retain on uncertain commit status.
    if(!sent)await Promise.allSettled(uploads.map(upload=>upload.discard()));
    throw error;
  }
}
