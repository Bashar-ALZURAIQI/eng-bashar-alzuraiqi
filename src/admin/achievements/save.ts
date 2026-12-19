import { type Localized } from '../../content/i18n';
import { linkIssue } from '../../content/projectLinks';
import { positionIssue, translations, type Issues } from '../../forms/validation';
import { uploadPhoto } from '../photo';
import { client } from '../session';
import type { Row, Picture } from './data';

export const blank=()=>({en:'',ar:'',tr:''});
const optional=(value:Localized|null)=>value&&Object.values(value).some(s=>s.trim())?value:null;
const folder=(id:string)=>id.toLowerCase().replace(/[^a-z0-9_-]/g,'-');
export type Slide=Picture & {file?:File};

export function validate(row:Row,pictures:Slide[],pdf?:File) {
  const issues:Issues={};
  for(const key of ['title','issuer','description'] as const)translations(issues,key,row[key]);
  for(const key of ['duration','issueDate'] as const)translations(issues,key,row[key],true);
  pictures.forEach((p,i)=>translations(issues,'caption'+i,p.caption,true));
  if(!row.kind)issues.kind='category';
  if(!/^\d{4}$/.test(row.year))issues.year='year';
  issues.position=positionIssue(row.position);
  for(const key of ['credentialUrl','verifyUrl','url','fileUrl'] as const){
    const value=row[key];
    if(!value || (key==='fileUrl'&&(!row.allowDownload||pdf)))continue;
    issues[key]=linkIssue(value);
    if(!issues[key]){
      const url=new URL(value);
      if(url.pathname==='/'||/portfolio-private|\/object\/(sign|authenticated)\/|[?&]token=/i.test(decodeURIComponent(value)))issues[key]='https';
      else if(key==='fileUrl'&&!/\.pdf$/i.test(url.pathname))issues[key]='pdfLink';
    }
  }
  return issues;
}

export async function validPdf(file:File){
  if(!/\.pdf$/i.test(file.name)||file.type!=='application/pdf'||!file.size||file.size>10485760)return false;
  const start=await file.slice(0,16).text();
  const end=await file.slice(-1024).text();
  return /^%PDF-\d\.\d/.test(start)&&/startxref\s+\d+\s+%%EOF\s*$/.test(end);
}

export async function download(path:string){
  if(!client)throw Error();
  const result=await client.storage.from('portfolio-private').download(path);
  if(result.error)throw result.error;
  const link=document.createElement('a');
  link.href=URL.createObjectURL(result.data);
  link.download='certificate.pdf';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}

export function managed(row?:Row){
  if(!client||!row?.fileUrl)return;
  const bucket=client.storage.from('portfolio-downloads');
  const path='credentials/'+folder(row.id)+'/'+row.fileUrl.split('/').pop();
  if(/\/[a-f0-9-]{36}\.pdf$/.test(path)&&bucket.getPublicUrl(path).data.publicUrl===row.fileUrl)return path;
}

export async function revoke(path:string){
  if(!client)return false;
  const check=await client.rpc('unused_certificate',{object_name:path});
  if(check.error||check.data!==true)return false;
  const result=await client.storage.from('portfolio-downloads').remove([path]);
  return !result.error&&result.data.length===1;
}

export async function write(prior:Row|null,row:Row|null,pictures:Slide[]=[],pdf?:File){
  if(!client)throw Error();
  const api=client;
  const discard:(()=>Promise<unknown>)[]=[];
  let sent=false;
  async function changeVisibility(id:string,from:boolean,to:boolean){
    const {data,error}=await api.from('achievements').update({visible:to})
      .eq('id',id).eq('gallery',false).eq('visible',from).select('visible').maybeSingle();
    if(error)throw error;
    if(data?.visible!==to)throw Object.assign(new Error('Stale achievement visibility'),{code:'40001'});
  }
  try{
    const draft=row&&{...row,documents:[...row.documents],achievement_images:[] as Picture[]};
    if(draft){
      draft.image=null;
      draft.duration=optional(draft.duration);
      draft.issueDate=optional(draft.issueDate);
      for(const [position,p] of pictures.entries()){
        let src=p.src;
        if(p.file){
          const upload=await uploadPhoto(p.file,'achievements/'+folder(draft.id));
          discard.push(upload.discard);
          src=upload.url;
        }
        const caption=optional(p.caption);
        if(!position&&p.visible)draft.image=src;
        if(position||caption||!p.visible)draft.achievement_images.push({src,position,visible:p.visible,caption});
      }
      if(pdf){
        const bucket=api.storage.from(draft.allowDownload?'portfolio-downloads':'portfolio-private');
        const path='credentials/'+folder(draft.id)+'/'+crypto.randomUUID()+'.pdf';
        const {error}=await bucket.upload(path,pdf,{contentType:'application/pdf',upsert:false});
        if(error)throw error;
        discard.push(()=>bucket.remove([path]));
        if(draft.allowDownload)draft.fileUrl=bucket.getPublicUrl(path).data.publicUrl;
        else draft.documents=[path,...draft.documents.slice(1)];
      }
      if(!draft.allowDownload)draft.fileUrl=null;
      draft.allowDownload=!!draft.fileUrl;
    }
    // The edit RPC checks the prior snapshot, but does not update visibility.
    // Hide before saving any edits and reveal only after the content save succeeds.
    let snapshot=prior;
    if(prior?.visible&&draft&&!draft.visible){
      await changeVisibility(prior.id,true,false);
      snapshot={...prior,visible:false};
    }
    sent=true;
    const {data,error,status}=await api.rpc('write_achievement',{prior:snapshot,draft});
    if(error){
      // Only discard unique files after an explicit PostgreSQL rejection.
      if(status>=400&&status<500&&/^(22|23|40|42|P0)/.test(error.code))sent=false;
      throw error;
    }
    if(data!==(prior??row)?.id)throw Error();
    if(prior&&!prior.visible&&draft?.visible)await changeVisibility(prior.id,false,true);
    if(!draft){
      const check=await api.from('achievements').select('id').eq('id',data);
      if(check.error||check.data.length||(await api.rpc('owner_session')).data!=='owner')throw Error();
    }
  }catch(error){
    if(!sent)await Promise.allSettled(discard.map(remove=>remove()));
    throw error;
  }
}
