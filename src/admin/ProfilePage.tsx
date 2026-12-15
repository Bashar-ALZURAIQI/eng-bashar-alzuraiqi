import { FieldLabel } from '../forms/FieldLabel';
import { useValidation, translations, type Issues } from '../forms/validation';
import { validPhoto } from './photo';
import { saveProfile, readProfile, translated, type Editable } from './profileData';
import portrait from '@/assets/portrait.png';
import { useRef, type FormEvent, useEffect, useState } from 'react';
import { languages, type Language } from '../content/i18n';
import { useLanguage } from '../providers/LanguageContext';
import { Shell } from './Shell';
import { useCopy } from './useCopy';
import './profile.css';

export function ProfilePage() {
  const t = useCopy();
  const { lang } = useLanguage();
  const [tab,setTab] = useState<Language>(lang);
  const title = t('Profile','الملف الشخصي','Profil');
  const [draft,setDraft] = useState<Editable>();
  const [original,setOriginal] = useState<Editable>();
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState<'saved'|'error'>();
  const picker = useRef<HTMLInputElement>(null);
  const [photo,setPhoto] = useState<File>();
  const [preview,setPreview] = useState('');
  const [rejected,setRejected]=useState(false);
  const [checking,setChecking] = useState(false);
  useEffect(()=>{
    const url=photo ? URL.createObjectURL(photo) : '';
    setPreview(url);
    return ()=>{if(url) URL.revokeObjectURL(url);};
  },[photo]);
  async function choose(file: File) {
    setChecking(true);
    try {
      if (!await validPhoto(file)) {
        setRejected(true);
        return;
      }
      setRejected(false);
      setPhoto(file);
      setMessage(undefined);
    } catch { setRejected(true); }
    finally { setChecking(false); }
  }
  const dirty = !!photo || JSON.stringify(original)!==JSON.stringify(draft);
  useEffect(()=>{
    if (!dirty) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener('beforeunload',warn);
    return ()=>window.removeEventListener('beforeunload',warn);
  },[dirty]);

  const issues:Issues={};
  if(draft){
    for(const key of ['name','shortName'] as const)if(!draft[key].trim())issues[key]='required';
    for(const key of translated)translations(issues,key,draft[key]);
    draft.interests?.forEach((interest,i)=>translations(issues,'interest'+i,interest));
  }
  const v=useValidation(issues);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!original || !draft || !dirty || busy || checking) return;
    if(!v.check(event.currentTarget,setTab,rejected?{photo:'image'}:{}))return;
    setBusy(true);
    setMessage(undefined);
    try {
      const saved = await saveProfile(original,draft,photo);
      setPhoto(undefined);setRejected(false);
      setOriginal(saved);
      setDraft(saved);
      v.reset();
      setMessage('saved');
    } catch {
      setMessage('error');
    } finally { setBusy(false); }
  }
  const [failed,setFailed] = useState(false);
  useEffect(()=>{
    let active=true;
    readProfile().then(row=>{if(active) {setOriginal(row); setDraft(row);}}).catch(()=>{if(active) setFailed(true);});
    return ()=>{active=false;};
  },[]);
  const labels = {
    name:t('Full name','الاسم الكامل','Ad soyad'),
    shortName:t('Short name','الاسم المختصر','Kısa ad'),
    role:t('Professional role','الصفة المهنية','Mesleki unvan'),
    tagline:t('Tagline','العبارة التعريفية','Tanıtım cümlesi'),
    about:t('Short biography','نبذة قصيرة','Kısa biyografi'),
    aboutExtended:t('Extended biography','نبذة مفصلة','Ayrıntılı biyografi'),
  };
  if (!draft) return <Shell title={title}><p role="status">{failed
    ? t('Could not load profile. Reload to retry.','تعذر تحميل الملف. أعد تحميل الصفحة.','Profil yüklenemedi. Sayfayı yenile.')
    : t('Loading…','جارٍ التحميل…','Yükleniyor…')}</p></Shell>;
  return <Shell title={title}>
    <h1>{title}</h1>
    <form className="desk-box" noValidate onSubmit={save} onChange={()=>setMessage(undefined)}>
      <fieldset disabled={busy || checking} className="profile-editor">
        {checking && <p role="status">…</p>}
        <h2>{t('Personal details','البيانات الشخصية','Kişisel bilgiler')}</h2>
        <div className="flex flex-wrap items-center gap-4">
          <img className="w-32 h-32 object-contain rounded-xl" src={preview || (draft.portraitUrl==='bundled:portrait'?portrait:draft.portraitUrl)} alt={draft.name}/>
          <div className="grid gap-2 flex-1 min-w-[min(100%,14rem)]">
            <div className="flex gap-2 flex-wrap">
              <input hidden type="file" ref={picker} accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={e=>{
                  const selected=e.target.files?.[0];
                  e.target.value='';
                  if(selected) void choose(selected);
                }}/>
              <button type="button" className="action" aria-invalid={rejected||undefined} aria-describedby={rejected?'photo-error':undefined} onClick={()=>picker.current?.click()}>
                <FieldLabel optional>{t('Change photo','تغيير الصورة','Fotoğrafı değiştir')}</FieldLabel>
              </button>
              <button type="button" className="action" onClick={()=>{
                setPhoto(undefined);setRejected(false);
                setDraft({...draft,portraitUrl:'bundled:portrait'});
                setMessage(undefined);
              }}>{t('Restore original','استعادة الأصل','Orijinali geri yükle')}</button>
            </div>
            <p>JPEG · PNG · WebP · AVIF — 5 MiB</p>
            <p>{t('Saving makes the photo public.','عند الحفظ تصبح الصورة متاحة للعامة.','Kaydedilen fotoğraf herkese açık olur.')}</p>
            {rejected && <p id="photo-error" className="field-error" role="alert">{t('Choose a valid image up to 5 MiB.','اختر صورة صالحة بحجم لا يتجاوز 5 MiB.','En fazla 5 MiB geçerli bir görsel seç.')} <button className="underline" type="button" onClick={()=>setRejected(false)}>{t('Dismiss','تجاهل','Kapat')}</button></p>}
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {(['name','shortName'] as const).map(key=><label key={key}><FieldLabel>{labels[key]}</FieldLabel>
            <input {...v.props(key)} required name={key} dir="auto" value={draft[key]}
              onChange={e=>setDraft({...draft,[key]:e.target.value})}/>{v.note(key)}
          </label>)}
        </div>
        <div className="flex gap-2" role="group" aria-label={t('Content language','لغة المحتوى','İçerik dili')}>
          {languages.map(code=><button type="button" className="action" key={code}
            aria-pressed={code===tab} onClick={()=>setTab(code)}>{code.toUpperCase()}{v.count(code)}</button>)}
        </div>
        {translated.map(key=><label key={key}><FieldLabel>{labels[key]} · {tab.toUpperCase()}</FieldLabel>
          <textarea {...v.props(key+'.'+tab)} required name={key} lang={tab} dir={tab==='ar'?'rtl':'ltr'}
            rows={key==='aboutExtended'?6:key==='about'?4:2} value={draft[key][tab]}
            onChange={e=>setDraft({...draft,[key]:{...draft[key],[tab]:e.target.value}})}/>{v.note(key+'.'+tab)}
        </label>)}
        <h2>{t('Interests','الاهتمامات','İlgi alanları')}</h2>
        <p>{t('Saved only. Not displayed on the site.','تُحفظ دون عرضها في الموقع.','Kaydedilir, sitede gösterilmez.')}</p>
        {draft.interests?.map((interest,i,items)=><div key={i} className="flex items-end gap-2">
          <label className="flex-1"><FieldLabel>{t('Interest','اهتمام','İlgi alanı')} {i+1} · {tab.toUpperCase()}</FieldLabel>
            <input {...v.props('interest'+i+'.'+tab)} required lang={tab} dir={tab==='ar'?'rtl':'ltr'} value={interest[tab]}
              onChange={e=>setDraft({...draft,interests:items.map((v,j)=>i===j?{...v,[tab]:e.target.value}:v)})}/>{v.note('interest'+i+'.'+tab)}
          </label>
          <button type="button" className="action" onClick={()=>setDraft({...draft,interests:items.filter((_,j)=>i!==j)})}>
            {t('Remove','إزالة','Kaldır')}
          </button>
        </div>)}
        <button type="button" className="action justify-self-start" onClick={()=>setDraft({...draft,interests:[...(draft.interests??[]),{en:'',ar:'',tr:''}]})}>
          {t('Add interest','إضافة اهتمام','İlgi alanı ekle')}
        </button>
        <div className="flex flex-wrap gap-3">
          <button type="submit" className="action visit" disabled={!dirty || busy}>
            {busy?t('Saving…','جارٍ الحفظ…','Kaydediliyor…'):t('Save changes','حفظ التغييرات','Değişiklikleri kaydet')}
          </button>
          <button type="button" className="action" disabled={(!dirty&&!rejected) || busy} onClick={()=>{
            v.reset();
            setDraft(original);
            setPhoto(undefined);setRejected(false);
            setMessage(undefined);
          }}>{t('Cancel','إلغاء','İptal')}</button>
        </div>
        <p role="status">{message==='saved' && !dirty?t('Changes saved.','تم حفظ التغييرات.','Değişiklikler kaydedildi.')
          :message==='error'?t('Save not confirmed. Reload to check.','تعذر تأكيد الحفظ. أعد التحميل للتحقق.','Kayıt doğrulanamadı. Sayfayı yenile.')

          :dirty?t('Unsaved changes','تغييرات غير محفوظة','Kaydedilmemiş değişiklikler'):''}</p>
      </fieldset>
    </form>
  </Shell>;
}
