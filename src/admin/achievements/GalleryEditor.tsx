import { AlbumImages } from './AlbumImages';
import { useEffect, useState } from 'react';
import { languages, type Language } from '../../content/i18n';
import { FieldLabel } from '../../forms/FieldLabel';
import { positionIssue, translations, useValidation, type Issues } from '../../forms/validation';
import { useLanguage } from '../../providers/LanguageContext';
import { useCopy } from '../useCopy';
import { blank } from './save';
import { frames, galleryRoot, type Album, type Library } from './galleryData';

function initial(data:Library):Album{
  return {
    id:crypto.randomUUID(),gallery:true,visible:false,isDemo:true,kind:'',
    position:Math.max(-1,...data.albums.map(a=>a.position))+1,
    title:blank(),description:blank(),issuer:null,location:null,event:null,issueDate:null,year:null,
    people:null,roles:null,image:'',achievement_images:[],
  };
}

export function GalleryEditor({data,original}:{data:Library;original?:Album}){
  const t=useCopy();
  const {lang}=useLanguage();
  const [tab,setTab]=useState<Language>(lang);
  const [start]=useState(()=>original??initial(data));
  const [row,setRow]=useState(start);
  const [photos,setPhotos]=useState(()=>frames(start));
  const [checking,setChecking]=useState(false);
  const [invalid,setInvalid]=useState<string>();
  const [busy]=useState(false);
  const [saved]=useState(false);
  const labels={
    title:t('Title','العنوان','Başlık'),
    description:t('Description','الوصف','Açıklama'),
    event:t('Event or occasion','الحدث أو المناسبة','Etkinlik'),
    issuer:t('Organization','المؤسسة','Kurum'),
    location:t('Location','المكان','Yer'),
    issueDate:t('Event date','تاريخ الحدث','Etkinlik tarihi'),
  };
  const fields=Object.keys(labels) as (keyof typeof labels)[];
  const issues:Issues={position:positionIssue(row.position)};
  for(const key of fields)translations(issues,key,row[key],key!=='title');
  if(!row.kind)issues.kind='category';
  if(row.year&&!/^\d{4}$/.test(row.year))issues.year='year';
  row.people?.forEach((name,i)=>{
    if(!name.trim())issues['person'+i]='required';
    translations(issues,'role'+i,row.roles?.[i]??null,true);
  });
  if(!photos.length)issues.images='cover';
  if(invalid)issues.images=invalid==='repeat'?'repeat':'image';
  photos.forEach((p,i)=>{
    translations(issues,'caption'+i,p.caption,true);
    translations(issues,'alt'+i,p.alt,true);
  });
  const v=useValidation(issues);
  const dirty=!saved&&(JSON.stringify(row)!==JSON.stringify(start)||JSON.stringify(photos)!==JSON.stringify(frames(start)));
  useEffect(()=>{
    if(!dirty)return;
    const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=true;};
    window.addEventListener('beforeunload',warn);
    return ()=>window.removeEventListener('beforeunload',warn);
  },[dirty]);
  const locale={lang:tab,dir:tab==='ar'?'rtl':'ltr'};
  const optional=(value:typeof row.event)=>!languages.some(l=>value?.[l].trim());
  const people=row.people??[];
  const roles=people.map((_,i)=>row.roles?.[i]??null);
  return <form className="project-form" noValidate onSubmit={e=>{e.preventDefault();v.check(e.currentTarget,setTab);}}>
    <div className="project-tools">
      <h1 className="flex-1">{original?t('Edit gallery entry','تعديل سجل المعرض','Galeri kaydını düzenle'):t('Add gallery entry','إضافة سجل للمعرض','Galeri kaydı ekle')}</h1>
      <a href={galleryRoot} className="action">{t('Cancel','إلغاء','İptal')}</a>
    </div>
    <fieldset disabled={busy||checking} className="profile-editor">
      <div className="project-tabs project-tools">
        {languages.map(l=><button type="button" className="action" aria-pressed={l===tab} key={l} onClick={()=>setTab(l)}>{l.toUpperCase()}{v.count(l)}</button>)}
      </div>
      <section className="desk-box profile-editor">
        <div className="grid sm:grid-cols-2 gap-4">
          {fields.map(key=>{
            const required=key==='title'||!optional(row[key]);
            const Input=key==='description'?'textarea':'input';
            return <label key={key}><FieldLabel optional={!required}>{labels[key]}</FieldLabel>
              <Input {...locale} name={key} required={required} {...v.props(key+'.'+tab)} value={row[key]?.[tab]??''}
                onChange={e=>setRow({...row,[key]:{...blank(),...row[key],[tab]:e.target.value}})}/>{v.note(key+'.'+tab)}
            </label>;
          })}
          <label><FieldLabel>{t('Category','التصنيف','Kategori')}</FieldLabel>
            <select name="kind" required {...v.props('kind')} value={row.kind} onChange={e=>setRow({...row,kind:e.target.value})}>
              <option value="">—</option>
              {data.categories.filter(c=>c.visible||c.id===original?.kind).map(c=><option key={c.id} value={c.id}>{c.label[lang]}</option>)}
            </select>{v.note('kind')}
          </label>
          <label><FieldLabel optional>{t('Year','السنة','Yıl')}</FieldLabel>
            <input name="year" {...v.props('year')} value={row.year??''} onChange={e=>setRow({...row,year:e.target.value||null})}/>{v.note('year')}
          </label>
          <label><FieldLabel>{t('Display order','ترتيب العرض','Sıralama')}</FieldLabel>
            <input type="number" name="position" required min="0" {...v.props('position')} value={Number.isNaN(row.position)?'':row.position} onChange={e=>setRow({...row,position:e.target.valueAsNumber})}/>{v.note('position')}
          </label>
        </div>
        <label><input name="demo" type="checkbox" checked={row.isDemo} onChange={e=>setRow({...row,isDemo:e.target.checked})}/>{t('Demo','تجريبي','Demo')}</label>
      </section>
      <section className="desk-box profile-editor">
        <h2>{t('People','الأشخاص','Kişiler')}</h2>
        {people.map((name,i)=>{
          const role=roles[i];
          const key='role'+i+'.'+tab;
          return <div key={i} className="grid gap-3 sm:grid-cols-2">
            <label><FieldLabel>{t('Name','الاسم','Ad')}</FieldLabel>
              <input dir="auto" required name={'person'+i} {...v.props('person'+i)} value={name}
                onChange={e=>setRow({...row,people:people.map((x,j)=>j===i?e.target.value:x)})}/>{v.note('person'+i)}
            </label>
            <label><FieldLabel optional={optional(role)}>{t('Role','الصفة','Görev')}</FieldLabel>
              <input {...locale} name={'role'+i} required={!optional(role)} {...v.props(key)} value={role?.[tab]??''}
                onChange={e=>setRow({...row,roles:roles.map((x,j)=>j===i?{...blank(),...x,[tab]:e.target.value}:x)})}/>{v.note(key)}
            </label>
            <button className="action remove" type="button" onClick={()=>setRow({...row,people:people.filter((_,j)=>j!==i),roles:roles.filter((_,j)=>j!==i)})}>{t('Remove person','إزالة الشخص','Kişiyi kaldır')}</button>
          </div>;
        })}
        <button className="action justify-self-start" type="button" onClick={()=>setRow({...row,people:[...people,''],roles:[...roles,null]})}>{t('Add person','إضافة شخص','Kişi ekle')}</button>
      </section>
      <AlbumImages photos={photos} change={setPhotos} tab={tab} v={v} checking={setChecking} invalid={invalid} reject={reason=>{
        setInvalid(reason);v.setLive(reason?{images:reason==='repeat'?'repeat':'image'}:{});
      }}/>
      <button className="action visit" type="submit">{t('Check fields','فحص الحقول','Alanları denetle')}</button>
    </fieldset>
  </form>;
}
