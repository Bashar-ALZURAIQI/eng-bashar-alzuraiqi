import { content } from '../data/content';
import type { Localized } from './i18n';

export const placements=['home','about','contact','footer','profile'] as const;
export type Placement=typeof placements[number];
export const contactKinds=['email','phone','whatsapp','telegram','location','website','custom'] as const;
export const platforms=['LinkedIn','GitHub','GitLab','Stack Overflow','Personal website','ORCID','Google Scholar','ResearchGate','IEEE Collabratec','Academia.edu','YouTube','X','Instagram','Facebook','Telegram','WhatsApp','Discord'] as const;
export type PublicContact={surface:Placement;id:string;kind:string;platform?:string|null;name?:string|null;label?:Localized|null;description?:Localized|null;value:string;localized_value?:Localized|null;icon:string;position:number;preferred:boolean};
export const blank=():Localized=>({en:'',ar:'',tr:''});
export function copyReady(value:Localized|null|undefined,required=false) {
  const count=Object.values(value??{}).filter(v=>v.trim()).length;
  return count===3||(!required&&count===0);
}
export function contactHref(kind:string,value:string) {
  if(kind==='email')return /^[A-Za-z0-9.!+_%-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/.test(value)?'mailto:'+value.replace(/%/g,'%25'):undefined;
  if(kind==='phone')return /^\+?\d{7,15}$/.test(value)?'tel:'+value:undefined;
  if(kind==='location')return;
  if(!/^https:\/\/[^/@?#\s\\]+(?:[/?#]|$)/.test(value)||/[\s\\]|portfolio-private|\/object\/(?:sign|authenticated)\/|[?&]token=/i.test(value))return;
  try {
    const url=new URL(value);
    if(url.username||url.password||!url.hostname.includes('.'))return;
    return url.href;
  }catch{return;}
}
export function legacyContacts(email:string|undefined, socials:{label:string;url:string|null}[]) {
  return (['home','contact','footer'] as const).flatMap(surface=>{
    const links:PublicContact[]=socials.flatMap(({label,url},position)=>url?[{surface,id:label,kind:'social',name:label,platform:label,value:url,icon:'auto',position,preferred:false}]:[]);
    if(email)links.push({surface,id:'professional-email',kind:'email',value:email,icon:'auto',position:links.length,preferred:true});
    return links;
  });
}
export const contactItems=()=>content('contactItems',[] as PublicContact[]);
export function placementItems(surface:Placement) {
  const items=contactItems().filter(item=>item.surface===surface||(surface==='about'&&item.surface==='profile'));
  return items.filter((item,i)=>items.findIndex(x=>x.kind===item.kind&&x.id===item.id)===i);
}
export function preferredEmail() {
  const emails=placementItems('contact').filter(item=>item.kind==='email');
  return emails.find(item=>item.preferred)??emails[0];
}
