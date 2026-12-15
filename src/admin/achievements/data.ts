import type { Localized } from '../../content/i18n';
import { client } from '../session';

export type Category = { id:string; label:Localized; position:number; visible:boolean };
export type Picture = {position:number; visible:boolean; src:string; caption:Localized|null};
export type Row = {
  id:string; kind:string; gallery:boolean; position:number; visible:boolean; isDemo:boolean;
  title:Localized; issuer:Localized; description:Localized; year:string;
  issueDate:Localized|null; duration:Localized|null; image:string|null;
  credentialId:string|null; credentialUrl:string|null; verifyUrl:string|null;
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
  for (const row of achievements.data) row.achievement_images.sort((a,b)=>a.position-b.position);
  return {rows:achievements.data,categories:categories.data};
}
