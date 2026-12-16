import type { Localized } from '../../content/i18n';
import { client } from '../session';
import { root, type Category, type Picture } from './data';

export const galleryRoot=root+'/gallery';
export type Frame=Picture & {alt:Localized|null;file?:File};
export type Album={
  id:string; kind:string; gallery:true; position:number; visible:boolean; isDemo:boolean;
  title:Localized; description:Localized; event:Localized|null; location:Localized|null;
  issuer:Localized|null; year:string|null; issueDate:Localized|null;
  people:string[]|null; roles:(Localized|null)[]|null;
  image:string; achievement_images:Frame[];
};
export type Library={albums:Album[];categories:Category[]};

export function frames(row:Album):Frame[]{
  const list=[...row.achievement_images];
  if(!row.image)return list;
  const cover=list.find(p=>p.src===row.image);
  return [cover??{src:row.image,visible:true,position:0,caption:null,alt:null},...list.filter(p=>p!==cover)];
}

export async function library():Promise<Library>{
  if(!client)throw Error();
  const [records,groups]=await Promise.all([
    client.from('achievements').select('*,achievement_images(*)').eq('gallery',true)
      .order('position').order('id').returns<Album[]>(),
    client.from('achievement_categories').select('*').order('position').order('id').returns<Category[]>(),
  ]);
  if(records.error||groups.error)throw Error();
  for(const row of records.data)row.achievement_images.sort((a,b)=>a.position-b.position);
  return {albums:records.data,categories:groups.data};
}
