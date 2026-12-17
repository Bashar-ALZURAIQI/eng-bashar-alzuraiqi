import { useEffect, useState } from 'react';
import { ArrowUpRight, Github, Linkedin, Mail, Phone, MapPin, Link2, MessageCircle, Globe, GraduationCap, Youtube, Instagram, Facebook, Send, Code2, type LucideIcon } from 'lucide-react';
import { XMark } from './XMark';
import { placementItems, contactHref, type Placement, type PublicContact } from '@/content/contact';
import { useLanguage } from '@/providers/LanguageContext';

const platformIcons:Record<string,LucideIcon>={GitHub:Github,LinkedIn:Linkedin,GitLab:Code2,'Stack Overflow':Code2,
 'Personal website':Globe,ORCID:GraduationCap,'Google Scholar':GraduationCap,ResearchGate:GraduationCap,
 'IEEE Collabratec':GraduationCap,'Academia.edu':GraduationCap,YouTube:Youtube,Instagram,Facebook,Telegram:Send,
 WhatsApp:MessageCircle,Discord:MessageCircle};
const icons:Record<string,LucideIcon>={mail:Mail,email:Mail,phone:Phone,pin:MapPin,location:MapPin,website:Globe,
 link:Link2,message:MessageCircle,whatsapp:MessageCircle,telegram:Send};

export function ContactIcon({item,className}:{item:PublicContact;className?:string}) {
  if(item.icon==='auto'&&item.platform==='X')return <XMark className={className}/>;
  const Icon=(item.icon==='auto'?platformIcons[item.platform??'']??icons[item.kind]:icons[item.icon])??Link2;
  return <Icon className={className} aria-hidden="true"/>;
}

export function HeroSocials({labeled=false,placement=labeled?'contact':'home'}:{labeled?:boolean;placement?:Placement}) {
  const {t,L}=useLanguage();
  const [active,setActive]=useState<string>();
  useEffect(()=>{
    const hide=()=>setActive(undefined);
    const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')hide();};
    window.addEventListener('blur',hide);
    document.addEventListener('visibilitychange',hide);
    document.addEventListener('keydown',escape);
    return ()=>{
      window.removeEventListener('blur',hide);
      document.removeEventListener('visibilitychange',hide);
      document.removeEventListener('keydown',escape);
    };
  },[]);
  const entries=placementItems(placement).filter(item=>!labeled||item.kind==='social');
  if(!entries.length)return null;
  return <div className="hero-socials flex-wrap" role="group" aria-label={t('hero.social')}>
    {entries.map(item=>{
      const href=contactHref(item.kind,item.value);
      const name=item.label&&L(item.label)||item.name||item.value;
      const title=t('hero.open').split('{name}').join(name);
      return <span key={item.kind+':'+item.id} className="hero-channel"
        onPointerEnter={e=>{if(e.pointerType==='mouse'&&!e.buttons&&document.hasFocus())setActive(item.kind+':'+item.id);}}
        onPointerLeave={()=>setActive(undefined)} onPointerDown={()=>setActive(undefined)} onClick={()=>setActive(undefined)}
        onFocus={e=>{if(e.target.matches(':focus-visible')&&document.hasFocus())setActive(item.kind+':'+item.id);}}
        onBlur={()=>setActive(undefined)}>
        {href?<a href={href} aria-label={title} target={href.startsWith('https:')?'_blank':undefined} rel={href.startsWith('https:')?'noopener noreferrer':undefined}>
          <ContactIcon item={item}/>{labeled&&<><span>{name}</span><ArrowUpRight aria-hidden="true"/></>}
        </a>:<span title={name}><ContactIcon item={item}/>{item.localized_value?L(item.localized_value):item.value}</span>}
        {active===item.kind+':'+item.id&&<span aria-hidden="true" className="hero-tip">{href?title:name}</span>}
      </span>;
    })}
  </div>;
}