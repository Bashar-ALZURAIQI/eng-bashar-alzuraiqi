import { publicRoute } from '../seo/metadata';
import { discoverCover } from './projectImages';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { JourneyCategory, JourneyLink } from '../content/journey';
import { legacyContacts, type PublicContact } from '../content/contact';
import type { Profile } from '../content/profile';
import type { Language, Localized } from '../content/i18n';
import type { SkillDisplay, SkillGroup, TimelineEntry } from '../content/experience';
import type { Project, ProjectCategory } from '../content/projects';
import type { AchievementCategory, GalleryPhoto } from '../content/achievements';
import { resolveSkillLogo } from './skillLogo';
import { achievementTextKeys, uiTextPage } from '../content/websiteTextRegistry';
import portrait from 'virtual:portrait';

interface PageText { page: string; key: string; value: Localized }
interface ProjectItem {
  project_id: string;
  kind: 'technologies' | 'screenshots' | 'features' | 'outcomes' | 'publicDocs';
  label: Localized;
  technology: string;
  link: string;
}
interface Tables {
  profile: Profile;
  social_links: {label:string;url:string|null};
  page_content: PageText;
  subjects: { id: string; label: Localized };
  spoken_languages: { label: string; level: Localized; name?: Localized; native_name?: string; proficiency?: string; demo?: boolean };
  background: TimelineEntry & { section: string; category_id?:string };
  journey_categories: JourneyCategory;
  background_categories: { id:string; label:Localized };
  skill_groups: Omit<SkillGroup, 'skills'>;
  skills: { group_id: string; skill: string } & SkillDisplay;
  project_categories: { id: ProjectCategory | 'all'; label: Localized };
  projects: Project & { slug: string };
  project_items: ProjectItem;
  achievement_categories: AchievementCategory;
  achievements: GalleryPhoto & { gallery: boolean };
  achievement_images: { achievement_id: string; src: string; alt?: Localized; caption?: Localized };
}

// Row visibility is enforced by RLS. Keep optional database nulls out of the UI.
export async function loadPortfolio(client: SupabaseClient, signal: AbortSignal) {
  async function read<K extends keyof Tables>(table: K) {
    const columns=table==='profile'?'name,shortName,brand,portraitUrl,location,role,tagline,about,aboutExtended,position,visible':table==='spoken_languages'?'label,level,position,visible':'*';
    const query = client.from(table).select(columns).order('position');
    if (table==='skill_groups') query.order('id');
    if (table==='skills') query.order('skill').order('group_id');
    if (table === 'journey_categories' || table === 'background_categories' || table === 'background' || table === 'projects' || table === 'project_categories' || table === 'achievement_categories') query.order('id');
    const { data, error } = await query
      .abortSignal(signal).returns<(Tables[K] & { position: number; visible: boolean })[]>();
    if (error) throw new Error('Could not read ' + table);
    return data.map(({ visible, position, ...row }) => {
      if (!visible) throw new Error('Unexpected private row');
      const fields = Object.entries(row).filter(([, value]) => value !== null || table === 'social_links');
      return { ...Object.fromEntries(fields) as Tables[K], position };
    });
  }

  // Website copy is optional at runtime: missing rows or a failed copy read fall back locally.
  async function readTexts() {
    try { return await read('page_content'); } catch { return []; }
  }

  async function languages() {
    const view = await client.from('language_presentation').select('*').order('position').order('label')
      .abortSignal(signal).returns<Tables['spoken_languages'][]>();
    if (view.error && !['PGRST205','42P01'].includes(view.error.code)) throw new Error('Could not read languages');
    return view.data ?? read('spoken_languages');
  }
  const backgroundRows = read('background');
  const [profiles, presentation, texts, subjects, spokenLanguages, background, groups, skills,
    projectCategories, projects, items, categories, records, images, backgroundGroups, journeyCategories, references] = await Promise.all([
    read('profile'), client.rpc('contact_presentation').abortSignal(signal), readTexts(), read('subjects'),
    languages(), backgroundRows, read('skill_groups'), read('skills'),
    read('project_categories'), read('projects').then(rows=>{
      const cover=rows.find(p=>p.featured);
      if(publicRoute(location.pathname).path==='/projects' && cover?.image) discoverCover(cover.image);
      return rows;
    }), read('project_items'),
    read('achievement_categories'), read('achievements'), read('achievement_images'),
    backgroundRows.then(rows=>rows.some(row=>row.category_id)?read('background_categories'):undefined),
    backgroundRows.then(rows=>rows.some(row=>'journey_featured' in row)?read('journey_categories'):[]),
    backgroundRows.then(rows=>rows.some(row=>'journey_featured' in row)
      ? client.from('journey_links').select('*').abortSignal(signal).returns<JourneyLink[]>() : null),
  ]);
  const managedBackground = backgroundGroups?.map(({id,label})=>({
    id,label,entries:background.filter(row=>row.category_id===id),
  })).filter(group=>group.entries.length);
  const owner = profiles[0];
  if (!owner) throw new Error('Missing portfolio content');
  const contactManaged=!presentation.error;
  let contactItems:PublicContact[];
  if(contactManaged)contactItems=(presentation.data??[]) as PublicContact[];
  else {
    if(!['PGRST202','42883'].includes(presentation.error!.code))throw new Error('Could not read contact presentation');
    const [email,socials]=await Promise.all([
      client.from('profile').select('email').eq('id','owner').abortSignal(signal).maybeSingle(),
      read('social_links'),
    ]);
    if(email.error)throw new Error('Could not read contact information');
    contactItems=legacyContacts(email.data?.email,socials);
  }
  const profile: Profile = { ...owner,
    portraitUrl: owner.portraitUrl === 'bundled:portrait' ? portrait : owner.portraitUrl };
  const ui: Record<Language, Record<string, string>> = { en: {}, ar: {}, tr: {} };
  const contactCopy: Record<string, Localized> = {};
  const achievementCopy: Record<string, Localized> = {};
  for (const { page, key, value } of texts) {
    if (page === 'contactCopy') contactCopy[key] = value;
    else if (page === 'achievementCopy') {
      if (achievementTextKeys.has(key)) achievementCopy[key] = value;
    } else if (uiTextPage.get(key) === page) {
      for (const language of ['en', 'ar', 'tr'] as const) ui[language][key] = value[language];
    }
  }
  const entries = (section: string) => background.filter(row => row.section === section);
  const journeyManaged = background.some(row=>'journey_featured' in row);
  if (references?.error) throw new Error('Could not read Journey references');
  const journey = entries('journey').filter(row=>!row.isDemo).map(row=>{
    const link=references?.data?.find(value=>value.milestone===row.id);
    let related: TimelineEntry['related'];
    if(link?.target==='project'){
      const project=projects.find(p=>p.id===link.target_id&&!p.isDemo);
      if(project) related={title:project.title,href:'/projects/'+encodeURIComponent(project.slug)};
    } else if(link?.target==='achievement'){
      const record=records.find(r=>r.id===link.target_id&&!r.isDemo);
      if(record) related={title:record.title,href:'/achievements'};
    } else if(link?.target==='background'){
      const record=background.find(r=>r.section===link.target_section&&r.id===link.target_id&&!r.isDemo);
      if(record)related={title:record.title,href:'/about#background'};
    }
    const image=row.image?.src.startsWith('journey/')?{...row.image,src:client.storage.from('portfolio-images').getPublicUrl(row.image.src).data.publicUrl}:row.image;
    return {...row,image,related};
  });
  const credentials = records.map(row => {
    const photos = images.filter(image => image.achievement_id === row.id);
    return { ...row, additionalImages: photos.map(image => image.src),
      alternatives: Object.fromEntries(photos.filter(image => image.alt).map(image => [image.src, image.alt])),
      captions: Object.fromEntries(photos.filter(image => image.caption).map(image => [image.src, image.caption])) };
  });

  return {
    managedBackground, profile, ui, contactCopy, contactItems, contactManaged, achievementCopy, subjects, spokenLanguages,
    education: entries('education').map(row => ({...row,degree:row.title,school:row.place,detail:row.description})),
    leadership: background.filter(row=>row.section==='leadership'||row.section==='volunteering')
      .map(row=>({...row,id:row.section==='volunteering'?'volunteering:'+row.id:row.id,role:row.title,org:row.place})),
    experience: entries('experience'), journey, journeyCategories, journeyManaged,
    skillGroups: groups.map(group => ({
      ...group, skills: skills.filter(s => s.group_id === group.id).map(s => s.skill),
      details: Object.fromEntries(skills.filter(s=>s.group_id===group.id).map(s=>[s.skill,{...s,logo:resolveSkillLogo(client,s.logo)}])),
    })).filter(group=>group.skills.length),
    achievementCategories: categories.map(category => ({ ...category, order: category.position })),
    achievements: credentials.filter(row => !row.gallery),
    galleryPhotos: credentials.filter(row => row.gallery),
    projectCategories,
    projects: projects.map(project => {
      const parts = (kind: ProjectItem['kind']) =>
        items.filter(item => item.project_id === project.id && item.kind === kind);
      return {
        ...project, id: project.slug,
        technologies: parts('technologies').map(item => item.technology),
        screenshots: parts('screenshots').map(item => item.link),
        features: parts('features').map(item => item.label),
        outcomes: parts('outcomes').map(item => item.label),
        publicDocs: parts('publicDocs').map(item => ({ title: item.label, url: item.link })),
      };
    }),
  };
}
