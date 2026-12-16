import { useEffect, useRef, useState } from 'react';
import type { Localized } from '../../content/i18n';
import { backgroundPeriod } from '../../content/background';
import { useLanguage } from '../../providers/LanguageContext';
import { client } from '../session';
import { BackgroundEditor } from './BackgroundEditor';
import { Shell } from '../Shell';
import { deleteBackground } from './save';
import { useCopy } from '../useCopy';

import { Categories, type Category } from './Categories';
import '../profile.css';
import '../projects/projects.css';
import './background.css';

const sections = [
  ['education', 'Education', 'التعليم', 'Eğitim'],
  ['experience', 'Professional experience', 'الخبرة المهنية', 'Mesleki deneyim'],
  ['leadership', 'Leadership', 'القيادة', 'Liderlik'],
  ['volunteering', 'Volunteering', 'التطوع', 'Gönüllülük'],
] as const;

const defaults:Category[]=sections.map(([id,en,ar,tr],position)=>({id,label:{en,ar,tr},position,visible:true}));
export type Section = string;
export type Entry = {
  id: string;
  section: Section;
  category_id?:string;
  kind: string | null;
  title: Localized;
  place: Localized;
  description: Localized;
  period: string;
  position: number;
  visible: boolean;
  image: {src:string;alt:Localized} | null;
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
  const { lang, t: translate } = useLanguage();
  const summary = (row: Entry) => [
    row.place[lang], row.location?.[lang],
    backgroundPeriod(row, lang, translate('home.present')),
  ].filter(Boolean).join(' · ');
  const [section,setSection] = useState<Section>('education');
  const [groups,setGroups]=useState<Category[]>(defaults);
  const [managed,setManaged]=useState(false);
  const [categories,setCategories]=useState<'add'|'list'>();
  const [status,setStatus] = useState('all');
  const [notice,setNotice] = useState('');
  const [deleting,setDeleting] = useState(false);
  const deleteLock = useRef(false);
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
          .neq('section','journey')
          .order('position').order('id').abortSignal(abort.signal);
        if (error) throw error;
        // During rollout, the hosted table still has the previous shape.
        if(data.length===0 || 'category_id' in data[0]){
          const result=await client.from('background_categories').select('*').order('position').order('id')
            .abortSignal(abort.signal).returns<Category[]>();
          if(result.error)throw result.error;
          if(abort.signal.aborted)return;
          setManaged(true);
          setGroups(result.data);
          setSection(key=>result.data.some(c=>c.id===key)?key:'education');
        }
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

  async function erase(row:Entry){
    if(deleteLock.current||!confirm(row.title[lang]+' · '+row.place[lang]+'\n\n'+t(
      'Delete this record? Stored media will remain.',
      'هل تريد حذف هذا السجل؟ ستبقى الوسائط المخزنة.',
      'Bu kayıt silinsin mi? Depolanan dosyalar kalır.')))return;
    deleteLock.current=true;
    setDeleting(true); setNotice('');
    try{
      await deleteBackground(row);
      setNotice(t('Record deleted.','حُذف السجل.','Kayıt silindi.'));
      refresh();
    }catch(error){
      setNotice((error as {code?:string}).code==='40001'?
        t('The record changed elsewhere. Refresh before deleting.','تغيّر السجل. حدّثه قبل الحذف.','Kayıt değişti. Silmeden önce yenileyin.'):
        t('Deletion was not confirmed. Refresh to check.','لم يتأكد الحذف. حدّث القائمة للتحقق.','Silme doğrulanmadı. Yenileyip kontrol edin.'));
    }finally{deleteLock.current=false;setDeleting(false);}
  }

  function openPreview(row:Entry) {
    setPreview(row);
    dialog.current?.showModal();
  }

  const term = search.trim().toLocaleLowerCase(lang);
  const matches = rows?.filter(row=>{
    // Legacy activities already appear under leadership on the public About page.
    const group = row.category_id ?? (row.section==='experience' && row.kind==='activity' ? 'leadership' : row.section);
    return group===section &&
      (filter==='all'||row.visible===(filter==='visible')) &&
      (status==='all'||(status==='ongoing'?row.ongoing:!row.ongoing&&!!row.end_period)) &&
      [row.period,...Object.values(row.title),...Object.values(row.place)]
        .some(value=>value.toLocaleLowerCase(lang).includes(term));
  });

  const custom=section.startsWith('custom-');
  const selected=groups.find(g=>g.id===section);
  if(categories){
    const counts=new Map<string,number>();
    for(const row of rows??[]){
      const id=row.category_id??row.section;
      counts.set(id,(counts.get(id)??0)+1);
    }
    return <Shell title={title}><Categories groups={groups} counts={counts} add={categories==='add'}
      close={id=>{
        setCategories(undefined);
        if(id){
          setSection(id);setSearch('');setFilter('all');setStatus('all');
          setNotice(t('Categories updated.','حُدثت التصنيفات.','Kategoriler güncellendi.'));
          refresh();
        }
      }}/></Shell>;
  }
  if(editing) return <Shell title={title}>
    <BackgroundEditor original={editing==='new'?undefined:editing} section={section} category={custom?selected?.label[lang]:undefined}
      onClose={()=>setEditing(undefined)} onSaved={()=>{setEditing(undefined);setNotice(t("Record saved.","حُفظ السجل.","Kayıt kaydedildi."));refresh();}}/>
  </Shell>;

  return <Shell title={title}>
    <div className="project-tools">
      <h1 className="grow basis-72 break-words">{title}</h1>
      {managed&&rows&&<>
        <button className="action" onClick={()=>setCategories('add')}>{t('Add category','إضافة تصنيف','Kategori ekle')}</button>
        <button className="action" onClick={()=>setCategories('list')}>{t('Manage categories','إدارة التصنيفات','Kategorileri yönet')}</button>
      </>}
      {rows&&<button className="action visit" onClick={()=>setEditing("new")}>{custom?t("Add record","إضافة سجل","Kayıt ekle"):section==="education"?t("Add education","إضافة تعليم","Eğitim ekle"):section==="leadership"?t("Add leadership","إضافة دور قيادي","Liderlik ekle"):section==="volunteering"?t("Add volunteering","إضافة تطوع","Gönüllülük ekle"):t("Add experience","إضافة خبرة","Deneyim ekle")}</button>}
      <button className="action" type="button" onClick={refresh}>{t('Refresh','تحديث','Yenile')}</button>
    </div>
    <nav className="project-tools bg-tabs my-4" aria-label={title}>
      {groups.map(({id:key,label})=><button key={key} type="button" className="action"
        aria-pressed={key===section} onClick={()=>{setSection(key);setNotice('');setSearch('');setFilter('all');setStatus('all');}}>{label[lang]}</button>)}
    </nav>
    {selected&&!selected.visible&&<p role="status">{t('This category is hidden, including its records.','هذا التصنيف مخفي مع جميع سجلاته.','Bu kategori ve tüm kayıtları gizli.')}</p>}
    {notice&&<p role="status">{notice}</p>}
    <section className="desk-box grid gap-4 bg-list">
      <div className="grid min-w-0 gap-3 sm:grid-cols-4">
        <label className="sm:col-span-2">{t('Search','بحث','Ara')}
          <input type="search" value={search} onChange={event=>setSearch(event.target.value)}/>
        </label>
        <label>{visibility}
          <select value={filter} onChange={event=>setFilter(event.target.value)}>
            <option value="all">{t('All','الكل','Tümü')}</option>
            <option value="visible">{shown}</option>
            <option value="hidden">{hidden}</option>
          </select>
        </label>
      <label>{t('Status','الحالة','Durum')}
        <select value={status} onChange={event=>setStatus(event.target.value)}>
          <option value="all">{t('All','الكل','Tümü')}</option>
          <option value="ongoing">{t('Ongoing','مستمر','Devam ediyor')}</option>
          <option value="completed">{t('Completed','مكتمل','Tamamlandı')}</option>
        </select>
      </label>
      </div>
      {!matches ? <p role={failed?'alert':'status'}>{failed?
        t('Could not load records. Refresh to retry.','تعذّر تحميل السجلات. حدّث القائمة لإعادة المحاولة.','Kayıtlar yüklenemedi. Yeniden deneyin.'):
        t('Loading records…','جارٍ تحميل السجلات…','Kayıtlar yükleniyor…')}</p>:
        matches.length===0 ? <p role="status">{t('No matching records','لا توجد سجلات مطابقة','Eşleşen kayıt yok')}</p>:
        <ul>{matches.map(row=><li className="project-tools border-t border-line py-4" key={row.section+':'+row.id}>
          {row.image?.src&&<img className="h-12 w-12 object-contain" src={row.image.src} alt=""/>}
          <div className="grow basis-full sm:basis-56 break-words">
            <strong>{row.title[lang]}</strong>
            <p>{summary(row)}</p>
            <small>{row.visible?shown:hidden} {row.ongoing?'· '+t('Ongoing','مستمر','Devam ediyor'):row.end_period?'· '+t('Completed','مكتمل','Tamamlandı'):''} · {t('Order','الترتيب','Sıra')} {row.position}</small>
          </div>
          <button className="action" onClick={()=>setEditing(row)}>{t("Edit","تعديل","Düzenle")}</button>
          <button className="action" type="button" aria-haspopup="dialog" onClick={()=>openPreview(row)}>
            {t('Preview','معاينة','Önizle')}
          </button>
          <button className="action remove" type="button" disabled={deleting} onClick={()=>void erase(row)}>{t("Delete","حذف","Sil")}</button>
        </li>)}</ul>}
    </section>
    <dialog ref={dialog} aria-labelledby="background-preview-title"
      className="desk-box max-w-lg text-start" onClose={()=>setPreview(undefined)}>
      <h2 id="background-preview-title">{preview?.title[lang]}</h2>
      <p>{preview && summary(preview)}</p>
      <p className="whitespace-pre-wrap break-words">{preview?.description[lang]}</p>
      <form method="dialog"><button className="action">{t('Close','إغلاق','Kapat')}</button></form>
    </dialog>
  </Shell>;
}
