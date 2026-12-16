import type { Localized } from './i18n';

export const journeyIcons = ['flag','education','work','award','community'] as const;
export type JourneyIcon = typeof journeyIcons[number];
export type JourneyCategory = {id:string; label:Localized; description:Localized|null; icon:JourneyIcon; position:number; visible:boolean};
export type JourneyLink = {milestone:string; section:'journey'; target:'project'|'achievement'|'background'; target_id:string; target_section:string};
export type JourneyFields = {
  journey_category?:string|null;
  journey_detail?:Localized|null;
  journey_icon?:JourneyIcon|null;
  journey_featured?:boolean;
};
export function journeyYear(row:{period:string;start_period?:string|null}) {
  return (row.start_period||row.period).match(/^\d{4}/)?.[0] ?? '';
}
export function compareJourney(a:{id:string;period:string;start_period?:string|null;position?:number},b:typeof a) {
  return (a.start_period||journeyYear(a)).localeCompare(b.start_period||journeyYear(b),'en')
    || (a.position??0)-(b.position??0) || a.id.localeCompare(b.id,'en');
}