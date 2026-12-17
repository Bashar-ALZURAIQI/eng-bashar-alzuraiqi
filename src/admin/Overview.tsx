import { useEffect, useState, type ReactNode } from 'react';
import { Award, CheckCircle2, Code2, ExternalLink, FolderKanban, Images, Mail, RefreshCw, ShieldCheck, Type, User } from 'lucide-react';
import { useLanguage } from '../providers/LanguageContext';
import { useCopy } from './useCopy';
import { overviewData } from './overviewData';
import { Shell } from './Shell';
import './overview.css';

export function Overview({ exit }: { exit: ReactNode }) {
  const { lang } = useLanguage();
  const t = useCopy();
  const [revision,setRevision] = useState(0);
  const [data,setData] = useState<Awaited<ReturnType<typeof overviewData>> | 'error' | null>(null);
  useEffect(()=>{
    const controller = new AbortController();
    const timer = window.setTimeout(()=>controller.abort(),15000);
    let active = true;
    overviewData(controller.signal).then(result=>{
      if (active) setData(result);
    }).catch(()=>{
      if (active) setData('error');
    }).finally(()=>clearTimeout(timer));
    return ()=>{ active=false; clearTimeout(timer); controller.abort(); };
  },[revision]);

  const security = t('Security settings','إعدادات الأمان','Güvenlik ayarları');
  const projects = t('Projects','المشاريع','Projeler');
  const achievements = t('Achievements','الإنجازات','Başarılar');
  const refresh = t('Refresh data','تحديث البيانات','Verileri yenile');
  const ready = data && data !== 'error' ? data : null;
  const counts = [
    [FolderKanban, projects, ready?.projects.count],
    [Award, achievements, ready?.achievements.count],
    [Award, t('Background','التعليم والخبرات','Eğitim ve deneyim'), ready?.background],
    [Images,t('Gallery entries','سجلات المعرض','Galeri kayıtları'), ready?.photos],
    [Award,t('My Journey','رحلتي','Yolculuğum'),ready?.journey],
    [Code2,t('Skills','المهارات','Beceriler'), ready?.skills],
    [Mail,t('Contact subjects','مواضيع التواصل','İletişim konuları'), ready?.subjects],
    [Mail,t('Contact channels','قنوات التواصل','İletişim kanalları'), ready?.contact?.channels],
    [Mail,t('Social links','الروابط الاجتماعية','Sosyal bağlantılar'), ready?.contact?.socials],
    [Mail,t('Public contact items','عناصر التواصل العامة','Herkese açık iletişim öğeleri'), ready?.contact?.public],
    [Mail,t('Private contact items','عناصر التواصل الخاصة','Özel iletişim öğeleri'), ready?.contact?.private],
    [Type,t('Website texts','نصوص الموقع','Site metinleri'), ready?.texts],
  ] as const;

  return <Shell>
    <section className="desk-box welcome">
      <div className="eyebrow"><ShieldCheck size={16}/>{t('Owner dashboard','لوحة المالك','Yönetim paneli')}</div>
      <h1>{t('Welcome back, Bashar','أهلًا بعودتك، بشار','Tekrar hoş geldin, Bashar')}</h1>
      <p>{t('Review your portfolio content and account security.','راجع محتوى موقعك وأمان حسابك.','Portfolyo içeriğini ve hesap güvenliğini incele.')}</p>
      <div className="flex flex-wrap gap-3 mt-5">
        <a className="action visit" href="/"><ExternalLink/>{t('Visit website','زيارة الموقع','Siteye git')}</a>
        <a className="action" href="/admin/security"><ShieldCheck/>{security}</a>
      </div>
    </section>
    <section>
      <div className="flex items-center justify-between gap-2 mb-3">
        <h2>{t('Visible content','المحتوى الظاهر','Görünür içerik')}</h2>
        <button className="action" disabled={!data} onClick={()=>{setData(null);setRevision(v=>v+1);}}>
          <RefreshCw className={!data?'motion-safe:animate-spin':''}/>{refresh}
        </button>
      </div>
      {!ready ? <p role="status" className="desk-box">{data==='error'
        ? t('Could not load content. Try refreshing.','تعذر تحميل المحتوى. حاول التحديث.','İçerik yüklenemedi. Yenilemeyi dene.')
        : t('Loading content…','جارٍ تحميل المحتوى…','İçerik yükleniyor…')}</p>
      : <dl className="desk-stats">{counts.map(([Icon,label,count])=>
        <div className="desk-box" key={label}><dt><Icon/>{label}</dt><dd>{count?.toLocaleString(lang)}</dd></div>)}</dl>}
    </section>
    <div className="desk-columns">
      <section className="desk-box">
        <h2>{t('Quick actions','إجراءات سريعة','Hızlı işlemler')}</h2>
        <div className="grid sm:grid-cols-2 gap-2 mt-3">
          <a className="action" href="/admin/projects/new"><FolderKanban/>{t('Add project','إضافة مشروع','Proje ekle')}</a>
          <a className="action" href="/admin/achievements/new"><Award/>{t('Add achievement','إضافة إنجاز','Başarı ekle')}</a>
          <a className="action" href="/admin/achievements/gallery/new"><Images/>{t('Add photo','إضافة صورة','Fotoğraf ekle')}</a>
          <a className="action" href="/admin/profile"><User/>{t('Edit profile','تعديل الملف','Profili düzenle')}</a>
          <a className="action" href="/admin/contact"><Mail/>{t('Edit contact','تعديل التواصل','İletişimi düzenle')}</a>
          <a className="action" href="/admin/website-texts"><Type/>{t('Edit website texts','تعديل نصوص الموقع','Site metinlerini düzenle')}</a>
          <a className="action" href="/admin/security"><ShieldCheck/>{security}</a>
        </div>
      </section>
      <section className="desk-box">
        <h2>{t('Account security','أمان الحساب','Hesap güvenliği')}</h2>
        <ul className="my-4 grid gap-3">{[
          t('Owner session active','جلسة المالك نشطة','Sahip oturumu etkin'),
          t('MFA verified','تم التحقق بعاملين','MFA doğrulandı'),
          t('Password recovery available','استعادة كلمة المرور متاحة','Parola kurtarma mevcut'),
        ].map(label=><li className="eyebrow" key={label}><CheckCircle2 size={17}/>{label}</li>)}</ul>
        <div className="desk-exit">{exit}</div>
      </section>
    </div>
    <div className="desk-columns">
      {ready && <section className="desk-box">
        <h2>{t('Content preview','معاينة المحتوى','İçerik önizlemesi')}</h2>
        {([['projects',projects],['achievements',achievements]] as const).map(([key,label])=>
          <div key={key} className="mt-4">
            <a className="eyebrow" href={'/'+key}>{label}<ExternalLink size={15}/></a>
            {!ready[key].data.length && <p>{t('No visible items','لا توجد عناصر ظاهرة','Görünür öğe yok')}</p>}
            {ready[key].data.map(item=><div key={item.id} className="desk-row">
              {item.title[lang]}{item.isDemo && <small>{t('Demo','تجريبي','Demo')}</small>}
            </div>)}
          </div>)}
      </section>}
      <section className="desk-box">
        <h2>{t('Platform status','حالة المنصة','Platform durumu')}</h2>
        <div className="desk-row">Supabase <strong>{ready?t('Connected','متصل','Bağlı'):data?t('Read failed','فشلت القراءة','Okuma hatası'):'…'}</strong></div>
        <div className="desk-row">{t('Languages','اللغات','Diller')}<bdi>EN · AR · TR</bdi></div>
        <div className="desk-row">{t('Themes','المظاهر','Temalar')}<span>3</span></div>
      </section>
    </div>
  </Shell>;
}
