import type { Localized } from '../../content/i18n';
import { client } from '../session';

export type Category = { id:string; label:Localized; position:number; visible:boolean };
export type Picture = {position:number; visible:boolean; src:string; caption:Localized|null};
export type Row = {
  id:string; kind:string; gallery:boolean; position:number; visible:boolean; isDemo:boolean;
  title:Localized; issuer:Localized; description:Localized; year:string;
  issueDate:Localized|null; duration:Localized|null; image:string|null;
  credentialId:string|null; credentialUrl:string|null; verifyUrl:string|null;
  documents:string[]; url:string|null;
  fileUrl:string|null; allowDownload:boolean; achievement_images:Picture[];
};
export type Catalog = { rows:Row[]; categories:Category[] };
export const root = '/admin/achievements';

export async function catalog():Promise<Catalog> {
  if (!client) throw Error();
  const [achievements,categories] = await Promise.all([
    client.from('achievements').select('*,achievement_images(*)').eq('gallery',false).order('position').order('id').returns<Row[]>(),
    client.from('achievement_categories').select('*').neq('id','all').order('position').order('id').returns<Category[]>(),
  ]);
  if (achievements.error || categories.error) throw Error();
  const api=client;
  await Promise.all(achievements.data.map(async row=>{
    row.achievement_images.sort((a,b)=>a.position-b.position);
    const result=await api.rpc('achievement_documents',{record_id:row.id});
    if(result.error||!Array.isArray(result.data))throw Error();
    row.documents=result.data;
  }));
  return {rows:achievements.data,categories:categories.data};
}
