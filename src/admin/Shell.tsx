import { useRef, useState, type ReactNode } from 'react';
import { Flag, Languages, Code2, Award, ExternalLink, FolderKanban, House, Images, LayoutDashboard, Mail, Menu, PanelLeft, ShieldCheck, User, BookOpen, X } from 'lucide-react';
import { Brand } from '../components/Brand';
import { Preferences } from './ui';
import { useCopy } from './useCopy';
import './shell.css';

export function Shell({ children, title }: { children: ReactNode; title?: string }) {
  const t = useCopy();
  const [compact, setCompact] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const overview = t('Overview','نظرة عامة','Genel bakış');
  const menu = t('Navigation','التنقل','Gezinme');
  const soon = t('Coming soon','قريبًا','Yakında');
  const profile = t('Profile','الملف الشخصي','Profil');
  const achievements=t('Achievements','الإنجازات','Başarılar');
  const projects = t('Projects','المشاريع','Projeler');
  const background = t('Background','التعليم والخبرات','Eğitim ve deneyim');
  const skills = t('Technical Skills','المهارات التقنية','Teknik beceriler');
  const languages = t('Languages','اللغات','Diller');
  const journey = t('My Journey','رحلتي','Yolculuğum');
  const contact = t('Contact & Social Links','التواصل والروابط الاجتماعية','İletişim ve sosyal bağlantılar');
  const planned = [

    [House,t('Home content','محتوى الرئيسية','Ana sayfa')],
    [BookOpen,t('About','من أنا','Hakkımda')],

    [Images,t('Media','الوسائط','Medya')],
  ] as const;

  function navigation(small: boolean) {
    const security = t('Security','الأمان','Güvenlik');
    const visit = t('Visit website','زيارة الموقع','Siteye git');
    return <nav aria-label={menu} className="desk-nav">
      <div className="desk-brand">{small ? <img src="/brand.svg" alt="ENG. Bashar Alzuraiqi" width="42"/> : <Brand />}</div>
      <a href={title ? '/admin' : '#overview'} aria-current={title ? undefined : 'page'} title={overview} aria-label={overview} onClick={()=>drawer.current?.close()}>
        <LayoutDashboard/>{!small && overview}
      </a>
      <a href="/admin/profile" title={profile} aria-label={profile} aria-current={title===profile?'page':undefined}>
        <User/>{!small && profile}
      </a>
      <a href="/admin/projects" title={projects} aria-label={projects} aria-current={title===projects?'page':undefined}>
        <FolderKanban/>{!small && projects}
      </a>
      <a href="/admin/achievements" title={achievements} aria-label={achievements} aria-current={title===achievements?'page':undefined}>
        <Award/>{!small && achievements}
      </a>
      <a href="/admin/background" title={background} aria-label={background} aria-current={title===background?'page':undefined}>
        <BookOpen/>{!small && background}
      </a>
      <a href="/admin/skills" aria-current={title===skills?'page':undefined} aria-label={skills} title={skills}><Code2/>{!small && skills}</a>
      <a href="/admin/languages" aria-current={title===languages?'page':undefined} aria-label={languages} title={languages}><Languages/>{!small && languages}</a>
      <a href="/admin/journey" aria-current={title===journey?'page':undefined} aria-label={journey} title={journey}><Flag/>{!small && journey}</a>
      <a href="/admin/contact" aria-current={title===contact?'page':undefined} aria-label={contact} title={contact}><Mail/>{!small && contact}</a>
      <a href="/admin/security" title={security} aria-label={security}><ShieldCheck/>{!small && security}</a>
      <div className="desk-divider">{!small && soon}</div>
      {planned.map(([Icon,label])=><span key={label} aria-disabled="true" title={label+' · '+soon}>
        <Icon/>{small ? <span className="sr-only">{label} · {soon}</span> : label}
      </span>)}
      <a href="/" title={visit} aria-label={visit} className="mt-auto"><ExternalLink/>{!small && visit}</a>
    </nav>;
  }

  return <div className={'desk'+(compact?' compact':'')}>
    <aside>{navigation(compact)}</aside>
    <dialog ref={drawer} aria-label={menu} onClick={e=>{if(e.target===e.currentTarget) drawer.current?.close();}}>
      <button aria-label={t('Close','إغلاق','Kapat')} onClick={()=>drawer.current?.close()}><X/></button>
      {navigation(false)}
    </dialog>
    <div className="min-w-0 flex-1">
      <header>
        <button className="hidden lg:grid" aria-label={menu} aria-expanded={!compact} onClick={()=>setCompact(!compact)}><PanelLeft/></button>
        <button className="grid lg:hidden" aria-label={menu} aria-haspopup="dialog" onClick={()=>drawer.current?.showModal()}><Menu/></button>
        <strong className="hidden sm:block">{title ?? overview}</strong>
        <div className="flex-1"/>
        <Preferences/>
      </header>
      <main id="overview" tabIndex={-1}>{children}</main>
    </div>
  </div>;
}
