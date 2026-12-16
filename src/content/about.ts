import { content } from '../data/content';
import { education, experience, leadership, skillGroups, journey } from './experience';
import { profile } from './profile';
import { compareJourney, type JourneyCategory } from './journey';
import type { Localized } from './i18n';

export const biography = {
  summary: profile.about,
  extended: profile.aboutExtended,
  location: profile.location,
};

const localSpokenLanguages: { label: string; level: Localized; name?: Localized; native_name?: string; proficiency?: string; demo?: boolean }[] = [
  { label: 'العربية', level: { en: 'Native', ar: 'اللغة الأم', tr: 'Ana dil' } },
  { label: 'English', level: { en: 'Professional', ar: 'احترافي', tr: 'Profesyonel' } },
  { label: 'Türkçe', level: { en: 'Conversational', ar: 'محادثة', tr: 'Konuşma' } },
];
export const spokenLanguages = content('spokenLanguages', localSpokenLanguages);

const originalBackground = [
  {
    id: 'education',
    entries: education.map(entry => ({...entry,title:entry.degree,place:entry.school,description:entry.detail})),
  },
  {
    id: 'experience',
    entries: experience.filter(entry => entry.kind === 'experience'),
  },
  {
    id: 'leadership',
    entries: [
      ...leadership.map(entry => ({...entry,title:entry.role,place:entry.org})),
      ...experience.filter(entry => entry.kind === 'activity'),
      ].sort((a,b) => (a.position ?? 0) - (b.position ?? 0)),
  },
] as const;

export const background = content('managedBackground', undefined as
  { id:string; label:Localized; entries:typeof experience }[] | undefined)
  ?? originalBackground.map(group=>({...group,label:undefined}));

const skillTranslations: Record<string, string> = {
  'NLP fundamentals': 'home.nlp',
  'Model evaluation': 'home.model',
  'Docker basics': 'home.docker',
  'PCB basics': 'about.pcb',
};

export const technicalSkills = skillGroups.map(group => ({
  ...group,
  skills: group.skills.map(name => ({ name, translation: skillTranslations[name], detail:group.details?.[name] })),
}));

// Existing entries use a leading year. Keep records in their original source order.
export const milestones = [...journey].sort(compareJourney);
export const journeyCategories=content('journeyCategories',[] as JourneyCategory[]);
export const journeyManaged=content('journeyManaged',false);
