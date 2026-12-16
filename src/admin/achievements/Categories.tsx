import { CategoryRemoval } from './CategoryRemoval';
import { CategoryForm } from './CategoryForm';
import { Award, BookOpen, Flag, FlaskConical, GraduationCap, Images, RefreshCw, Trophy, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLanguage } from '../../providers/LanguageContext';
import { useCopy } from '../useCopy';
import { root } from './data';
import { loadCategories, type Group } from './groups';

const icons={certificate:Award,trophy:Trophy,research:FlaskConical,images:Images,flag:Flag,users:Users,book:BookOpen,training:GraduationCap};

export function Navigation(){
  const t=useCopy();
  return <nav className="project-tools">
    {[[root,t('Achievements & certificates','الإنجازات والشهادات','Başarılar ve sertifikalar')],
      [root+'/categories',t('Categories','التصنيفات','Kategoriler')]].map(([url,label])=>
      <a key={url} href={url} aria-current={location.pathname===url?'page':undefined}
        className={'action'+(location.pathname===url?' visit':'')}>{label}</a>)}
    <button className="action" disabled>{t('Photo gallery · Coming soon','معرض الصور · قريباً','Fotoğraf galerisi · Yakında')}</button>
  </nav>;
}

export function Categories(){
  const {lang}=useLanguage();
  const t=useCopy();
  const [removing,setRemoving]=useState<Group>();
  const [editor,setEditor]=useState<Group|'new'>();
  const [notice,setNotice]=useState('');
  const [groups,setGroups]=useState<Group[]>();
  const [revision,setRevision]=useState(0);
  const [error,setError]=useState(false);
  const [query,setQuery]=useState('');
  useEffect(()=>{
    let active=true;
    loadCategories().then(data=>{if(active)setGroups(data);}).catch(()=>{if(active)setError(true);});
    return ()=>{active=false;};
  },[revision]);
  function refresh(){
    setError(false);setGroups(undefined);setRevision(n=>n+1);
  }
  const search=t('Search categories','بحث في التصنيفات','Kategori ara');
  const ordinary=t('Achievements','الإنجازات','Başarılar');
  const gallery=t('Gallery records','سجلات المعرض','Galeri kayıtları');
  const matches=groups?.filter(c=>[c.id,c.slug,...Object.values(c.label)].some(x=>x.toLowerCase().includes(query.trim().toLowerCase())));
  if(removing&&groups)return <><Navigation/><CategoryRemoval group={removing} groups={groups} done={message=>{
    setRemoving(undefined);setNotice(message??'');refresh();
  }}/></>;
  if(editor&&groups)return <><Navigation/><CategoryForm original={editor==='new'?undefined:editor} groups={groups} close={saved=>{
    setEditor(undefined);
    if(saved){setQuery('');refresh();setNotice(t('Category saved','تم حفظ التصنيف','Kategori kaydedildi'));}
  }}/></>;
  return <>
    {notice&&<p role="status">{notice}</p>}
    <Navigation/>
    <div className="project-tools">
      <h1 className="flex-1">{t('Manage categories','إدارة التصنيفات','Kategorileri yönet')}</h1>
      <button className="action visit" disabled={!groups} onClick={()=>{setNotice('');setEditor('new');}}>{t('Add category','إضافة تصنيف','Kategori ekle')}</button>
      <button className="action" disabled={!groups&&!error} onClick={refresh}><RefreshCw/>{t('Refresh','تحديث','Yenile')}</button>
    </div>
    <section className="desk-box grid gap-4">
      <div className="project-tools"><input type="search" aria-label={search} placeholder={search} value={query} onChange={e=>setQuery(e.target.value)}/></div>
      {!matches?<p role="status">{error?t('Load failed. Refresh to retry.','تعذّر التحميل. حدّث القائمة.','Yüklenemedi. Yenileyin.'):'…'}</p>:
        !matches.length?<p role="status">{t('No matching categories','لا توجد تصنيفات مطابقة','Eşleşen kategori yok')}</p>:
        <ul className="grid gap-4">{matches.map(c=>{
          const Icon=icons[c.icon??'certificate'];
          return <li key={c.id} className="project-tools border-t border-line pt-4">
            <Icon className="text-accent" aria-hidden/>
            <div className="flex-1 basis-52 break-words">
              <strong>{c.label[lang]}</strong>
              {!c.visible&&<small> · {t('Hidden','مخفي','Gizli')}</small>}
              <p className="text-sm break-all"><bdi>{c.slug}</bdi> · ID <bdi>{c.id}</bdi></p>
            </div>
            <div className="grid text-sm sm:basis-48">
              <span>{ordinary} · {c.ordinary}</span><span>{gallery} · {c.photos}</span>
              <span>{t('Order','الترتيب','Sıra')} · {c.position}</span>
            </div>
            <button className="action" onClick={()=>{setNotice('');setEditor(c);}}>{t('Edit','تعديل','Düzenle')}</button>
            <button className="action remove" onClick={()=>setRemoving(c)}>{c.photos+c.ordinary?t('Review links','مراجعة الارتباطات','Bağlantıları incele'):t('Delete','حذف','Sil')}</button>
          </li>;
        })}</ul>}
    </section>
  </>;
}
