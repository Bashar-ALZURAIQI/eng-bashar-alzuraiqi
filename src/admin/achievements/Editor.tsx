import { Visibility } from '../Visibility';
import { FieldLabel } from '../../forms/FieldLabel';
import { useValidation } from '../../forms/validation';
import { blank, managed, revoke, validate, write, type Slide } from './save';
import { Media } from './Media';
import { type FormEvent, useEffect, useState } from 'react';
import { languages, type Language } from '../../content/i18n';
import { useLanguage } from '../../providers/LanguageContext';
import { useCopy } from '../useCopy';
import { root, type Catalog, type Row } from './data';


function initial(data:Catalog):Row {
  return {
    id:crypto.randomUUID(),kind:'',year:'',position:Math.max(-1,...data.rows.map(r=>r.position))+1,
    title:blank(),issuer:blank(),description:blank(),issueDate:null,duration:null,
    credentialId:null,credentialUrl:null,verifyUrl:null,url:null,fileUrl:null,allowDownload:false,
    visible:true,isDemo:true,gallery:false,image:null,achievement_images:[],documents:[],
  };
}

function slides(row:Row):Slide[]{
  const list=[...row.achievement_images];
  if(!row.image)return list;
  const cover=list.find(p=>p.src===row.image&&p.visible);
  return [cover??{position:0,visible:true,src:row.image,caption:null},...list.filter(p=>p!==cover)];
}

export function Editor({data,original}:{data:Catalog;original?:Row}) {
  const t=useCopy();
  const {lang}=useLanguage();
  const [tab,setTab]=useState<Language>(lang);
  const [start]=useState(()=>original??initial(data));
  const [row,setRow]=useState(start);

  const [pictures,setPictures]=useState(()=>slides(start));
  const [pdf,setPdf]=useState<File>();
  const [remove,setRemove]=useState(false);
  const [invalid,setInvalid]=useState<Record<string,'image'|'pdf'>>({});
  const [checking,setChecking]=useState(false);
  const [busy,setBusy]=useState(false);
  const [saved,setSaved]=useState(false);
  const [error,setError]=useState('');
  const v=useValidation({...validate(row,pictures,pdf),...invalid});
  const path=managed(original);
  const removing=path&&!row.allowDownload&&remove;
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    setError('');
    if(busy||checking||saved||!v.check(event.currentTarget,setTab))return;
    const message=row.visible
      ?t('Save as visible? Public images and eligible fields can be viewed by anyone.',
        'حفظ كإنجاز ظاهر؟ يمكن للجميع عرض الصور العامة والحقول المؤهلة.','Görünür olarak kaydedilsin mi? Herkese açık görselleri ve uygun alanları herkes görebilir.')
      :t('Save as hidden? Public image and file links remain accessible.',
        'حفظ كإنجاز مخفي؟ تظل روابط الصور والملفات العامة متاحة.','Gizli olarak kaydedilsin mi? Herkese açık görsel ve dosya bağlantıları erişilebilir kalır.');
    if(!confirm(message+(pdf&&row.allowDownload?t(' Publish this PDF too?',' نشر ملف PDF أيضًا؟',' PDF de yayımlansın mı?'):'')
      +(removing?t(' Permanently delete the unshared public PDF?',' حذف الملف العام غير المشترك نهائيًا؟',' Paylaşılmayan PDF kalıcı olarak silinsin mi?'):'')))return;
    setBusy(true);
    try{
      await write(original??null,row,pictures,pdf);
      setSaved(true);
      if(removing&&!await revoke(path).catch(()=>false))setError(t('Public PDF removal unconfirmed. It may still be shared or accessible.',
        'لم يتأكد حذف الملف العام. قد يكون مشتركًا أو لا يزال متاحًا.','PDF silme doğrulanamadı. Dosya paylaşılmış veya erişilebilir olabilir.'));
    }catch(e){
      setError((e as {code?:string}).code==='40001'?t('Changed elsewhere. Reload before editing.','تغيّر السجل. أعد تحميل الصفحة.','Kayıt değişti. Sayfayı yenileyin.'):
        t('Save unconfirmed. Check the list before retrying.','لم يتأكد الحفظ. تحقق من القائمة قبل إعادة المحاولة.','Kayıt doğrulanamadı. Listeyi kontrol edin.'));
    }finally{setBusy(false);}
  }
  const dirty=busy||(!saved&&(!!pdf||JSON.stringify(row)!==JSON.stringify(start)||JSON.stringify(pictures)!==JSON.stringify(slides(start))));
  useEffect(()=>{
    if(!dirty)return;
    function warn(e:BeforeUnloadEvent){e.preventDefault();e.returnValue=true;}
    window.addEventListener('beforeunload',warn);
    return ()=>window.removeEventListener('beforeunload',warn);
  },[dirty]);

  const labels={
    title:t('Title','العنوان','Başlık'),issuer:t('Issuing institution','الجهة المانحة','Veren kurum'),
    description:t('Description','الوصف','Açıklama'),issueDate:t('Issue date','تاريخ الإصدار','Düzenleme tarihi'),
    duration:t('Duration','المدة','Süre'),
  };
  const links={
    credentialId:t('Credential ID for public display','معرّف الشهادة للعرض العام','Yayımlanacak belge numarası'),
    credentialUrl:t('Credential page at issuer','صفحة الشهادة لدى الجهة','Kurumdaki belge sayfası'),
    verifyUrl:t('Verification page, not proof of verification','رابط الفحص لا يعني توثيق الشهادة','Kontrol sayfası, doğrulama kanıtı değildir'),
    url:t('External public document','مستند عام خارجي','Harici herkese açık belge'),
  };
  // Empty visible categories remain assignable, even when absent from public filters.
  const selectable=data.categories.filter(c=>c.visible||c.id===original?.kind);
  const locale={lang:tab,dir:tab==='ar'?'rtl':'ltr'};
  const visibility=(visible:boolean)=>visible?t('Visible','ظاهر','Görünür'):t('Hidden','مخفي','Gizli');
  if(saved)return <section className="desk-box grid gap-4">
    <p role="status">{t('Achievement saved','تم حفظ الإنجاز','Başarı kaydedildi')} · {visibility(row.visible)}</p>
    {error&&<p role="alert">{error}</p>}
    {!busy&&<a className="action" href={root}>{t('Achievements','الإنجازات','Başarılar')}</a>}
    {row.visible&&data.categories.some(c=>c.id===row.kind&&c.visible)&&<a className="action" href={'/achievements?achievement='+encodeURIComponent(row.id)} target="_blank" rel="noopener noreferrer">{t('View','عرض','Görüntüle')}</a>}
  </section>;
  return <form noValidate className="project-form" onSubmit={submit}>
    <div className="project-tools">
      <h1 className="flex-1">{original?t('Edit achievement','تعديل الإنجاز','Başarıyı düzenle'):t('Add achievement','إضافة إنجاز','Başarı ekle')}</h1>
      <a className="action" href={root}>{t('Cancel','إلغاء','İptal')}</a>
    </div>
    <fieldset disabled={checking||busy} className="profile-editor">
      <div className="project-tools project-tabs">
        {languages.map(l=><button key={l} type="button" className="action" aria-pressed={l===tab} onClick={()=>setTab(l)}>{l.toUpperCase()}{v.count(l)}</button>)}
      </div>
      <section className="desk-box profile-editor">
        <h2>{t('Basic information','المعلومات الأساسية','Temel bilgiler')}</h2>
        <div className="grid sm:grid-cols-2 gap-4">

          {(Object.keys(labels) as (keyof typeof labels)[]).map(key=>{
            const optional=(key==='duration'||key==='issueDate')&&!Object.values(row[key]??{}).some(x=>x.trim());
            const Input=key==='description'?'textarea':'input';
            return <label key={key}><FieldLabel optional={optional}>{labels[key]}</FieldLabel>
              <Input {...locale} name={key} required={!optional} {...v.props(key+'.'+tab)} value={row[key]?.[tab]??''}
                onChange={e=>setRow({...row,[key]:{...blank(),...row[key],[tab]:e.target.value}})}/>{v.note(key+'.'+tab)}
            </label>;
          })}
          <label><FieldLabel>{t('Category','التصنيف','Kategori')}</FieldLabel>
            <select required {...v.props('kind')} name="kind" value={row.kind} onChange={e=>setRow({...row,kind:e.target.value})}>
              <option value="">—</option>
              {selectable.map(c=><option key={c.id} value={c.id}>{c.label[lang]}</option>)}
            </select>{v.note('kind')}
          </label>
          <label><FieldLabel>{t('Year','السنة','Yıl')}</FieldLabel><input {...v.props('year')} name="year" required pattern="[0-9]{4}" value={row.year} onChange={e=>setRow({...row,year:e.target.value})}/>{v.note('year')}</label>
          <label><FieldLabel>{t('Display order','ترتيب العرض','Sıralama')}</FieldLabel><input {...v.props('position')} name="position" type="number" required min="0" max="2147483647" value={Number.isNaN(row.position)?'':row.position} onChange={e=>setRow({...row,position:e.target.valueAsNumber})}/>{v.note('position')}</label>
          <Visibility value={row.visible} onChange={visible=>setRow({...row,visible})}/>
        </div>

        <label><input type="checkbox" checked={row.isDemo} onChange={e=>setRow({...row,isDemo:e.target.checked})}/>{t('Demo','تجريبي','Demo')}</label>
      </section>
      <section className="desk-box profile-editor">
        <h2>{t('Public credential information','بيانات الشهادة المتاحة للجميع','Herkese açık belge bilgileri')}</h2>
        {(Object.keys(links) as (keyof typeof links)[]).map(key=><label key={key}><FieldLabel optional>{links[key]}</FieldLabel>
          <input dir="ltr" name={key} {...v.props(key)} value={row[key]??''} onChange={e=>setRow({...row,[key]:e.target.value||null})}/>{v.note(key)}
        </label>)}
      </section>
      <Media {...{row,setRow,pictures,setPictures,pdf,setPdf,invalid,setInvalid,setChecking,v,tab}}/>
      {path&&!row.allowDownload&&<label><input name="revoke" type="checkbox" checked={remove} onChange={e=>setRemove(e.target.checked)}/>
        {t('Delete original public PDF permanently if unshared','حذف الملف العام الأصلي نهائيًا إن لم يكن مشتركًا','Paylaşılmıyorsa eski genel PDF dosyasını kalıcı olarak sil')}</label>}
      {error&&<p role="alert">{error}</p>}
      <button className="action visit" type="submit">{busy?'…':t('Save achievement','حفظ الإنجاز','Başarıyı kaydet')}</button>
    </fieldset>
  </form>;
}
