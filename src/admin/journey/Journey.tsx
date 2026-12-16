import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Award, Briefcase, Flag, GraduationCap, Users } from 'lucide-react';
import { type Entry } from '../background/Background';
import { access, client } from '../session';
import { uploadPhoto, validPhoto } from '../photo';
import { Shell } from '../Shell';
import { useCopy } from '../useCopy';
import { useLanguage } from '../../providers/LanguageContext';
import { languages, type Localized } from '../../content/i18n';
import { backgroundPeriod } from '../../content/background';
import { compareJourney, journeyIcons, journeyYear, type JourneyCategory, type JourneyFields, type JourneyLink } from '../../content/journey';
import { linkIssue } from '../../content/projectLinks';
import { FieldLabel } from '../../forms/FieldLabel';
import { positionIssue, translations, useValidation, type Issues } from '../../forms/validation';
import '../capabilities/capabilities.css';
import './journey.css';

type Milestone=Entry & JourneyFields;
type Choice={target:JourneyLink['target']; target_id:string; target_section:string; title:Localized; visible:boolean};
const iconMap={flag:Flag,education:GraduationCap,work:Briefcase,award:Award,community:Users};
const blank=():Localized=>({en:'',ar:'',tr:''});
const periodPattern=/^[1-9]\d{3}(?:-(?:0[1-9]|1[0-2]))?$/;
const linkKey=(ref:Pick<JourneyLink,'target'|'target_id'|'target_section'>)=>JSON.stringify([ref.target,ref.target_id,ref.target_section]);
const imageUrl=(src:string)=>src.startsWith('journey/')?client?.storage.from('portfolio-images').getPublicUrl(src).data.publicUrl:src;

export function Journey() {
  const t=useCopy();
  const {lang}=useLanguage();
  const title=t('My Journey','رحلتي','Yolculuğum');
  const [mode,setMode]=useState<'timeline'|'grid'|'list'>('timeline');
  const [categories,setCategories]=useState(false);
  const [error,setError]=useState(false);
  const [loading,setLoading]=useState(true);
  const [rows,setRows]=useState<Milestone[]>([]);
  const [groups,setGroups]=useState<JourneyCategory[]>([]);
  const [links,setLinks]=useState<JourneyLink[]>([]);
  const [search,setSearch]=useState('');
  const [category,setCategory]=useState('');
  const [visibility,setVisibility]=useState('');
  const [sort,setSort]=useState('asc');
  const [revision,reload]=useState(0);
  const [edit,setEdit]=useState<Milestone|JourneyCategory|'new'>();
  const [preview,setPreview]=useState<Milestone|JourneyCategory>();
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const abort=new AbortController();
    const api=client;
    if (!api) return;
    async function load(){
      if (!api) return;
      const [m,c,l]=await Promise.all([
        api.from('background').select('*').eq('section','journey').abortSignal(abort.signal).returns<Milestone[]>(),
        api.from('journey_categories').select('*').order('position').order('id').abortSignal(abort.signal).returns<JourneyCategory[]>(),
        api.from('journey_links').select('*').abortSignal(abort.signal).returns<JourneyLink[]>(),
      ]);
      if(abort.signal.aborted)return;
      setError(Boolean(m.error||c.error||l.error));
      setLoading(false);setRows(m.data??[]);setGroups(c.data??[]);setLinks(l.data??[]);
    }
    void load();
    return ()=>abort.abort();
  },[revision]);
  const label=(row:Milestone|JourneyCategory)=>'title' in row?row.title[lang]:row.label[lang];
  const all=categories?groups:rows;
  const items=all.filter(row=>(!visibility||row.visible===(visibility==='visible'))
      && (categories||!category||('title' in row&&row.journey_category===category))
      && label(row).toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()));
  items.sort((a,b)=>{
    if(!('title' in a)||!('title' in b)||sort==='manual')return a.position-b.position||a.id.localeCompare(b.id);
    return sort==='desc'?compareJourney(b,a):compareJourney(a,b);
  });
  const itemHeading=categories?t('Journey categories','فئات الرحلة','Yolculuk kategorileri'):title;
  const add=categories?t('Add category','إضافة فئة','Kategori ekle'):t('Add milestone','إضافة محطة','Dönüm noktası ekle');
  return <Shell title={title}>
    <section className="capability-workspace journey-workspace">
      <div className="capability-heading"><h1>{itemHeading}</h1>
        {!edit&&<div className="capability-actions">
          <button className="action" onClick={()=>{setCategories(!categories);setSearch('');setVisibility('');}}>{categories?title:t('Manage categories','إدارة الفئات','Kategorileri yönet')}</button>
          <button className="action visit" disabled={error||loading} onClick={()=>setEdit('new')}>{add}</button>
        </div>}
      </div>
      {edit?<JourneyEditor key={edit==='new'?'new':edit.id} categoryMode={categories} groups={groups} selectedCategory={category}
        rows={rows} row={edit==='new'?undefined:edit} originalLink={edit==='new'?undefined:links.find(l=>l.milestone===edit.id)}
        cancel={()=>setEdit(undefined)} done={()=>{setEdit(undefined);reload(x=>x+1);}}/>:<>
        {!error&&!loading&&<dl className="capability-summary">
          <div><dt>{t('Total','الإجمالي','Toplam')}</dt><dd>{all.length}</dd></div>
          <div><dt>{t('Visible','ظاهر','Görünür')}</dt><dd>{all.filter(r=>r.visible).length}</dd></div>
          {!categories&&<div><dt>{t('Featured','مميزة','Öne çıkan')}</dt><dd>{rows.filter(r=>r.journey_featured).length}</dd></div>}
        </dl>}
        <div className="capability-toolbar">
          <div className="capability-filters">
            <label className="capability-search"><input type="search" aria-label={t('Search','بحث','Ara')} value={search} onChange={e=>setSearch(e.target.value)} placeholder={t('Search records','البحث في السجلات','Kayıtlarda ara')}/></label>
            <select aria-label={t('Visibility','الظهور','Görünürlük')} value={visibility} onChange={e=>setVisibility(e.target.value)}>
              <option value="">{t('All visibility states','كل حالات الظهور','Tüm görünürlük durumları')}</option><option value="visible">{t('Visible','ظاهر','Görünür')}</option><option value="hidden">{t('Hidden','مخفي','Gizli')}</option>
            </select>
            {!categories&&<><select aria-label={t('Order','الترتيب','Sıralama')} value={sort} onChange={e=>setSort(e.target.value)}>
              <option value="asc">{t('Oldest first','الأقدم أولًا','En eski önce')}</option><option value="desc">{t('Newest first','الأحدث أولًا','En yeni önce')}</option><option value="manual">{t('Display order','ترتيب العرض','Görüntüleme sırası')}</option>
            </select><div className="capability-view" role="group" aria-label={t('View mode','طريقة العرض','Görünüm')}>
              {([['timeline',t('Timeline','الخط الزمني','Zaman çizelgesi')],['grid',t('Grid','شبكة','Izgara')],['list',t('List','قائمة','Liste')]] as const).map(([key,text])=><button key={key} className="action" aria-pressed={mode===key} onClick={()=>setMode(key)}>{text}</button>)}
            </div></>}
          </div>
          {!categories&&<div className="capability-tabs" role="group" aria-label={t('Categories','الفئات','Kategoriler')}>
            <button className="action" aria-pressed={!category} onClick={()=>setCategory('')}>{t('All','الكل','Tümü')}</button>
            {groups.map(g=><button key={g.id} className="action" aria-pressed={g.id===category} onClick={()=>setCategory(g.id)}>{g.label[lang]}</button>)}
          </div>}
        </div>
        {error?<p role="alert">{t('Journey management requires the Journey database migration and a working connection.','تتطلب إدارة الرحلة ترحيل قاعدة البيانات واتصالًا متاحًا.','Yolculuk yönetimi veritabanı geçişi ve çalışan bağlantı gerektirir.')} <button className="action" onClick={()=>reload(x=>x+1)}>{t('Retry','إعادة المحاولة','Yeniden dene')}</button></p>
         :loading?<p role="status">{t('Loading…','جارٍ التحميل…','Yükleniyor…')}</p>
         :!items.length?<p role="status">{t('No matching records.','لا توجد سجلات مطابقة.','Eşleşen kayıt yok.')}</p>
         :<ul className={'capability-list '+(categories||mode==='grid'?'capability-cards':'capability-rows')}>
          {items.map((row,i)=>{
            const previous=items[i-1];
            const milestone='title' in row?row:undefined;
            const year=milestone?journeyYear(milestone):'';
            const group=milestone?groups.find(g=>g.id===milestone.journey_category):undefined;
            const Icon=iconMap['icon' in row?row.icon:row.journey_icon??group?.icon??'flag'];
            return <li key={row.id}>
              {milestone&&mode==='timeline'&&sort!=='manual'&&(!previous||!('title' in previous)||year!==journeyYear(previous))&&<strong className="journey-year">{year||t('Undated','بلا تاريخ','Tarihsiz')}</strong>}
              <div className="capability-card-heading"><span className="capability-card-icon">{milestone?.image?<img src={imageUrl(milestone.image.src)} alt=""/>:<Icon aria-hidden/>}</span>
                <div><h2>{label(row)}</h2><p>{milestone?backgroundPeriod(milestone,lang,t('Present','حتى الآن','Günümüz')):t('Milestones','المحطات','Dönüm noktaları')+' '+rows.filter(m=>m.journey_category===row.id).length}</p></div></div>
              <div className="capability-meta"><span className="capability-status" data-visible={row.visible}>{row.visible?t('Visible','ظاهر','Görünür'):t('Hidden','مخفي','Gizli')}</span>
                {group&&<span>{group.label[lang]}</span>}{milestone?.journey_featured&&<span>{t('Featured','مميزة','Öne çıkan')}</span>}</div>
              <div className="capability-actions">
                <button className="action" onClick={()=>{setPreview(row);dialog.current?.showModal();}}>{t('Preview','معاينة','Önizle')}</button>
                <button className="action" onClick={()=>setEdit(row)}>{t('Edit','تعديل','Düzenle')}</button>
              </div>
            </li>;
          })}
        </ul>}
      </>}
      <dialog ref={dialog} className="capability-dialog" aria-label={t('Preview','معاينة','Önizle')}>
        {preview&&<><h2>{label(preview)}</h2><p>{preview.description?.[lang]}</p>{'title' in preview&&<p>{preview.journey_detail?.[lang]}</p>}</>}
        <button className="action" onClick={()=>dialog.current?.close()}>{t('Close','إغلاق','Kapat')}</button>
      </dialog>
    </section>
  </Shell>;
}

function JourneyEditor({row,rows,categoryMode,groups,selectedCategory,originalLink,cancel,done}:{
  row?:Milestone|JourneyCategory; rows:Milestone[]; categoryMode:boolean; groups:JourneyCategory[]; selectedCategory:string;
  originalLink?:JourneyLink; cancel:()=>void; done:()=>void;
}) {
  const t=useCopy();
  const {lang}=useLanguage();
  const [tab,setTab]=useState(lang);
  const [id]=useState(()=>row?.id??crypto.randomUUID());
  const milestone=row&&'title' in row?row:undefined;
  const group=row&&'label' in row?row:undefined;
  const [title,setTitle]=useState(()=>milestone?.title??group?.label??blank());
  const [description,setDescription]=useState(()=>row?.description??blank());
  const [detail,setDetail]=useState(()=>milestone?.journey_detail??blank());
  const [location,setLocation]=useState(()=>milestone?.location??blank());
  const [place,setPlace]=useState(()=>milestone?.place??blank());
  const [image,setImage]=useState(milestone?.image);
  const [file,setFile]=useState<File>();
  const [filePreview,setFilePreview]=useState('');
  const [choices,setChoices]=useState<Choice[]>([]);
  const [dirty,setDirty]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [preview,setPreview]=useState(false);
  const lock=useRef(false);
  const confirmation=useRef<HTMLDialogElement>(null);
  const v=useValidation();
  useEffect(()=>{
    if(!dirty)return;
    const warn=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue='';};
    window.addEventListener('beforeunload',warn);
    return ()=>window.removeEventListener('beforeunload',warn);
  },[dirty]);
  useEffect(()=>{
    if(!file)return;
    const url=URL.createObjectURL(file);
    setFilePreview(url);
    return ()=>URL.revokeObjectURL(url);
  },[file]);
  useEffect(()=>{
    if(categoryMode||!client)return;
    const api=client;
    const abort=new AbortController();
    type Row={id:string;title:Localized;visible:boolean};
    void Promise.all([
      api.from('projects').select('id,title,visible').order('position').abortSignal(abort.signal).returns<Row[]>(),
      api.from('achievements').select('id,title,visible').order('position').abortSignal(abort.signal).returns<Row[]>(),
      api.from('background').select('id,title,visible,section').neq('section','journey').order('position').abortSignal(abort.signal).returns<(Row&{section:string})[]>(),
    ]).then(([a,b,c])=>{
      if(abort.signal.aborted)return;
      setChoices([...(a.data??[]).map(r=>({...r,target:'project' as const,target_id:r.id,target_section:''})),
        ...(b.data??[]).map(r=>({...r,target:'achievement' as const,target_id:r.id,target_section:''})),
        ...(c.data??[]).map(r=>({...r,target:'background' as const,target_id:r.id,target_section:r.section}))]);
    });
    return ()=>abort.abort();
  },[categoryMode]);
  async function write(draft:Record<string,unknown>|null,next:JourneyLink|null) {
    if(lock.current)return;
    lock.current=true;setBusy(true);setError('');
    try{
      if(!client||await access()!=='owner')throw Error('unavailable');
      if(!categoryMode && draft && file){
        const uploaded=await uploadPhoto(file,'journey/'+id.toLowerCase().replace(/[^a-z0-9_-]/g,'-'));
        draft={...draft,image:{src:uploaded.path,alt:title}};
      }
      const result=categoryMode
        ?await client.rpc('write_journey_category',{prior:row??null,draft})
        :await client.rpc('write_journey',{prior:row??null,draft,prior_link:originalLink??null,next_link:next});
      if(result.error){
        if(result.error.code==='40001'){setError(t('This record changed elsewhere. Keep a copy of your edits before reopening.','تغيّر السجل في مكان آخر. احتفظ بنسخة من تعديلاتك قبل إعادة فتحه.','Kayıt başka yerde değişti. Yeniden açmadan önce düzenlemelerinizi kopyalayın.'));return;}
        if(result.error.code==='23503'){setError(t('This category still has associated milestones.','لا تزال محطات مرتبطة بهذه الفئة.','Bu kategoriye bağlı dönüm noktaları var.'));return;}
        throw result.error;
      }
      if(result.data!==id)throw Error('unconfirmed');
      setDirty(false);done();
    }catch{setError(t('The change could not be confirmed. Your inputs are preserved.','تعذر تأكيد العملية. بقيت مدخلاتك محفوظة.','Değişiklik doğrulanamadı. Girdileriniz korundu.'));}
    finally{lock.current=false;setBusy(false);}
  }
  async function save(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    const form=event.currentTarget;
    const data=new FormData(form);
    const get=(key:string)=>String(data.get(key)??'').trim();
    const start=get('start'),end=get('end'),ongoing=data.has('ongoing');
    const position=Number(get('position'));
    const issues:Issues={position:get('position')?positionIssue(position):'required'};
    translations(issues,'title',title);
    translations(issues,'description',description,true);
    translations(issues,'detail',detail,true);
    translations(issues,'place',place,true);
    translations(issues,'location',location,true);
    if(start&&!periodPattern.test(start))issues.start='period';
    if(end&&!periodPattern.test(end))issues.end='period';
    if(end&&start&&end.slice(0,4)<start.slice(0,4))issues.end='dateOrder';
    if(end&&start&&end.length===7&&start.length===7&&end<start)issues.end='dateOrder';
    if(get('website'))issues.website=linkIssue(get('website'));
    if(get('image'))issues.image=linkIssue(get('image'));
    if(file&&!await validPhoto(file))issues.file='image';
    if(!v.check(form,setTab,issues))return;
    if(file&&!window.confirm(t('The uploaded image will be public by URL. Continue?','ستتاح الصورة للعامة عبر رابطها. هل تتابع؟','Yüklenen görsel bağlantısıyla herkese açık olacak. Devam edilsin mi?')))return;
    if(categoryMode){await write({id,label:title,description,icon:get('icon')||'flag',position,visible:data.has('visible')},null);return;}
    const reused=rows.find(r=>r.id===get('existing-image')&&r.image)?.image;
    const reference=choices.find(c=>linkKey(c)===get('related'));
    const next=reference?{section:'journey' as const,milestone:id,target:reference.target,target_id:reference.target_id,target_section:reference.target_section}
      :originalLink&&get('related')===linkKey(originalLink)?originalLink:null;
    await write({id,section:'journey',title,description,place,position,location,period:milestone?.period??'',
      journey_detail:detail,journey_category:get('category')||null,journey_icon:get('icon')||null,journey_featured:data.has('featured'),
      visible:data.has('visible'),isDemo:data.has('demo'),start_period:start||null,end_period:ongoing?null:end||null,ongoing,
      website:get('website')||null,image:get('image')?{src:get('image'),alt:title}:reused?{src:reused.src,alt:title}:image??null},next);
  }
  function copy(key:string,label:string,value:Localized,change:(v:Localized)=>void,required=false,multiline=false){
    const props={dir:tab==='ar'?'rtl':'ltr',lang:tab,value:value[tab],required,...v.props(key+'.'+tab),onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement>)=>change({...value,[tab]:e.target.value})};
    return <label><FieldLabel optional={!required}>{label}</FieldLabel>{multiline?<textarea rows={3} {...props}/>:<input {...props}/>} {v.note(key+'.'+tab)}</label>;
  }
  const iconNames=[t('Milestone','محطة','Dönüm noktası'),t('Education','تعليم','Eğitim'),t('Work','عمل','İş'),t('Award','جائزة','Ödül'),t('Community','مجتمع','Topluluk')];
  const close=()=>{if(!dirty||window.confirm(t('Discard unsaved changes?','تجاهل التعديلات؟','Kaydedilmemiş değişiklikler silinsin mi?')))cancel();};
  return <div className="capability-editor">
    <form className="capability-form" noValidate onChange={()=>setDirty(true)} onSubmit={save}>
      <fieldset disabled={busy}>
        <legend>{t('Translations','الترجمات','Çeviriler')}</legend>
        <div className="capability-tabs" role="group" aria-label={t('Translation language','لغة الترجمة','Çeviri dili')}>{languages.map(l=><button key={l} type="button" className="action" aria-pressed={tab===l} onClick={()=>setTab(l)}>{l.toUpperCase()}{v.count(l)}</button>)}</div>
        <div className="capability-grid">
          {copy('title',t('Title','العنوان','Başlık'),title,setTitle,true)}
          {!categoryMode&&copy('place',t('Context','السياق','Bağlam'),place,setPlace)}
          {copy('description',t('Short description','وصف مختصر','Kısa açıklama'),description,setDescription,false,true)}
          {!categoryMode&&copy('detail',t('Detailed description','وصف مفصل','Ayrıntılı açıklama'),detail,setDetail,false,true)}
          {!categoryMode&&copy('location',t('Location','الموقع','Konum'),location,setLocation)}
        </div>
      </fieldset>
      <fieldset disabled={busy}>
        <legend>{t('Details','التفاصيل','Ayrıntılar')}</legend>
        <div className="capability-grid">
          <label><FieldLabel>{t('Display order','ترتيب العرض','Görüntüleme sırası')}</FieldLabel><input name="position" type="number" defaultValue={row?.position??0} min="0" {...v.props('position')}/>{v.note('position')}</label>
          <label>{t('Icon','الأيقونة','Simge')}<select name="icon" defaultValue={milestone?.journey_icon??group?.icon??''}><option value="">{t('Default','افتراضي','Varsayılan')}</option>{journeyIcons.map((i,n)=><option key={i} value={i}>{iconNames[n]}</option>)}</select></label>
          {!categoryMode&&<>
            <label>{t('Category','الفئة','Kategori')}<select name="category" defaultValue={milestone?.journey_category??selectedCategory}><option value="">{t('Uncategorized','دون فئة','Kategorisiz')}</option>{groups.map(c=><option key={c.id} value={c.id}>{c.label[lang]}</option>)}</select></label>
            <label>{t('External HTTPS link','رابط HTTPS خارجي','Harici HTTPS bağlantısı')}<input dir="ltr" name="website" type="url" defaultValue={milestone?.website??''} {...v.props('website')}/>{v.note('website')}</label>
            <label>{t('Start date','تاريخ البدء','Başlangıç tarihi')}<input name="start" dir="ltr" placeholder="YYYY / YYYY-MM" defaultValue={milestone?.start_period??''} {...v.props('start')}/>{v.note('start')}</label>
            <label>{t('End date','تاريخ الانتهاء','Bitiş tarihi')}<input name="end" dir="ltr" placeholder="YYYY / YYYY-MM" defaultValue={milestone?.end_period??''} {...v.props('end')}/>{v.note('end')}</label>
          </>}
        </div>
        {milestone?.period&&!milestone.start_period&&<p>{t('Original period','الفترة الأصلية','Özgün dönem')} <bdi>{milestone.period}</bdi></p>}
      </fieldset>
      {!categoryMode&&<fieldset disabled={busy}>
        <legend>{t('Image and related content','الصورة والمحتوى المرتبط','Görsel ve ilişkili içerik')}</legend>
        <div className="capability-grid">
          <label>{t('Upload image','رفع صورة','Görsel yükle')}<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" {...v.props('file')} onChange={e=>setFile(e.target.files?.[0])}/>{v.note('file')}</label>
          <label>{t('External image HTTPS URL','رابط صورة HTTPS خارجي','Harici görsel HTTPS adresi')}<input name="image" dir="ltr" type="url" {...v.props('image')}/>{v.note('image')}</label>
          {rows.some(r=>r.image)&&<label>{t('Reuse a Journey image','إعادة استخدام صورة من الرحلة','Yolculuk görselini yeniden kullan')}<select name="existing-image"><option value="">{t('None','لا يوجد','Yok')}</option>{rows.filter(r=>r.image).map(r=><option key={r.id} value={r.id}>{r.title[lang]}</option>)}</select></label>}
          <label>{t('Related record','السجل المرتبط','İlişkili kayıt')}<select name="related" defaultValue={originalLink?linkKey(originalLink):''}>
            <option value="">{t('None','لا يوجد','Yok')}</option>
            {originalLink&&!choices.some(c=>linkKey(c)===linkKey(originalLink))&&<option value={linkKey(originalLink)}>{t('Existing reference','مرجع موجود','Mevcut bağlantı')}</option>}
            {choices.map(c=><option key={linkKey(c)} value={linkKey(c)}>{c.title[lang]}{!c.visible?' · '+t('Hidden','مخفي','Gizli'):''}</option>)}
          </select></label>
          {(file||image)&&<div><img className="journey-image" src={file?filePreview:image?imageUrl(image.src):undefined} alt=""/>
            <button type="button" className="action" onClick={()=>{setFile(undefined);setImage(undefined);setDirty(true);}}>{t('Remove image','إزالة الصورة','Görseli kaldır')}</button></div>}
        </div>
      </fieldset>}
      <fieldset disabled={busy}>
        <legend>{t('Visibility and presentation','الظهور والعرض','Görünürlük ve sunum')}</legend>
        <div className="capability-switches">
          <label><input type="checkbox" name="visible" defaultChecked={row?.visible??false}/>{t('Visible','ظاهر','Görünür')}</label>
          {!categoryMode&&<>
            <label><input type="checkbox" name="featured" defaultChecked={milestone?.journey_featured??false}/>{t('Featured','مميزة','Öne çıkan')}</label>
            <label><input type="checkbox" name="demo" defaultChecked={milestone?.isDemo??false}/>{t('Demonstration','تجريبي','Gösterim')}</label>
            <label><input type="checkbox" name="ongoing" defaultChecked={milestone?.ongoing??false}/>{t('Ongoing','مستمرة','Devam ediyor')}</label>
          </>}
        </div>
      </fieldset>
      {error&&<p role="alert">{error}</p>}
      {preview&&<section className="capability-preview"><h2>{title[tab]}</h2><p>{description[tab]}</p><p>{detail[tab]}</p></section>}
      <div className="capability-actions capability-form-actions">
        <button className="action visit" disabled={busy}>{busy?t('Saving…','جارٍ الحفظ…','Kaydediliyor…'):t('Save','حفظ','Kaydet')}</button>
        <button type="button" className="action" aria-expanded={preview} onClick={()=>setPreview(!preview)}>{t('Draft preview','معاينة المسودة','Taslak önizleme')}</button>
        <button type="button" className="action" disabled={busy} onClick={close}>{t('Cancel','إلغاء','İptal')}</button>
        {row&&<button type="button" className="action" disabled={busy} onClick={()=>confirmation.current?.showModal()}>{t('Delete','حذف','Sil')}</button>}
      </div>
    </form>
    <dialog className="capability-dialog" ref={confirmation} aria-label={t('Confirm deletion','تأكيد الحذف','Silme onayı')}>
      <p>{t('Delete this record permanently? Shared images will be kept.','حذف هذا السجل نهائيًا؟ ستبقى الصور المشتركة.','Bu kayıt kalıcı olarak silinsin mi? Paylaşılan görseller korunur.')}</p>
      <button className="action" onClick={()=>confirmation.current?.close()}>{t('Cancel','إلغاء','İptal')}</button>
      <button className="action" onClick={()=>{confirmation.current?.close();void write(null,null);}}>{t('Delete','حذف','Sil')}</button>
    </dialog>
  </div>;
}