import { readProfile, translated, type Editable } from './profileData';
import portrait from '@/assets/portrait.png';
import { useEffect, useState } from 'react';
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
  const [failed,setFailed] = useState(false);
  useEffect(()=>{
    let active=true;
    readProfile().then(row=>{if(active) setDraft(row);}).catch(()=>{if(active) setFailed(true);});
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
    <section className="desk-box profile-editor">
      <h2>{t('Personal details','البيانات الشخصية','Kişisel bilgiler')}</h2>
      <img className="w-32 h-32 object-contain rounded-xl" src={draft.portraitUrl==='bundled:portrait'?portrait:draft.portraitUrl} alt={draft.name}/>
      <div className="grid gap-4 sm:grid-cols-2">
        {(['name','shortName'] as const).map(key=><label key={key}>{labels[key]}
          <input required name={key} dir="auto" value={draft[key]}
            onChange={e=>setDraft({...draft,[key]:e.target.value})}/>
        </label>)}
      </div>
      <div className="flex gap-2" role="group" aria-label={t('Content language','لغة المحتوى','İçerik dili')}>
        {languages.map(code=><button type="button" className="action" key={code}
          aria-pressed={code===tab} onClick={()=>setTab(code)}>{code.toUpperCase()}</button>)}
      </div>
      {translated.map(key=><label key={key}>{labels[key]} · {tab.toUpperCase()}
        <textarea required name={key} lang={tab} dir={tab==='ar'?'rtl':'ltr'}
          rows={key==='aboutExtended'?6:key==='about'?4:2} value={draft[key][tab]}
          onChange={e=>setDraft({...draft,[key]:{...draft[key],[tab]:e.target.value}})}/>
      </label>)}
      <h2>{t('Interests','الاهتمامات','İlgi alanları')}</h2>
      <p>{t('Saved only. Not displayed on the site.','تُحفظ دون عرضها في الموقع.','Kaydedilir, sitede gösterilmez.')}</p>
      {draft.interests?.map((interest,i)=><div key={i} className="flex items-end gap-2">
        <label className="flex-1">{t('Interest','اهتمام','İlgi alanı')} {i+1} · {tab.toUpperCase()}
          <input required lang={tab} dir={tab==='ar'?'rtl':'ltr'} value={interest[tab]}
            onChange={e=>setDraft({...draft,interests:draft.interests!.map((v,j)=>i===j?{...v,[tab]:e.target.value}:v)})}/>
        </label>
        <button type="button" className="action" onClick={()=>setDraft({...draft,interests:draft.interests!.filter((_,j)=>i!==j)})}>
          {t('Remove','إزالة','Kaldır')}
        </button>
      </div>)}
      <button type="button" className="action justify-self-start" onClick={()=>setDraft({...draft,interests:[...draft.interests??[],{en:'',ar:'',tr:''}]})}>
        {t('Add interest','إضافة اهتمام','İlgi alanı ekle')}
      </button>
    </section>
  </Shell>;
}
