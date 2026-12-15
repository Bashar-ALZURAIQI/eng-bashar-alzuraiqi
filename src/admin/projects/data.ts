import type { Localized } from '../../content/i18n';
import { client } from '../session';

export type Category = { id:string; label:Localized; position:number; visible:boolean };
export const kinds = ['technologies','features','outcomes','publicDocs','screenshots'] as const;
export type Item = {
  kind:typeof kinds[number]; position:number; visible:boolean;
  technology:string|null; label:Localized|null; link:string|null;
};
export type Row = {
  id:string; slug:string; category:string; year:string; position:number;
  featured:boolean; isDemo:boolean; visible:boolean;
  title:Localized; summary:Localized; description:Localized;
  problem:Localized|null; solution:Localized|null; contributions:Localized|null;
  image:string; imageAlt:string|null; repoUrl:string|null; demoUrl:string|null;
  project_items:Item[];
};
export type Catalog = { rows:Row[]; categories:Category[] };
export const root = '/admin/projects';

export async function catalog():Promise<Catalog> {
  if (!client) throw Error();
  const [projects,categories] = await Promise.all([
    client.from('projects').select('*,project_items(*)').order('position').order('id').returns<Row[]>(),
    client.from('project_categories').select('*').neq('id','all').order('position').order('id').returns<Category[]>(),
  ]);
  if (projects.error || categories.error) throw Error();
  for (const row of projects.data) row.project_items.sort((a,b)=>a.position-b.position);
  return {rows:projects.data,categories:categories.data};
}
