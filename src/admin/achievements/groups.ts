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
export function changeCategory(prior:Entry,next:Entry){
  if(!client)throw Error();
  const query=client.from('achievement_categories').update(next)
    .eq('id',prior.id).eq('slug',prior.slug).eq('position',prior.position)
    .eq('visible',prior.visible).eq('label',JSON.stringify(prior.label));
  if(prior.icon)query.eq('icon',prior.icon);
  else query.is('icon',null);
  if(prior.singular)query.eq('singular',JSON.stringify(prior.singular));
  else query.is('singular',null);
  return query.select('id').maybeSingle();
}
