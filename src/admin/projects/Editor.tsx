import { Media } from './Media';
import { Details } from './Details';
import { useEffect, useState } from 'react';
import { languages, type Language } from '../../content/i18n';
import { useLanguage } from '../../providers/LanguageContext';
import { useCopy } from '../useCopy';
import { root, type Catalog, type Row } from './data';

const blank=()=>({en:'',ar:'',tr:''});

function initial(data:Catalog):Row {
  return {
    id:crypto.randomUUID(),slug:'',category:'',year:'',position:Math.max(-1,...data.rows.map(r=>r.position))+1,
    title:blank(),summary:blank(),description:blank(),problem:null,solution:null,contributions:null,
    image:'',imageAlt:null,repoUrl:null,demoUrl:null,visible:true,isDemo:true,featured:false,project_items:[],
  };
}

export function Editor({data,original}:{data:Catalog;original?:Row}) {
  const t=useCopy();
  const {lang}=useLanguage();
  const [tab,setTab]=useState<Language>(lang);
  const [start]=useState(()=>original??initial(data));
  const [row,setRow]=useState(start);
  const [files]=useState(()=>new Map<string,File>());
  const [checking,setChecking]=useState(false);
  const dirty=JSON.stringify(row)!==JSON.stringify(start);
  useEffect(()=>{
    if(!dirty)return;
    function warn(e:BeforeUnloadEvent){e.preventDefault();e.returnValue=true;}
    window.addEventListener('beforeunload',warn);
    return ()=>window.removeEventListener('beforeunload',warn);
  },[dirty]);
  const labels={
    title:t('Title','العنوان','Başlık'),summary:t('Summary','الملخص','Özet'),
    description:t('Overview','نظرة عامة','Genel bakış'),problem:t('Problem','المشكلة','Sorun'),
    solution:t('Solution','الحل','Çözüm'),contributions:t('My contributions','مساهماتي','Katkılarım'),
  };
  const duplicate=data.rows.some(r=>r.id!==row.id&&r.slug===row.slug);
  const locale={lang:tab,dir:tab==='ar'?'rtl':'ltr'};
  return <form className="project-form" onSubmit={e=>e.preventDefault()}>
    <div className="project-tools">
      <h1 className="flex-1">{original?t('Edit project','تعديل المشروع','Projeyi düzenle'):t('Add project','إضافة مشروع','Proje ekle')}</h1>
      <a className="action" href={root}>{t('Cancel','إلغاء','İptal')}</a>
    </div>
    <fieldset disabled={checking} className="profile-editor">
      <section className="desk-box profile-editor">
        <h2>{t('Basic information','المعلومات الأساسية','Temel bilgiler')}</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <label>{t('URL slug','مسار الرابط','URL kısa adı')}
            <input required dir="ltr" name="slug" pattern="[a-z0-9]+(-[a-z0-9]+)*" value={row.slug} onChange={e=>setRow({...row,slug:e.target.value})}/>
          </label>
          <label>{t('Category','التصنيف','Kategori')}
            <select required name="category" value={row.category} onChange={e=>setRow({...row,category:e.target.value})}>
              <option value="">—</option>
              {data.categories.filter(c=>c.visible||c.id===original?.category).map(c=><option key={c.id} value={c.id}>{c.label[lang]}</option>)}
            </select>
          </label>
          <label>{t('Year','السنة','Yıl')}<input name="year" required pattern="[0-9]{4}" value={row.year} onChange={e=>setRow({...row,year:e.target.value})}/></label>
          <label>{t('Display order','ترتيب العرض','Sıralama')}<input name="position" type="number" required min="0" max="2147483647" value={row.position} onChange={e=>setRow({...row,position:Number(e.target.value)})}/></label>
        </div>
        {duplicate&&<p role="alert">{t('Slug already used','المسار مستخدم','Bu adres kullanımda')}</p>}
        {original&&row.slug!==original.slug&&<p role="alert">{t('The public URL will change.','سيتغيّر الرابط العام.','Herkese açık adres değişecek.')}</p>}
        <div className="project-tools">
          {([['featured',t('Featured','مميز','Öne çıkan')],['isDemo',t('Demo','تجريبي','Demo')]] as const).map(([key,label])=>
            <label key={key}><input type="checkbox" name={key} checked={row[key]} onChange={e=>setRow({...row,[key]:e.target.checked})}/>{label}</label>)}
        </div>
      </section>
      <div className="project-tools project-tabs">
        {languages.map(l=><button key={l} type="button" className="action" aria-pressed={l===tab} onClick={()=>setTab(l)}>{l.toUpperCase()}</button>)}
      </div>
      <section className="desk-box profile-editor sm:grid-cols-2">
        {Object.entries(labels).map(([key,label])=>{
          const field=key as keyof typeof labels;
          return <label key={field}>{label} {['title','summary','description'].includes(key)?'*':''}
            <textarea {...locale} name={field} rows={field==='title'?1:field==='description'?5:2}
              value={row[field]?.[tab]??''} onChange={e=>setRow({...row,[field]:{...row[field]??blank(),[tab]:e.target.value}})}/>
          </label>;
        })}
      </section>
      <Media row={row} files={files} change={setRow} checking={setChecking}/>
      <Details row={row} change={setRow} tab={tab}/>
    </fieldset>
  </form>;
}
