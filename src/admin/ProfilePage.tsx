import { useState } from 'react';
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
  return <Shell title={title}>
    <h1>{title}</h1>
    <section className="desk-box profile-editor">
      <h2>{t('Personal details','البيانات الشخصية','Kişisel bilgiler')}</h2>
      <div className="flex gap-2" role="group" aria-label={t('Content language','لغة المحتوى','İçerik dili')}>
        {languages.map(code=><button type="button" className="action" key={code}
          aria-pressed={code===tab} onClick={()=>setTab(code)}>{code.toUpperCase()}</button>)}
      </div>
    </section>
  </Shell>;
}
