import { useEffect, useRef, useState } from 'react';
import type { Localized } from '../../content/i18n';
import { useLanguage } from '../../providers/LanguageContext';
import { client } from '../session';
import { BackgroundEditor } from './BackgroundEditor';
import { Shell } from '../Shell';
import { useCopy } from '../useCopy';

const sections = [
  ['education', 'Education', 'التعليم', 'Eğitim'],
  ['experience', 'Professional experience', 'الخبرة المهنية', 'Mesleki deneyim'],
  ['leadership', 'Leadership', 'القيادة', 'Liderlik'],
  ['volunteering', 'Volunteering', 'التطوع', 'Gönüllülük'],
] as const;

export type Section = typeof sections[number][0];
export type Entry = {
  id: string;
  section: Section;
  kind: string | null;
  title: Localized;
  place: Localized;
  description: Localized;
  period: string;
  position: number;
  visible: boolean;
  image: unknown;
  start_period?: string | null;
  end_period?: string | null;
  ongoing?: boolean;
  expected_end?: boolean;
  isDemo?: boolean;
  location?: Localized | null;
  specialization?: Localized | null;
  level?: Localized | null;
  responsibilities?: Localized | null;
  contributions?: Localized | null;
  website?: string | null;
  academic_result?: number | null;
  experience_type?: string | null;
};

export function Background() {
  const t = useCopy();
  const { lang } = useLanguage();
  const [section,setSection] = useState<Section>('education');
  const [filter,setFilter] = useState('all');
  const [search,setSearch] = useState('');
  const [revision,setRevision] = useState(0);
  const [rows,setRows] = useState<Entry[]>();
  const [failed,setFailed] = useState(false);
  const [editing,setEditing] = useState<Entry | 'new'>();
  const [preview,setPreview] = useState<Entry>();
  const dialog = useRef<HTMLDialogElement>(null);
  const title = t('Background','التعليم والخبرات','Eğitim ve deneyim');
  const visibility = t('Visibility','الظهور','Görünürlük');
  const shown = t('Visible','ظاهر','Görünür');
  const hidden = t('Hidden','مخفي','Gizli');

  useEffect(()=>{
    const abort = new AbortController();
    async function load() {
      try {
        if (!client) throw Error('Unavailable');
        const { data,error } = await client.from('background')
          .select('*')
          .in('section',sections.map(([key])=>key))
          .order('position').order('id').abortSignal(abort.signal);
        if (error) throw error;
        if (!abort.signal.aborted) setRows(data as Entry[]);
      } catch {
        if (!abort.signal.aborted) setFailed(true);
      }
    }
    void load();
    return ()=>abort.abort();
  },[revision]);

  function refresh() {
    setRows(undefined);
    setFailed(false);
    setRevision(value=>value+1);
  }

  function openPreview(row:Entry) {
    setPreview(row);
    dialog.current?.showModal();
  }

  const term = search.trim().toLocaleLowerCase(lang);
  const matches = rows?.filter(row=>{
    // Legacy activities already appear under leadership on the public About page.
    const group = row.section==='experience' && row.kind==='activity' ? 'leadership' : row.section;
    return group===section &&
      (filter==='all'||row.visible===(filter==='visible')) &&
      [row.period,...Object.values(row.title),...Object.values(row.place)]
        .some(value=>value.toLocaleLowerCase(lang).includes(term));
  });

  if(editing) return <Shell title={title}>
    <BackgroundEditor original={editing==='new'?undefined:editing} section={section}
      onClose={()=>setEditing(undefined)} onSaved={()=>{setEditing(undefined);refresh();}}/>
  </Shell>;

  return <Shell title={title}>
    <div className="project-tools">
      <h1 className="flex-1">{title}</h1>
      {rows&&<button className="action visit" onClick={()=>setEditing("new")}>{section==="education"?t("Add education","إضافة تعليم","Eğitim ekle"):section==="leadership"?t("Add leadership","إضافة دور قيادي","Liderlik ekle"):section==="volunteering"?t("Add volunteering","إضافة تطوع","Gönüllülük ekle"):t("Add experience","إضافة خبرة","Deneyim ekle")}</button>}
      <button className="action" type="button" onClick={refresh}>{t('Refresh','تحديث','Yenile')}</button>
    </div>
    <nav className="project-tools my-4" aria-label={title}>
      {sections.map(([key,en,ar,tr])=><button key={key} type="button" className="action"
        aria-pressed={key===section} onClick={()=>setSection(key)}>{t(en,ar,tr)}</button>)}
    </nav>
    <section className="desk-box grid gap-4">
      <div className="project-tools">
        <label className="flex-1">{t('Search','بحث','Ara')}
          <input type="search" value={search} onChange={event=>setSearch(event.target.value)}/>
        </label>
        <label>{visibility}
          <select value={filter} onChange={event=>setFilter(event.target.value)}>
            <option value="all">{t('All','الكل','Tümü')}</option>
            <option value="visible">{shown}</option>
            <option value="hidden">{hidden}</option>
          </select>
        </label>
      </div>
      {!matches ? <p role={failed?'alert':'status'}>{failed?
        t('Could not load records. Refresh to retry.','تعذّر تحميل السجلات. حدّث القائمة لإعادة المحاولة.','Kayıtlar yüklenemedi. Yeniden deneyin.'):
        t('Loading records…','جارٍ تحميل السجلات…','Kayıtlar yükleniyor…')}</p>:
        matches.length===0 ? <p role="status">{t('No matching records','لا توجد سجلات مطابقة','Eşleşen kayıt yok')}</p>:
        <ul>{matches.map(row=><li className="project-tools border-t border-line py-4" key={row.section+':'+row.id}>
          <div className="flex-1 basis-44 break-words">
            <strong>{row.title[lang]}</strong>
            <p>{[row.place[lang],row.period].filter(Boolean).join(' · ')}</p>
            <small>{row.visible?shown:hidden} · {t('Order','الترتيب','Sıra')} {row.position}</small>
          </div>
          {<button className="action" onClick={()=>setEditing(row)}>{t("Edit","تعديل","Düzenle")}</button>}
          <button className="action" type="button" aria-haspopup="dialog" onClick={()=>openPreview(row)}>
            {t('Preview','معاينة','Önizle')}
          </button>
        </li>)}</ul>}
    </section>
    <dialog ref={dialog} aria-labelledby="background-preview-title"
      className="desk-box max-w-lg text-start" onClose={()=>setPreview(undefined)}>
      <h2 id="background-preview-title">{preview?.title[lang]}</h2>
      <p>{preview?.place[lang]} · {preview?.period}</p>
      <p className="whitespace-pre-wrap break-words">{preview?.description[lang]}</p>
      <form method="dialog"><button className="action">{t('Close','إغلاق','Kapat')}</button></form>
    </dialog>
  </Shell>;
}
