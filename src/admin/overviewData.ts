import { client } from './session';
import type { Localized } from '../content/i18n';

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
  const [projects, achievements, photos, skills, subjects, background] = await Promise.all([
    preview('projects'),preview('achievements'),total('achievements'),total('skills'),total('subjects'),total('background'),
  ]);
  return {projects, achievements, photos, skills, subjects, background};
}
