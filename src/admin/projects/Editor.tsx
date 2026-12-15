import { validate, write } from './save';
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
  const [checking,setChecking]=useState(false);
  const [busy,setBusy]=useState(false);
  const [saved,setSaved]=useState(false);
  const [error,setError]=useState('');
  const messages={
    links:t('Use valid public HTTPS links and a GitHub repository URL.','استخدم روابط HTTPS عامة صالحة ورابط مستودع GitHub.','Geçerli HTTPS bağlantıları ve GitHub depo adresi kullanın.'),
    required:t('Complete required fields and cover.','أكمل الحقول المطلوبة والغلاف.','Zorunlu alanları ve kapağı tamamlayın.'),
    translations:t('Complete each included text in EN, AR and TR.','أكمل ترجمة كل نص مدخل باللغات الثلاث.','Girilen her metni üç dilde tamamlayın.'),
  };
  async function submit(event:FormEvent){
    event.preventDefault();
    if(busy||checking||saved||duplicate)return;
    const issue=validate(row,original);
    if(issue){setError(messages[issue]);return;}
    if(!confirm(t('Save this project? Visible content, links and uploaded images will be public.',
      'حفظ المشروع؟ سيُنشر المحتوى الظاهر والروابط والصور المرفوعة للعامة.',
      'Proje kaydedilsin mi? Görünür içerik, bağlantılar ve yüklenen görseller herkese açık olacak.')))return;
    setBusy(true);setError('');
    try{
      await write(original??null,row,files);
      setSaved(true);
    }catch(e){
      const code=(e as {code?:string}).code;
      setError(code==='40001'?t('Changed elsewhere. Reload before editing.','تغيّر المشروع. أعد تحميل الصفحة.','Proje değişti. Sayfayı yenileyin.'):
        code==='23505'?t('Slug in use','المسار مستخدم','Adres kullanımda'):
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
  const duplicate=data.rows.some(r=>r.id!==row.id&&r.slug===row.slug);
  const locale={lang:tab,dir:tab==='ar'?'rtl':'ltr'};
  if(saved)return <section className="desk-box grid gap-4">
    <p role="status">{t('Project saved','تم حفظ المشروع','Proje kaydedildi')}</p>
    <a className="action" href={root}>{t('Projects','المشاريع','Projeler')}</a>
    <a className="action" href={root+'/'+encodeURIComponent(row.id)+'/edit'}>{t('Edit','تعديل','Düzenle')}</a>
  </section>;
  return <form className="project-form" onSubmit={submit}>
    <div className="project-tools">
      <h1 className="flex-1">{original?t('Edit project','تعديل المشروع','Projeyi düzenle'):t('Add project','إضافة مشروع','Proje ekle')}</h1>
      <a className="action" href={root}>{t('Cancel','إلغاء','İptal')}</a>
    </div>
    <fieldset disabled={checking||busy} className="profile-editor">
      <div className="project-tools project-tabs">
        {languages.map(l=><button key={l} type="button" className="action" aria-pressed={l===tab} onClick={()=>setTab(l)}>{l.toUpperCase()}</button>)}
      </div>
      <section className="desk-box profile-editor">
        <h2>{t('Basic information','المعلومات الأساسية','Temel bilgiler')}</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <label>{labels.title} *
            <input {...locale} required name="title" value={row.title[tab]} onChange={e=>setRow({...row,title:{...row.title,[tab]:e.target.value}})}/>
          </label>
          <label>{t('URL slug','مسار الرابط','URL kısa adı')}
            <input required dir="ltr" name="slug" pattern="[a-z0-9]+(-[a-z0-9]+)*" value={row.slug} onChange={e=>setRow({...row,slug:e.target.value})}/>
          </label>
          <label className="sm:col-span-2">{labels.summary} *
            <textarea {...locale} rows={2} name="summary" value={row.summary[tab]} onChange={e=>setRow({...row,summary:{...row.summary,[tab]:e.target.value}})}/>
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
      <Media row={row} files={files} change={setRow} checking={setChecking}/>
      <section className="desk-box profile-editor sm:grid-cols-2">
        <h2 className="sm:col-span-2">{t('Project details','تفاصيل المشروع','Proje ayrıntıları')}</h2>
        {Object.entries(labels).slice(2).map(([key,label])=>{
          const field=key as keyof typeof labels;
          return <label key={field}>{label} {key==='description'?'*':''}
            <textarea {...locale} name={field} rows={4}
              value={row[field]?.[tab]??''} onChange={e=>setRow({...row,[field]:{...row[field]??blank(),[tab]:e.target.value}})}/>
          </label>;
        })}
      </section>
      <Details row={row} change={setRow} tab={tab}/>
      {error&&<p role="alert">{error}</p>}
      <div className="project-tools">
        <button className="action visit" type="submit" disabled={duplicate||!dirty}>{busy?'…':t('Save project','حفظ المشروع','Projeyi kaydet')}</button>
        <a className="action" href={root}>{t('Cancel','إلغاء','İptal')}</a>
      </div>
    </fieldset>
  </form>;
}
