import type { AchievementCategory } from '../../content/achievements';
import type { Localized } from '../../content/i18n';
import { client } from '../session';
import type { Category } from './data';

export type Entry=Category & {slug:string; singular:Localized|null; icon:AchievementCategory['icon']|null};
export type Group=Entry & {ordinary:number;photos:number};

export async function loadCategories(){
  if(!client)throw Error();
  const {data,error}=await client.from('achievement_categories')
    .select('*,ordinary:achievements(count),photos:achievements(count)')
    .eq('ordinary.gallery',false).eq('photos.gallery',true)
    .order('position').order('id')
    .returns<(Entry & {ordinary:{count:number}[];photos:{count:number}[]})[]>();
  if(error)throw error;
  return data.map(c=>({...c,ordinary:c.ordinary[0]?.count??0,photos:c.photos[0]?.count??0}));
}

// Compare every editable column in the write itself, including nullable values.
export function changeCategory(prior:Entry,next:Entry|null){
  if(!client)throw Error();
  const table=client.from('achievement_categories');
  const query=(next?table.update(next):table.delete())
    .eq('id',prior.id).eq('slug',prior.slug).eq('position',prior.position)
    .eq('visible',prior.visible).eq('label',JSON.stringify(prior.label));
  if(prior.icon)query.eq('icon',prior.icon);
  else query.is('icon',null);
  if(prior.singular)query.eq('singular',JSON.stringify(prior.singular));
  else query.is('singular',null);
  return query.select('id').maybeSingle();
}

export async function reassign(source:Group,target:Group){
  if(!client||source.id===target.id||!target.visible)throw Error();
  const total=source.ordinary+source.photos;
  const linked=await client.from('achievements').select('id,gallery').eq('kind',source.id);
  if(linked.error||linked.data.length!==total||linked.data.filter(r=>r.gallery).length!==source.photos)throw Error();
  // Bound the move to reviewed records. A concurrent insertion stays in the source.
  // One UPDATE changes only the FK. A separate DELETE remains subject to RESTRICT.
  const result=await client.from('achievements').update({kind:target.id},{count:'exact'})
    .eq('kind',source.id).in('id',linked.data.map(row=>row.id));
  if(result.error||result.count!==total)throw Error();
}
