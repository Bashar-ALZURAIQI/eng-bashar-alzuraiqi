import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Code2, Cpu, Brain, Wrench, Plus, Search, Languages, LayoutGrid, List, ArrowDownUp } from 'lucide-react';
import { languages, type Localized } from '../../content/i18n';
import { useLanguage } from '../../providers/LanguageContext';
import { FieldLabel } from '../../forms/FieldLabel';
import { resolveSkillLogo } from '../../data/skillLogo';
import { linkIssue } from '../../content/projectLinks';
import { positionIssue, translations, useValidation, type Issues } from '../../forms/validation';
import { access, client } from '../session';
import { uploadPhoto, validPhoto } from '../photo';
import { useCopy } from '../useCopy';
import { Shell } from '../Shell';
import '../profile.css';
import '../projects/projects.css';
import './capabilities.css';

type Mode = 'skills' | 'skill_groups' | 'spoken_languages';
type Group = { id: string; label: Localized; icon: keyof typeof icons; description: Localized | null; position: number; visible: boolean };
type Skill = { skill: string; group_id: string; name: Localized | null; description: Localized | null; proficiency: Localized | null; logo: string | null; website: string | null; demo: boolean; position: number; visible: boolean };
type Spoken = { label: string; name: Localized | null; level: Localized; native_name: string | null; proficiency: string | null; exam: string | null; credential_id: string | null; score: number | null; score_scale: number | null; exam_date: string | null; notes: Localized | null; demo: boolean; position: number; visible: boolean };
type Row = Group | Skill | Spoken;
const icons = { code: Code2, cpu: Cpu, brain: Brain, tool: Wrench };
const blank = (): Localized => ({en:'', ar:'', tr:''});
const logoUrl = (logo: string) => client ? resolveSkillLogo(client,logo) : undefined;
const keyFor = (r: Row) => 'id' in r ? r.id : 'skill' in r ? r.group_id+'\u0000'+r.skill : r.label;
const copyFor = (r: Row) => 'id' in r ? r.label : r.name;
const legacyName = (r: Row) => 'id' in r ? r.id : 'skill' in r ? r.skill : r.label;
const optional = (value: Localized) => languages.some(l=>value[l].trim()) ? value : null;

export function Capabilities({spoken}: {spoken: boolean}) {
  const t = useCopy();
  const {lang} = useLanguage();
  const title = spoken ? t('Languages','اللغات','Diller') : t('Technical Skills','المهارات التقنية','Teknik beceriler');
  const [categories,setCategories] = useState(false);
  const categoryTitle = t('Skill Categories','فئات المهارات','Beceri kategorileri');
  const mode: Mode = spoken ? 'spoken_languages' : categories ? 'skill_groups' : 'skills';
  const [skillCounts,setSkillCounts] = useState<Record<string,number>>();
  const [groups,setGroups] = useState<Group[]>([]);
  const [rows,setRows] = useState<Row[]>();
  const [error,setError] = useState(false);
  const [revision,reload] = useState(0);
  const [search,setSearch] = useState('');
  const [category,setCategory] = useState('');
  const [visibility,setVisibility] = useState('');
  const [reverse,setReverse] = useState(false);
  const [grid,setGrid] = useState(true);
  const [edit,setEdit] = useState<Row | 'new'>();
  const [selected,setSelected] = useState<Row>();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const abort = new AbortController();
    const api = client;
    if (!api) return;
    async function load() {
      if (!api) return;
      const groupResult = spoken ? null : await api.from('skill_groups').select('id,label,icon,description,position,visible').order('position').order('id').abortSignal(abort.signal).returns<Group[]>();
      const counts = mode==='skill_groups' ? await api.from('skills').select('group_id').abortSignal(abort.signal).returns<{group_id:string}[]>() : null;
      const result = mode==='skill_groups' ? groupResult : mode==='spoken_languages'
        ? await api.rpc('owner_languages').abortSignal(abort.signal).overrideTypes<Spoken[],{merge:false}>()
        : await api.from('skills').select('skill,group_id,name,description,proficiency,logo,website,demo,position,visible').order('position').order('skill').order('group_id').abortSignal(abort.signal).returns<Skill[]>();
      if (abort.signal.aborted) return;
      setError(Boolean(result?.error || groupResult?.error));
      setGroups(groupResult?.data ?? []);
      setSkillCounts(counts?.data?.reduce<Record<string,number>>((totals,{group_id})=>{
        totals[group_id]=(totals[group_id]??0)+1;
        return totals;
      },{}));
      setRows(Array.isArray(result?.data) ? result.data as Row[] : []);
    }
    void load();
    return ()=>abort.abort();
  },[mode,revision,spoken]);
  function switchMode(value: boolean) {
    setCategories(value); setRows(undefined); setSearch(''); setVisibility('');
  }
  const name = (r: Row) => copyFor(r)?.[lang] || legacyName(r);
  const visibleRows = (rows ?? []).filter(r =>
    (!category || mode!=='skills' || ('group_id' in r && r.group_id===category))
    && (!visibility || r.visible===(visibility==='visible'))
    && [legacyName(r), ...Object.values(copyFor(r) ?? {})].some(s=>s.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())));
  if (reverse) visibleRows.reverse();
  const manage = t('Manage categories','إدارة الفئات','Kategorileri yönet');
  const add = mode==='skill_groups' ? t('Add category','إضافة فئة','Kategori ekle')
    : spoken ? t('Add language','إضافة لغة','Dil ekle') : t('Add skill','إضافة مهارة','Beceri ekle');
  const newEnabled = !error && rows !== undefined && (mode!=='skills' || groups.length>0);
  const orderLabel = t('Display order','ترتيب العرض','Görüntüleme sırası');
  return <Shell title={title}>
    <section className="capability-workspace">
      <div className="capability-heading"><h1>{categories ? categoryTitle : title}</h1>
        {!edit && <div className="capability-actions">
          {!spoken && <button className="action" onClick={()=>switchMode(!categories)}>{categories?t('Skills','المهارات','Beceriler'):manage}</button>}
          <button className="action visit" disabled={!newEnabled} onClick={()=>setEdit('new')}><Plus size={16}/>{add}</button>
        </div>}
      </div>
      {edit ? <CapabilityForm mode={mode} row={edit==='new'?undefined:edit} groups={groups} category={category}
        done={()=>{setEdit(undefined); reload(x=>x+1);}} cancel={()=>setEdit(undefined)}/> :
        <>
          {rows && !error && <dl className="capability-summary">
            <div><dt>{t('Total records','إجمالي السجلات','Toplam kayıt')}</dt><dd>{rows.length}</dd></div>
            <div><dt>{t('Visible','ظاهر','Görünür')}</dt><dd>{rows.filter(row=>row.visible).length}</dd></div>
            <div><dt>{t('Matching filters','مطابق للتصفية','Filtreyle eşleşen')}</dt><dd>{visibleRows.length}</dd></div>
          </dl>}
          <div className="capability-toolbar">
            <div className="capability-filters">
              <label className="capability-search"><Search size={16} aria-hidden/><input type="search" value={search} onChange={e=>setSearch(e.target.value)} aria-label={t('Search','بحث','Ara')} placeholder={t('Search records','البحث في السجلات','Kayıtlarda ara')}/></label>
              <select aria-label={t('Visibility','الظهور','Görünürlük')} value={visibility} onChange={e=>setVisibility(e.target.value)}>
                <option value="">{t('All visibility states','كل حالات الظهور','Tüm görünürlük durumları')}</option>
                <option value="visible">{t('Visible','ظاهر','Görünür')}</option><option value="hidden">{t('Hidden','مخفي','Gizli')}</option>
              </select>
              <button className="action" aria-pressed={reverse} onClick={()=>setReverse(!reverse)}><ArrowDownUp aria-hidden/>{reverse?t('Descending','تنازلي','Azalan'):t('Ascending','تصاعدي','Artan')}</button>
              <div className="capability-view" role="group" aria-label={t('View mode','طريقة العرض','Görünüm modu')}>
                <button className="action" aria-pressed={grid} onClick={()=>setGrid(true)}><LayoutGrid aria-hidden/>{t('Grid','شبكة','Izgara')}</button>
                <button className="action" aria-pressed={!grid} onClick={()=>setGrid(false)}><List aria-hidden/>{t('List','قائمة','Liste')}</button>
              </div>
            </div>
            {mode==='skills' && <div className="capability-tabs" role="group" aria-label={t('Category filters','تصفية حسب الفئة','Kategori filtreleri')}>
              {[{id:'',label:{en:'All',ar:'الكل',tr:'Tümü'}},...groups].map(g=><button key={g.id}
                className={'action'+(category===g.id?' visit':'')} aria-pressed={category===g.id} onClick={()=>setCategory(g.id)}>{g.label[lang]}</button>)}
            </div>}
          </div>
          {error ? <p role="alert">{t('Management requires the Phase 09.7 database update or a working connection.','تتطلب الإدارة تحديث قاعدة البيانات للمرحلة 09.7 واتصالًا متاحًا.','Yönetim için 09.7 veritabanı güncellemesi ve bağlantı gerekir.')} <button className="action" onClick={()=>reload(x=>x+1)}>{t('Retry','أعد المحاولة','Yeniden dene')}</button></p>
            : !rows ? <p role="status">{t('Loading…','جارٍ التحميل…','Yükleniyor…')}</p>
            : !visibleRows.length ? <p role="status">{t('No matching records.','لا توجد سجلات مطابقة.','Eşleşen kayıt yok.')}</p> : null}
          {!error && <ul className={grid?'capability-list capability-cards':'capability-list capability-rows'}>
            {visibleRows.map(r=>{
              const Icon = 'icon' in r ? icons[r.icon] : 'level' in r ? Languages : icons[groups.find(g=>g.id===r.group_id)?.icon ?? 'code'];
              const iconUrl = 'logo' in r && r.logo ? logoUrl(r.logo) : undefined;
              const classification = 'group_id' in r ? groups.find(g=>g.id===r.group_id)?.label[lang]
                : 'level' in r ? [r.proficiency==='native'?t('Native','اللغة الأم','Ana dil'):r.proficiency,r.level[lang]].filter(Boolean).join(' · ')
                : '';
              return <li key={keyFor(r)}>
                <div className="capability-card-heading">
                  <span className="capability-card-icon">{iconUrl?<img src={iconUrl} alt="" referrerPolicy="no-referrer"/>:<Icon size={19} aria-hidden/>}</span>
                  <div><h2><bdi>{name(r)}</bdi></h2>{classification && <p>{classification}</p>}</div>
                </div>
                <div className="capability-meta">
                  <span className="capability-status" data-visible={r.visible}>{r.visible?t('Visible','ظاهر','Görünür'):t('Hidden','مخفي','Gizli')}</span>
                  <span>{orderLabel} <b>{r.position.toLocaleString(lang)}</b></span>
                  {'id' in r && skillCounts && <span>{t('Skills','المهارات','Beceriler')} <b>{(skillCounts[r.id]??0).toLocaleString(lang)}</b></span>}
                </div>
                <div className="capability-actions">
                  <button className="action" onClick={()=>{setSelected(r); dialog.current?.showModal();}}>{t('Preview','معاينة','Önizle')}</button>
                  <button className="action" onClick={()=>setEdit(r)}>{t('Edit','تعديل','Düzenle')}</button>
                </div>
              </li>;
            })}
          </ul>}
        </>}
      <dialog ref={dialog} className="capability-dialog" aria-label={t('Preview','معاينة','Önizle')}>
        {selected && <><h2>{name(selected)}</h2>
          {'description' in selected && selected.description && <p>{selected.description[lang]}</p>}
          {'level' in selected && <p>{[selected.native_name,selected.proficiency,selected.level[lang]].filter(Boolean).join(' · ')}</p>}
          {'logo' in selected && selected.logo && <img src={logoUrl(selected.logo)} alt="" referrerPolicy="no-referrer"/>}
        </>}
        <button className="action" onClick={()=>dialog.current?.close()}>{t('Close','إغلاق','Kapat')}</button>
      </dialog>
    </section>
  </Shell>;
}

function CapabilityForm({mode,row,groups,category,done,cancel}: {mode: Mode; row?: Row; groups: Group[]; category: string; done:()=>void; cancel:()=>void}) {
  const t = useCopy();
  const {lang} = useLanguage();
  const [tab,setTab] = useState(lang);
  const [newId] = useState(()=>crypto.randomUUID());
  const group = row && 'icon' in row ? row : undefined;
  const skill = row && 'skill' in row ? row : undefined;
  const spoken = row && 'level' in row ? row : undefined;
  const [name,setName] = useState(()=>row ? copyFor(row) ?? {en:legacyName(row),ar:'',tr:''} : blank());
  const [detail,setDetail] = useState(()=>group?.description ?? skill?.description ?? spoken?.level ?? blank());
  const [extra,setExtra] = useState(()=>skill?.proficiency ?? spoken?.notes ?? blank());
  const [file,setFile] = useState<File>();
  const [filePreview,setFilePreview] = useState('');
  useEffect(()=>{
    if (!file) return;
    const url=URL.createObjectURL(file);
    setFilePreview(url);
    return ()=>URL.revokeObjectURL(url);
  },[file]);
  const [credentials,setCredentials] = useState<{id:string;title:Localized}[]>([]);
  useEffect(()=>{
    if (mode!=='spoken_languages' || !client) return;
    const abort=new AbortController();
    void client.from('achievements').select('id,title').eq('gallery',false).order('position').order('id')
      .abortSignal(abort.signal).returns<{id:string;title:Localized}[]>().then(result=>{
        if (!abort.signal.aborted && result.data) setCredentials(result.data);
      });
    return ()=>abort.abort();
  },[mode]);
  const [logo,setLogo] = useState(skill?.logo ?? null);
  const [dirty,setDirty] = useState(false);
  const [draftPreview,setDraftPreview] = useState(false);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const submitting = useRef(false);
  const confirmDialog = useRef<HTMLDialogElement>(null);
  const issues: Issues = {};
  translations(issues,'name',name);
  translations(issues,'detail',detail,true);
  translations(issues,'extra',extra,true);
  const v = useValidation(issues);
  useEffect(()=>{
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent)=>{e.preventDefault(); e.returnValue='';};
    window.addEventListener('beforeunload',warn);
    return ()=>window.removeEventListener('beforeunload',warn);
  },[dirty]);
  async function mutate(draft: Row|null) {
    if (submitting.current) return;
    submitting.current=true; setBusy(true); setError('');
    try {
      if (!client || await access()!=='owner') throw Error('unavailable');
      let uploaded: Awaited<ReturnType<typeof uploadPhoto>> | undefined;
      if (draft && 'skill' in draft && file) {
        uploaded=await uploadPhoto(file,'skills/'+draft.skill.toLowerCase().replace(/[^a-z0-9_-]/g,'-'));
        draft={...draft,logo:uploaded.path};
      }
      const result=await client.rpc('write_capability',{relation_name:mode,prior:row??null,draft});
      if (result.error) {
        if (uploaded && /^(22|23|40|42)/.test(result.error.code)) await Promise.allSettled([uploaded.discard()]);
        if (result.error.code==='23503') {
          setError(t('A dependent record prevents this change.','يوجد سجل مرتبط يمنع هذا التغيير.','Bağlı kayıt bu değişikliği engelliyor.'));
          return;
        }
        if (result.error.code==='40001') {
          setError(t('This record changed elsewhere. Copy your changes before reopening it.','تغيّر السجل في مكان آخر. انسخ تعديلاتك قبل إعادة فتحه.','Kayıt başka yerde değişti. Yeniden açmadan önce değişikliklerinizi kopyalayın.'));
          return;
        }
        throw result.error;
      }
      if (result.data!==true) throw Error('unverified');
      setDirty(false); done();
    } catch {
      setError(t('The change could not be confirmed. Your inputs are available for retry.','تعذر تأكيد التغيير. المدخلات محفوظة لإعادة المحاولة.','Değişiklik doğrulanamadı. Girdiler yeniden denemek için duruyor.'));
    } finally { submitting.current=false; setBusy(false); }
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const form=event.currentTarget;
    const values=new FormData(form);
    const get=(key: string)=>String(values.get(key)??'').trim();
    const position=Number(get('position'));
    const website=get('website');
    const live: Issues = {position: get('position')?positionIssue(position):'required'};
    if (mode==='skills' && !get('group')) live.group='category';
    if (website) live.website=linkIssue(website);
    if (file && !await validPhoto(file)) live.logo='image';
    if (!v.check(form,setTab,live)) return;
    if (file && !window.confirm(t('This logo will be publicly accessible by URL. Continue?','سيكون الشعار متاحًا للعامة عبر رابطه. هل تتابع؟','Logo bağlantı üzerinden herkese açık olacak. Devam edilsin mi?'))) return;
    const score=get('score')===''?null:Number(get('score'));
    const scale=get('scale')===''?null:Number(get('scale'));
    if ((score!==null || scale!==null) && (score===null || scale===null || !Number.isFinite(score) || !Number.isFinite(scale) || score<0 || scale<=0 || score>scale)) {
      setError(t('Enter a score and a positive scale. The score cannot exceed the scale.','أدخل الدرجة ومقياسًا موجبًا. لا يجوز أن تتجاوز الدرجة المقياس.','Puanı ve pozitif ölçeği girin. Puan ölçeği aşamaz.'));
      return;
    }
    const base={position,visible:values.has('visible')};
    const demo=values.has('demo');
    if (mode==='skill_groups') await mutate({...base,id:group?.id??newId,label:name,description:optional(detail),icon:get('icon') as Group['icon']});
    else if (mode==='skills') await mutate({...base,skill:skill?.skill??newId,group_id:get('group'),name,description:optional(detail),proficiency:optional(extra),website:website||null,logo,demo});
    else await mutate({...base,label:spoken?.label??newId,name,level:detail,native_name:get('native')||null,proficiency:get('proficiency')||null,exam:get('exam')||null,credential_id:get('credential')||null,score,score_scale:scale,exam_date:get('date')||null,notes:optional(extra),demo});
  }
  function localized(key: string,label: string,value: Localized,change: (value: Localized)=>void,required=false) {
    return <label><FieldLabel optional={!required}>{label}</FieldLabel>
      <input key={key+tab} dir={tab==='ar'?'rtl':'ltr'} lang={tab} required={required} {...v.props(key+'.'+tab)}
        value={value[tab]} onChange={e=>change({...value,[tab]:e.target.value})}/>{v.note(key+'.'+tab)}</label>;
  }
  return <div className="capability-editor">
    <form className="capability-form" noValidate onChange={()=>setDirty(true)} onSubmit={save}>
      <fieldset className="capability-copy" disabled={busy}>
        <legend>{t('Translations','الترجمات','Çeviriler')}</legend>
        <div className="capability-tabs">
          {languages.map(l=><button type="button" className={'action'+(l===tab?' visit':'')} aria-pressed={l===tab} key={l} onClick={()=>setTab(l)}>{l.toUpperCase()}{v.count(l)}</button>)}
        </div>
        <div className="capability-grid">
          {localized('name',t('Name','الاسم','Ad'),name,setName,true)}
          {localized('detail',mode==='spoken_languages'?t('Descriptive proficiency','وصف مستوى اللغة','Açıklamalı yeterlilik'):t('Description','الوصف','Açıklama'),detail,setDetail)}
          {mode!=='skill_groups' && localized('extra',mode==='spoken_languages'?t('Private notes','ملاحظات خاصة','Özel notlar'):t('Proficiency','المستوى','Yeterlilik'),extra,setExtra)}
        </div>
      </fieldset>
      <fieldset className="capability-details" disabled={busy}>
        <legend>{t('Details','التفاصيل','Ayrıntılar')}</legend>
        <div className="capability-grid">
          <label><FieldLabel>{t('Display order','ترتيب العرض','Görüntüleme sırası')}</FieldLabel><input name="position" type="number" min="0" defaultValue={row?.position??0} required {...v.props('position')}/>{v.note('position')}</label>
          {mode==='skill_groups' && <label>{t('Icon','الأيقونة','Simge')}<select name="icon" defaultValue={group?.icon??'code'}><option value="code">{t('Code','برمجة','Kod')}</option><option value="cpu">{t('Hardware','عتاد','Donanım')}</option><option value="brain">{t('Research','بحث','Araştırma')}</option><option value="tool">{t('Tools','أدوات','Araçlar')}</option></select></label>}
          {mode==='skills' && <>
            <label><FieldLabel>{t('Category','الفئة','Kategori')}</FieldLabel><select name="group" required defaultValue={skill?.group_id??(category||groups[0]?.id)} {...v.props('group')}>{groups.map(g=><option key={g.id} value={g.id}>{g.label[lang]}</option>)}</select>{v.note('group')}</label>
            <label>{t('Official website','الموقع الرسمي','Resmî site')}<input type="url" dir="ltr" name="website" defaultValue={skill?.website??''} {...v.props('website')}/>{v.note('website')}</label>
          </>}
        </div>
      </fieldset>
      {mode==='skills' && <fieldset className="capability-logo" disabled={busy}>
        <legend>{t('Skill logo','شعار المهارة','Beceri logosu')}</legend>
        <div className="capability-grid">
            <label>{t('Public logo upload','رفع شعار عام','Herkese açık logo yükleme')}<input type="file" key={file ? "selected" : "empty"} accept="image/jpeg,image/png,image/webp,image/avif" {...v.props('logo')} onChange={e=>setFile(e.target.files?.[0])}/>{v.note('logo')}</label>
            {(file ? filePreview : logo) && <img src={file ? filePreview : logo ? logoUrl(logo) : undefined} alt="" referrerPolicy="no-referrer"/>}
            {file && <button className="action" type="button" onClick={()=>setFile(undefined)}>{t('Keep existing logo','الاحتفاظ بالشعار الحالي','Mevcut logoyu koru')}</button>}
            {logo && <button className="action" type="button" onClick={()=>{setLogo(null);setDirty(true);}}>{t('Remove current logo','إزالة الشعار الحالي','Mevcut logoyu kaldır')}</button>}
        </div>
      </fieldset>}
      {mode==='spoken_languages' && <fieldset className="capability-proficiency" disabled={busy}>
        <legend>{t('Language proficiency','إتقان اللغة','Dil yeterliliği')}</legend>
        <div className="capability-grid">
            <label>{t('Native name','الاسم الأصلي','Yerel ad')}<input name="native" dir="auto" defaultValue={spoken?.native_name??''}/></label>
            <label>{t('Proficiency','المستوى','Yeterlilik')}<select name="proficiency" defaultValue={spoken?.proficiency??''}><option value="">{t('Unspecified','غير محدد','Belirtilmemiş')}</option><option value="native">{t('Native','اللغة الأم','Ana dil')}</option>{['A1','A2','B1','B2','C1','C2'].map(l=><option key={l}>{l}</option>)}</select></label>
        </div>
      </fieldset>}
      {mode==='spoken_languages' && <fieldset className="capability-exam" disabled={busy}>
        <legend>{t('Private examination information','بيانات الاختبار الخاصة','Özel sınav bilgileri')}</legend>
        <div className="capability-grid">
            <label>{t('Exam or credential information (private)','بيانات الاختبار أو الشهادة (خاصة)','Sınav veya sertifika bilgisi (özel)')}<input name="exam" dir="auto" defaultValue={spoken?.exam??''}/></label>
            <label>{t('Existing credential (private reference)','شهادة موجودة (مرجع خاص)','Mevcut sertifika (özel bağlantı)')}<select name="credential" defaultValue={spoken?.credential_id??''}><option value="">{t('None','لا يوجد','Yok')}</option>{spoken?.credential_id && !credentials.some(c=>c.id===spoken.credential_id) && <option value={spoken.credential_id}>{spoken.credential_id}</option>}{credentials.map(c=><option key={c.id} value={c.id}>{c.title[lang]}</option>)}</select></label>
            <label>{t('Score','الدرجة','Puan')}<input name="score" type="number" min="0" step="any" defaultValue={spoken?.score??''}/></label>
            <label>{t('Score scale','مقياس الدرجة','Puan ölçeği')}<input name="scale" type="number" min="0" step="any" defaultValue={spoken?.score_scale??''}/></label>
            <label>{t('Exam date','تاريخ الاختبار','Sınav tarihi')}<input name="date" type="date" defaultValue={spoken?.exam_date??''}/></label>
        </div>
      </fieldset>}
      <fieldset className="capability-visibility" disabled={busy}>
        <legend>{t('Visibility and display','الظهور والعرض','Görünürlük ve gösterim')}</legend>
        <div className="capability-switches"><label><input type="checkbox" name="visible" defaultChecked={row?.visible??false}/>{t('Visible','ظاهر','Görünür')}</label>
          {mode!=='skill_groups' && <label><input type="checkbox" name="demo" defaultChecked={skill?.demo??spoken?.demo??false}/>{t('Demonstration','تجريبي','Gösterim')}</label>}</div>
      </fieldset>
      {error && <p role="alert">{error}</p>}
      {draftPreview && <section className="capability-preview" aria-label={t('Draft preview','معاينة المسودة','Taslak önizleme')} lang={tab} dir={tab==='ar'?'rtl':'ltr'}>
        <h2>{name[tab] || t('Untitled','بلا عنوان','Başlıksız')}</h2>
        {detail[tab] && <p>{detail[tab]}</p>}
        {mode==='skills' && extra[tab] && <p>{extra[tab]}</p>}
        {(file ? filePreview : logo) && <img src={file ? filePreview : logo ? logoUrl(logo) : undefined} alt="" referrerPolicy="no-referrer"/>}
      </section>}
      <div className="capability-actions capability-form-actions">
        <button className="action visit" disabled={busy}>{busy?t('Saving…','جارٍ الحفظ…','Kaydediliyor…'):t('Save','حفظ','Kaydet')}</button>
        <button className="action" type="button" aria-expanded={draftPreview} onClick={()=>setDraftPreview(!draftPreview)}>{t('Draft preview','معاينة المسودة','Taslak önizleme')}</button>
        <button className="action" type="button" disabled={busy} onClick={()=>{if(!dirty||window.confirm(t('Discard unsaved changes?','تجاهل التغييرات غير المحفوظة؟','Kaydedilmemiş değişiklikler silinsin mi?')))cancel();}}>{t('Cancel','إلغاء','İptal')}</button>
        {row && <button className="action" type="button" disabled={busy} onClick={()=>confirmDialog.current?.showModal()}>{t('Delete','حذف','Sil')}</button>}
      </div>
    </form>
    <dialog ref={confirmDialog} className="capability-dialog" aria-label={t('Confirm deletion','تأكيد الحذف','Silme onayı')}>
      <p>{t('Permanently delete this record? Shared media will be kept.','حذف السجل نهائيًا؟ ستبقى الوسائط المشتركة.','Kayıt kalıcı olarak silinsin mi? Paylaşılan dosyalar korunur.')}</p>
      <button className="action" onClick={()=>confirmDialog.current?.close()}>{t('Cancel','إلغاء','İptal')}</button>
      <button className="action" onClick={()=>{confirmDialog.current?.close();void mutate(null);}}>{t('Delete','حذف','Sil')}</button>
    </dialog>
  </div>;
}