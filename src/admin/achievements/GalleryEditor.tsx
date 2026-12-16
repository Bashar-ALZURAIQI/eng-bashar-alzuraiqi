import { saveAlbum } from './gallerySave';
import { AlbumImages } from './AlbumImages';
import { type FormEvent, useEffect, useState } from 'react';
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
  const [busy,setBusy]=useState(false);
  const [saved,setSaved]=useState(false);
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
  const [progress,setProgress]=useState(0);
  const [error,setError]=useState('');
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    if(busy||saved||checking||!v.check(e.currentTarget,setTab))return;
    const upload=photos.some(p=>p.file);
    const message=upload?t('Approve PUBLIC upload of all selected images? Anyone with a link can access them even when the entry is hidden. Only upload images you have permission to share.',
      'هل توافق على رفع الصور المحددة للعامة؟ من يملك الرابط يستطيع الوصول إليها حتى عند إخفاء السجل. ارفع فقط ما لديك إذن بمشاركته.',
      'Seçili tüm görseller herkese açık yüklensin mi? Kayıt gizlense bile bağlantıyı bilenler erişebilir. Yalnızca paylaşma izniniz olan görselleri yükleyin.'):
      t('Save changes?','حفظ التغييرات؟','Değişiklikler kaydedilsin mi?');
    const detached=frames(start).some(p=>!photos.some(next=>next.src===p.src));
    const publish=row.visible&&!original?.visible?t(' Publish this entry?',' نشر هذا السجل؟',' Bu kayıt yayımlansın mı?'):'';
    if(!confirm(message+publish+(detached?t(' Removed photos will be detached. Stored files remain public.',
      ' ستُفصل الصور المحذوفة وتبقى ملفاتها عامة.',' Kaldırılan görsellerin dosyaları herkese açık kalır.'):'')))return;
    setBusy(true);setError('');
    let index=0;
    try{
      await saveAlbum(original??null,row,photos,n=>{index=n;setProgress(n);});
      setSaved(true);
    }catch(err){
      setError(index?t('Upload failed for image ','تعذر رفع الصورة رقم ','Görsel yüklenemedi: ')+index+' · '+photos[index-1].file?.name:
        (err as {code?:string}).code==='23505'?t('Record already exists. Check the list before retrying.','السجل موجود. تحقق من القائمة قبل إعادة المحاولة.','Kayıt zaten var. Listeyi kontrol edin.'):
        (err as {code?:string}).code==='40001'?t('Changed elsewhere. Reload before editing.','تغيّر السجل. أعد تحميل الصفحة قبل التعديل.','Kayıt değişti. Yenileyin.'):
        t('Save unconfirmed. Check the list in another tab before retrying.','لم يتأكد الحفظ. تحقق من القائمة في تبويب آخر قبل المحاولة.','Kayıt doğrulanamadı. Tekrar denemeden önce listeyi başka sekmede kontrol edin.'));
    }finally{setBusy(false);setProgress(0);}
  }
  if(saved)return <section className="desk-box grid gap-4">
    <p role="status">{t('Gallery entry saved','تم حفظ سجل المعرض','Galeri kaydı kaydedildi')}</p>
    <a className="action" href={galleryRoot}>{t('Photo gallery','معرض الصور','Fotoğraf galerisi')}</a>
    <a className="action" href={galleryRoot+'/'+encodeURIComponent(row.id)+'/edit'}>{t('Edit','تعديل','Düzenle')}</a>
  </section>;
  return <form className="project-form" noValidate onSubmit={submit}>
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
      <section className="desk-box profile-editor">
        <label><input name="visible" type="checkbox" checked={row.visible} onChange={e=>setRow({...row,visible:e.target.checked})}/>
          {t('Show on the public website','إظهار في الموقع العام','Sitede göster')}</label>
        <p>{t('Hiding removes the entry from the site. Uploaded images remain public by URL. Downloads and cached copies may persist.',
          'الإخفاء يزيل السجل من الموقع. الصور المرفوعة تبقى عامة عبر روابطها وقد تبقى النسخ المحمّلة والمخزنة.',
          'Gizleme kaydı siteden kaldırır. Yüklenen görseller bağlantıyla herkese açıktır. İndirilen ve önbellekteki kopyalar kalabilir.')}</p>
      </section>
      <AlbumImages photos={photos} change={setPhotos} tab={tab} v={v} checking={setChecking} invalid={invalid} reject={reason=>{
        setInvalid(reason);v.setLive(reason?{images:reason==='repeat'?'repeat':'image'}:{});
      }}/>
      {error&&<p role="alert" className="break-all">{error}</p>}
      {busy&&<p role="status">{progress?t('Uploading image','رفع الصورة','Görsel yükleniyor')+' '+progress+' / '+photos.length:t('Saving…','جارٍ الحفظ…','Kaydediliyor…')}</p>}
      <button className="action visit" type="submit">{t('Save entry','حفظ السجل','Kaydı kaydet')}</button>
    </fieldset>
  </form>;
}
