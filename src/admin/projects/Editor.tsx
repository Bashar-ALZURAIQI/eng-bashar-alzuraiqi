import { Visibility } from '../Visibility';
import { FieldLabel } from '../../forms/FieldLabel';
import { useValidation } from '../../forms/validation';
import { initialSlug, validate, write } from './save';
import { Media } from './Media';
import { Details } from './Details';
import { type FormEvent, useEffect, useState } from 'react';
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
  const [invalidImage,setInvalidImage]=useState<string>();
  const [checking,setChecking]=useState(false);
  const [busy,setBusy]=useState(false);
  const [saved,setSaved]=useState(false);
  const [error,setError]=useState('');
  const [manual,setManual]=useState(!!original);
  const [taken,setTaken]=useState<string>();
  const duplicate=row.slug===taken||data.rows.some(r=>r.id!==row.id&&r.slug===row.slug);
  const issues=validate(row,duplicate,original);
  if(invalidImage!==undefined)issues[invalidImage]='image';
  const v=useValidation(issues);
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    setError('');
    if(busy||checking||saved||!v.check(event.currentTarget,setTab))return;
    const form=event.currentTarget;
    if(!confirm(row.visible?t('Save this project? Visible content, links and uploaded images will be public.',
      'حفظ المشروع؟ سيُنشر المحتوى الظاهر والروابط والصور المرفوعة للعامة.',
      'Proje kaydedilsin mi? Görünür içerik, bağlantılar ve yüklenen görseller herkese açık olacak.')
      :t('Save as hidden? Uploaded images remain public by URL.',
        'حفظ المشروع كمخفي؟ تظل الصور المرفوعة متاحة عبر روابطها العامة.',
        'Gizli olarak kaydedilsin mi? Yüklenen görseller bağlantıyla herkese açık kalır.')))return;
    setBusy(true);
    try{
      await write(original??null,row,files);
      setSaved(true);
    }catch(e){
      const code=(e as {code?:string}).code;
      if(code==='23505'){
        setTaken(row.slug);
        requestAnimationFrame(()=>{
          const slug=form.querySelector<HTMLInputElement>('[name=slug]');
          slug?.focus({preventScroll:true});
          slug?.scrollIntoView({block:'center',behavior:'instant'});
        });
        return;
      }
      setError(code==='40001'?t('Changed elsewhere. Reload before editing.','تغيّر المشروع. أعد تحميل الصفحة.','Proje değişti. Sayfayı yenileyin.'):
        t('Save unconfirmed. Check the list before retrying.','لم يتأكد الحفظ. تحقق من القائمة قبل إعادة المحاولة.','Kayıt doğrulanamadı. Listeyi kontrol edin.'));
    }finally{setBusy(false);}
  }
  const dirty=!saved&&JSON.stringify(row)!==JSON.stringify(start);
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
  const locale={lang:tab,dir:tab==='ar'?'rtl':'ltr'};
  if(saved)return <section className="desk-box grid gap-4">
    <p role="status">{t('Project saved','تم حفظ المشروع','Proje kaydedildi')} · {row.visible?t('Visible','ظاهر','Görünür'):t('Hidden','مخفي','Gizli')}</p>
    <a className="action" href={root}>{t('Projects','المشاريع','Projeler')}</a>
    <a className="action" href={root+'/'+encodeURIComponent(row.id)+'/edit'}>{t('Edit','تعديل','Düzenle')}</a>
  </section>;
  return <form noValidate className="project-form" onSubmit={submit}>
    <div className="project-tools">
      <h1 className="flex-1">{original?t('Edit project','تعديل المشروع','Projeyi düzenle'):t('Add project','إضافة مشروع','Proje ekle')}</h1>
      <a className="action" href={root}>{t('Cancel','إلغاء','İptal')}</a>
    </div>
    <fieldset disabled={checking||busy} className="profile-editor">
      <div className="project-tools project-tabs">
        {languages.map(l=><button key={l} type="button" className="action" aria-pressed={l===tab} onClick={()=>setTab(l)}>{l.toUpperCase()}{v.count(l)}</button>)}
      </div>
      <section className="desk-box profile-editor">
        <h2>{t('Basic information','المعلومات الأساسية','Temel bilgiler')}</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <label><FieldLabel>{labels.title}</FieldLabel>
            <input {...locale} required {...v.props('title.'+tab)} name="title" value={row.title[tab]} onChange={e=>setRow({...row,slug:!manual&&tab==='en'?initialSlug(e.target.value):row.slug,title:{...row.title,[tab]:e.target.value}})}/>{v.note('title.'+tab)}
          </label>
          <label><FieldLabel>{t('URL slug','مسار الرابط','URL kısa adı')}</FieldLabel>
            <input required dir="ltr" {...v.props('slug')} name="slug" pattern="[a-z0-9]+(-[a-z0-9]+)*" value={row.slug} placeholder="temporary-test-project" onChange={e=>{setManual(true);setTaken(undefined);setRow({...row,slug:e.target.value});}}/>{v.note('slug')}
            <small>{t('Short path only, without the full URL.','اكتب مسارًا قصيرًا دون الرابط الكامل.','Yalnızca kısa yolu girin, tam adresi girmeyin.')}</small>
            <bdi dir="ltr" className="text-sm break-all">/projects/{row.slug||'temporary-test-project'}</bdi>
          </label>
          <label className="sm:col-span-2"><FieldLabel>{labels.summary}</FieldLabel>
            <textarea required {...locale} rows={2} {...v.props('summary.'+tab)} name="summary" value={row.summary[tab]} onChange={e=>setRow({...row,summary:{...row.summary,[tab]:e.target.value}})}/>{v.note('summary.'+tab)}
          </label>
          <label><FieldLabel>{t('Category','التصنيف','Kategori')}</FieldLabel>
            <select required {...v.props('category')} name="category" value={row.category} onChange={e=>setRow({...row,category:e.target.value})}>
              <option value="">—</option>
              {data.categories.filter(c=>c.visible||c.id===original?.category).map(c=><option key={c.id} value={c.id}>{c.label[lang]}</option>)}
            </select>{v.note('category')}
          </label>
          <label><FieldLabel>{t('Year','السنة','Yıl')}</FieldLabel><input {...v.props('year')} name="year" required pattern="[0-9]{4}" value={row.year} onChange={e=>setRow({...row,year:e.target.value})}/>{v.note('year')}</label>
          <label><FieldLabel>{t('Display order','ترتيب العرض','Sıralama')}</FieldLabel><input {...v.props('position')} name="position" type="number" required min="0" max="2147483647" value={Number.isNaN(row.position)?'':row.position} onChange={e=>setRow({...row,position:e.target.valueAsNumber})}/>{v.note('position')}</label>
          <Visibility value={row.visible} onChange={visible=>setRow({...row,visible})}/>
        </div>
        {original&&row.slug!==original.slug&&<p role="alert">{t('The public URL will change.','سيتغيّر الرابط العام.','Herkese açık adres değişecek.')}</p>}
        <div className="project-tools">
          {([['featured',t('Featured','مميز','Öne çıkan')],['isDemo',t('Demo','تجريبي','Demo')]] as const).map(([key,label])=>
            <label key={key}><input type="checkbox" name={key} checked={row[key]} onChange={e=>setRow({...row,[key]:e.target.checked})}/>{label}</label>)}
        </div>
      </section>
      <Media invalid={invalidImage} setInvalid={setInvalidImage} v={v} row={row} files={files} change={setRow} checking={setChecking}/>
      <section className="desk-box profile-editor sm:grid-cols-2">
        <h2 className="sm:col-span-2">{t('Project details','تفاصيل المشروع','Proje ayrıntıları')}</h2>
        {Object.entries(labels).slice(2).map(([key,label])=>{
          const field=key as keyof typeof labels;
          return <label key={field}><FieldLabel optional={field!=='description'&&!Object.values(row[field]??{}).some(x=>x.trim())}>{label}</FieldLabel>
            <textarea {...locale} {...v.props(field+'.'+tab)} required={field==='description'||Object.values(row[field]??{}).some(x=>x.trim())} name={field} rows={4}
              value={row[field]?.[tab]??''} onChange={e=>setRow({...row,[field]:{...row[field]??blank(),[tab]:e.target.value}})}/>
            {v.note(field+'.'+tab)}
          </label>;
        })}
      </section>
      <Details v={v} row={row} change={setRow} tab={tab}/>
      {error&&<p role="alert">{error}</p>}
      <div className="project-tools">
        <button className="action visit" type="submit" disabled={!!original&&!dirty}>{busy?'…':t('Save project','حفظ المشروع','Projeyi kaydet')}</button>
        <a className="action" href={root}>{t('Cancel','إلغاء','İptal')}</a>
      </div>
    </fieldset>
  </form>;
}
