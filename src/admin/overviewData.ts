import { client } from './session';
import type { Localized } from '../content/i18n';
import { websiteTextDefinitions } from '../content/websiteTextRegistry';

type Preview = { id: string; title: Localized; isDemo: boolean };

export async function overviewData(signal: AbortSignal) {
  if (!client) throw Error('Unavailable');
  const api = client;
  async function preview(table: 'projects' | 'achievements') {
    const query = table === 'projects'
      ? api.from(table).select('id,title,isDemo,project_categories!inner(visible)',{count:'exact'}).eq('project_categories.visible',true)
      : api.from(table).select('id,title,isDemo',{count:'exact'}).eq('gallery',false);
    query.eq('visible',true);
    const {data,count,error} = await query.order('position').order('id').limit(2)
      .abortSignal(signal).returns<Preview[]>();
    if (error || count === null) throw Error('Preview unavailable');
    return {data,count};
  }
  async function total(table: 'skills' | 'achievements' | 'subjects' | 'background') {
    if(table==='background'){
      // Keep the previous schema working until the category migration is approved.
      const sample=await api.from(table).select('*').neq('section','journey')
        .eq('visible',true).limit(1).abortSignal(signal);
      if(sample.error)throw Error('Count unavailable');
      if(!sample.data.length)return 0;
      const managed='category_id' in sample.data[0];
      const countQuery=api.from(table).select(managed?'id,background_categories!inner(visible)':'id',
        {head:true,count:'exact'}).neq('section','journey').eq('visible',true);
      if(managed)countQuery.eq('background_categories.visible',true);
      const result=await countQuery.abortSignal(signal);
      if(result.error||result.count===null)throw Error('Count unavailable');
      return result.count;
    }
    const query = api.from(table).select(table==='skills'?'skill,skill_groups!inner(visible)':'*',{head:true,count:'exact'}).eq('visible',true);
    if (table==='skills') query.eq('skill_groups.visible',true);
    if (table === 'achievements') {
      const result=await api.from('achievements').select('id,achievement_categories!inner(visible)',{head:true,count:'exact'})
        .eq('gallery',true).eq('visible',true).eq('achievement_categories.visible',true).abortSignal(signal);
      if(result.error||result.count===null)throw Error('Count unavailable');
      return result.count;
    }
    const {count,error} = await query.abortSignal(signal);
    if (error || count === null) throw Error('Count unavailable');
    return count;
  }
  async function journeyCount() {
    const result=await api.from('background').select('id,journey_category,journey_categories(visible)')
      .eq('section','journey').eq('visible',true).eq('isDemo',false).abortSignal(signal)
      .returns<{journey_category:string|null;journey_categories:{visible:boolean}|null}[]>();
    if(!result.error)return result.data.filter(row=>!row.journey_category||row.journey_categories?.visible).length;
    if(!['PGRST200','42703'].includes(result.error.code))return undefined;
    const legacy=await api.from('background').select('id',{count:'exact',head:true})
      .eq('section','journey').eq('visible',true).eq('isDemo',false).abortSignal(signal);
    return legacy.count??undefined;
  }
  async function contactCounts(){
    const [channels,socials,publicItems]=await Promise.all([
      api.from('contact_channels').select('id',{head:true,count:'exact'}).abortSignal(signal),
      api.from('social_links').select('label',{head:true,count:'exact'}).abortSignal(signal),
      api.rpc('contact_presentation').abortSignal(signal),
    ]);
    if(channels.error||socials.error||publicItems.error||channels.count===null||socials.count===null)return undefined;
    const rows=(publicItems.data??[]) as {kind:string;id:string}[];
    const total=new Set(rows.map(row=>row.kind+':'+row.id)).size;
    return {channels:channels.count,socials:socials.count,public:total,private:channels.count+socials.count-total};
  }
  async function websiteTextCount(){
    return websiteTextDefinitions.length;
  }
  const [projects, achievements, photos, skills, subjects, background, journey, contact] = await Promise.all([
    preview('projects'),preview('achievements'),total('achievements'),total('skills'),total('subjects'),total('background'),
    journeyCount(),contactCounts(),
  ]);
  const texts = await websiteTextCount();
  return {projects, achievements, photos, skills, subjects, background, journey, contact, texts};
}
