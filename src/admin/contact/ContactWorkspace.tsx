import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AtSign, Globe2, LayoutGrid, List, Plus, Search } from 'lucide-react';
import { access, client } from '../session';
import { useCopy } from '../useCopy';
import { Shell } from '../Shell';
import { useLanguage } from '../../providers/LanguageContext';
import { languages, type Localized } from '../../content/i18n';
import { blank, contactKinds, contactHref, copyReady, placements, platforms, type Placement } from '../../content/contact';
import { FieldLabel } from '../../forms/FieldLabel';
import { positionIssue, translations, useValidation, type Issues } from '../../forms/validation';
import '../capabilities/capabilities.css';
import './contact.css';

type Tab='channels'|'socials'|'content'|'placement';
type Channel={id:string;kind:string;label:Localized;description:Localized|null;value:string;localized_value:Localized|null;icon:string;position:number;visible:boolean;draft:boolean;preferred:boolean;placements:Placement[];revision:number};
type Social={label:string;platform:string|null;display_name:string|null;username:string|null;translated_label:Localized|null;description:Localized|null;url:string|null;icon:string;featured:boolean;draft:boolean;visible:boolean;position:number;placements:Placement[];revision:number};
type PageCopy={page:'contactCopy';key:string;value:Localized;position:number;visible:boolean};
type Subject={id:string;label:Localized;position:number;visible:boolean};
type Row={type:'channel';row:Channel}|{type:'social';row:Social}|{type:'copy';row:PageCopy}|{type:'subject';row:Subject};
type RecordType=Row['type'];

const fields=[
 ['heading','Page title','عنوان الصفحة','Sayfa başlığı'],['subtitle','Subtitle','العنوان الفرعي','Alt başlık'],
 ['intro','Introduction','المقدمة','Giriş'],['professional','Professional collaboration','التعاون المهني','Mesleki iş birliği'],
 ['research','Academic and research collaboration','التعاون الأكاديمي والبحثي','Akademik ve araştırma iş birliği'],
 ['draftNote','Contact instructions','تعليمات التواصل','İletişim talimatları'],['status','Availability message','رسالة التفرّغ','Uygunluk mesajı'],
 ['closing','Closing message','الرسالة الختامية','Kapanış mesajı'],
 ['send','Composer title','عنوان محرر الرسالة','İleti başlığı'],['info','Information title','عنوان المعلومات','Bilgi başlığı'],
 ['infoIntro','Information introduction','مقدمة المعلومات','Bilgi girişi'],['availability','Availability heading','عنوان التفرّغ','Uygunluk başlığı'],
 ['collaboration','Existing collaboration message','رسالة التعاون الحالية','Mevcut iş birliği mesajı'],
 ['quick','Contact purposes heading','عنوان أغراض التواصل','İletişim amaçları başlığı'],['choose','Contact purposes instructions','تعليمات أغراض التواصل','İletişim amaçları talimatı'],
 ['online','Social heading','عنوان الروابط الاجتماعية','Sosyal bağlantılar başlığı'],['connect','Social introduction','مقدمة الروابط الاجتماعية','Sosyal bağlantılar girişi'],
] as const;
const optional=(value:Localized)=>Object.values(value).some(word=>word.trim())?value:null;
const safeKinds={
 email:/^[A-Za-z0-9.!+_%-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/,
 phone:/^\+?\d{7,15}$/,
 whatsapp:/^https:\/\/wa\.me\/\d{7,15}\/?$/,
 telegram:/^https:\/\/t\.me\/[A-Za-z0-9_]{5,32}\/?$/,
 location:/^[^<>\p{Cc}]+$/u,
} as const;
const validValue=(kind:string,value:string)=>kind in safeKinds?safeKinds[kind as keyof typeof safeKinds].test(value):Boolean(contactHref(kind,value));
const keyFor=(item:Row)=>item.type==='social'?item.row.label:item.type==='copy'?item.row.key:item.row.id;
const ready=(item:Row)=>{
 if(item.type==='social')return copyReady(item.row.translated_label)&&copyReady(item.row.description)&&!!item.row.url&&validValue('social',item.row.url);
 if(item.type==='channel')return copyReady(item.row.label,true)&&copyReady(item.row.description)&&validValue(item.row.kind,item.row.value)&&(item.row.kind!=='location'||copyReady(item.row.localized_value,true));
 if(item.type==='copy')return copyReady(item.row.value,true);
 return copyReady(item.row.label,true);
};
const isPublic=(item:Row)=>item.row.visible&&ready(item)&&(!('draft' in item.row)||!item.row.draft);
const matchTable={channel:'contact_channels',social:'social_links',copy:'page_content',subject:'subjects'} as const;
function errorCode(error:unknown) {
 return typeof error==='object'&&error!==null&&'code' in error?String(error.code):'';
}

export function ContactWorkspace() {
 const t=useCopy();
 const {lang}=useLanguage();
 const title=t('Contact & Social Links','التواصل والروابط الاجتماعية','İletişim ve sosyal bağlantılar');
 const [tab,setTab]=useState<Tab>('channels');
 const [channels,setChannels]=useState<Channel[]>([]);
 const [socials,setSocials]=useState<Social[]>([]);
 const [copy,setCopy]=useState<PageCopy[]>([]);
 const [subjects,setSubjects]=useState<Subject[]>([]);
 const [working,setWorking]=useState(true);
 const [failed,setFailed]=useState(false);
 const [refresh,setRefresh]=useState(0);
 const [search,setSearch]=useState('');
 const [visibility,setVisibility]=useState('');
 const [sort,setSort]=useState('position');
 const [platformFilter,setPlatformFilter]=useState('');
 const [view,setView]=useState('cards');
 const [editor,setEditor]=useState<{type:RecordType;item?:Row;field?:string}>();
 const [preview,setPreview]=useState<Row>();
 const [notice,setNotice]=useState('');
 const dialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{
   const api=client;
   if(!api)return;
   const abort=new AbortController();
   async function load(){
     if(!api)return;
     const [a,b,c,d]=await Promise.all([
       api.from('contact_channels').select('*').order('position').order('id').abortSignal(abort.signal).returns<Channel[]>(),
       api.from('social_links').select('*').order('position').order('label').abortSignal(abort.signal).returns<Social[]>(),
       api.from('page_content').select('*').eq('page','contactCopy').order('position').abortSignal(abort.signal).returns<PageCopy[]>(),
       api.from('subjects').select('*').order('position').order('id').abortSignal(abort.signal).returns<Subject[]>(),
     ]);
     if(abort.signal.aborted)return;
     setFailed(Boolean(a.error||b.error||c.error||d.error));setWorking(false);
     setChannels(a.data??[]);setSocials(b.data??[]);setCopy(c.data??[]);setSubjects(d.data??[]);
   }
   void load();
   return ()=>abort.abort();
 },[refresh]);
 const tabs=[
  ['channels',t('Contact Details','بيانات التواصل','İletişim bilgileri')],
  ['socials',t('Social & Professional Links','الروابط الاجتماعية والمهنية','Sosyal ve profesyonel bağlantılar')],
  ['content',t('Contact Page Content','محتوى صفحة التواصل','İletişim sayfası içeriği')],
  ['placement',t('Visibility & Placement','الظهور والمواضع','Görünürlük ve yerleşim')],
 ] as const;
 const named=(item:Row)=>{
   if(item.type==='social')return item.row.translated_label?.[lang]||item.row.display_name||item.row.platform||item.row.label;
   if(item.type==='copy'){
     const names=fields.find(f=>f[0]===item.row.key);
     return names?t(names[1],names[2],names[3]):item.row.key;
   }
   return item.row.label[lang]||t('Untitled','بلا عنوان','Başlıksız');
 };
 const channelRows=channels.map(row=>({type:'channel' as const,row}));
 const socialRows=socials.map(row=>({type:'social' as const,row}));
 const records:Row[]=[...channelRows,...socialRows];
 const activeRows:Row[]=tab==='channels'?channelRows:tab==='socials'?socialRows:tab==='placement'?records:subjects.map(row=>({type:'subject',row}));
 const shown=activeRows.filter(item=>{
   const terms=item.type==='social'?[item.row.username,item.row.url,item.row.platform]:item.type==='channel'?[item.row.value,item.row.kind]:[];
   return [named(item), ...terms].some(s=>s?.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()))
    &&(!visibility||isPublic(item)===(visibility==='public'))
    &&(!platformFilter||item.type==='social'&&(item.row.platform??item.row.label)===platformFilter);
 }).sort((a,b)=>sort==='name'?named(a).localeCompare(named(b),lang):sort==='descending'?b.row.position-a.row.position:a.row.position-b.row.position);
 const closed=()=>{setEditor(undefined);setRefresh(n=>n+1);setNotice(t('Changes saved.','حُفظت التغييرات.','Değişiklikler kaydedildi.'));};
 function card(item:Row){
   const Icon=item.type==='social'?Globe2:AtSign;
   return <li key={item.type+':'+keyFor(item)}>
     <div className="capability-card-heading"><span className="capability-card-icon"><Icon aria-hidden/></span><div>
       <h2>{named(item)}</h2><p dir="auto">{item.type==='social'?item.row.platform??item.row.label:item.type==='channel'?item.row.kind:''}</p>
     </div></div>
     <div className="capability-meta">
       <span className="capability-status" data-visible={isPublic(item)}>{isPublic(item)?t('Public','عام','Herkese açık'):t('Private','خاص','Özel')}</span>
       <span>{item.row.visible?t('Visible','ظاهر','Görünür'):t('Hidden','مخفي','Gizli')}</span>
       <span>{t('Order','الترتيب','Sıra')} {item.row.position}</span>
       <span>{ready(item)?t('Ready for public display','جاهز للعرض','Yayıma hazır'):t('Incomplete','غير مكتمل','Eksik')}</span>
       {'draft' in item.row&&item.row.draft&&<span>{t('Draft','مسودة','Taslak')}</span>}
       {item.type==='social'&&item.row.featured&&<span>{t('Featured','مميز','Öne çıkan')}</span>}
       {item.type==='channel'&&item.row.preferred&&<span>{t('Preferred','مفضّل','Tercih edilen')}</span>}
     </div>
     {tab==='placement'&&'placements' in item.row&&<p>{item.row.placements.map(p=>placementName(p,t)).join(' · ')||t('No public placement','دون مواضع عامة','Herkese açık yerleşim yok')}</p>}
     <div className="capability-actions">
       <button className="action" onClick={()=>{setPreview(item);dialog.current?.showModal();}}>{t('Preview','معاينة','Önizle')}</button>
       <button className="action" onClick={()=>setEditor({type:item.type,item})}>{t('Edit','تعديل','Düzenle')}</button>
     </div>
   </li>;
 }
 const addType=tab==='channels'?'channel':tab==='socials'?'social':tab==='content'?'subject':undefined;
 return <Shell title={title}><section className="capability-workspace contact-workspace">
   <div className="capability-heading"><h1>{title}</h1>
     {!editor&&addType&&<button className="action visit" disabled={working||failed} onClick={()=>setEditor({type:addType})}><Plus aria-hidden/>{addType==='channel'?t('Add channel','إضافة قناة','Kanal ekle'):addType==='social'?t('Add link','إضافة رابط','Bağlantı ekle'):t('Add purpose','إضافة غرض','Amaç ekle')}</button>}
   </div>
   {editor?<Editor key={editor.item?keyFor(editor.item):editor.field??editor.type} {...editor} done={closed} cancel={()=>setEditor(undefined)}/>:<>
     <div className="capability-tabs contact-admin-tabs" role="group" aria-label={title}>{tabs.map(([key,label])=><button key={key} className="action" aria-pressed={tab===key} onClick={()=>{setTab(key);setSearch('');setVisibility('');setPlatformFilter('');setNotice('');}}>{label}</button>)}</div>
     {notice&&<p role="status">{notice}</p>}
     {working?<p role="status">{t('Loading…','جارٍ التحميل…','Yükleniyor…')}</p>:failed?<p role="alert">{t('The contact workspace could not load. It requires the contact migration.','تعذر تحميل مساحة التواصل. يلزم ترحيل التواصل.','İletişim alanı yüklenemedi. Veritabanı geçişi gerekir.')} <button className="action" onClick={()=>{setWorking(true);setRefresh(n=>n+1);}}>{t('Retry','إعادة المحاولة','Yeniden dene')}</button></p>:<>
       <dl className="capability-summary">
        <div><dt>{tabs[0][1]}</dt><dd>{channels.length}</dd></div><div><dt>{tabs[1][1]}</dt><dd>{socials.length}</dd></div>
        <div><dt>{t('Public','عام','Herkese açık')}</dt><dd>{records.filter(isPublic).length}</dd></div><div><dt>{t('Private','خاص','Özel')}</dt><dd>{records.filter(item=>!isPublic(item)).length}</dd></div>
       </dl>
       {tab==='content'&&<div className="contact-copy-grid">{fields.map(([key,en,ar,tr])=>{
         const row=copy.find(c=>c.key===key);
         return <button key={key} className="action" onClick={()=>setEditor({type:'copy',field:key,item:row?{type:'copy',row}:undefined})}>
           <strong>{t(en,ar,tr)}</strong>
           {row&&<span>{row.visible?t('Visible','ظاهر','Görünür'):t('Hidden','مخفي','Gizli')}</span>}
           <span>{row?.visible&&copyReady(row.value,true)?t('Public','عام','Herkese açık'):t('Not public','غير منشور','Herkese açık değil')}</span>
         </button>;
       })}</div>}
       <div className="capability-toolbar"><div className="capability-filters">
         <label className="capability-search"><Search aria-hidden/><input type="search" aria-label={t('Search','بحث','Ara')} value={search} onChange={e=>setSearch(e.target.value)}/></label>
         <select aria-label={t('Visibility','الظهور','Görünürlük')} value={visibility} onChange={e=>setVisibility(e.target.value)}>
           <option value="">{t('All items','كل العناصر','Tüm öğeler')}</option><option value="public">{t('Public','عام','Herkese açık')}</option><option value="private">{t('Private','خاص','Özel')}</option>
         </select>
         {tab==='socials'&&<select aria-label={t('Platform','المنصة','Platform')} value={platformFilter} onChange={e=>setPlatformFilter(e.target.value)}>
           <option value="">{t('All platforms','كل المنصات','Tüm platformlar')}</option>{[...new Set(socials.map(r=>r.platform??r.label))].sort().map(p=><option key={p}>{p}</option>)}
         </select>}
         <select aria-label={t('Sort by','الترتيب حسب','Sıralama')} value={sort} onChange={e=>setSort(e.target.value)}>
           <option value="position">{t('Display order','ترتيب العرض','Görüntüleme sırası')}</option><option value="descending">{t('Reverse order','ترتيب عكسي','Ters sıra')}</option><option value="name">{t('Name','الاسم','Ad')}</option>
         </select>
         <div className="capability-view" role="group" aria-label={t('View mode','وضع العرض','Görünüm')}>
           <button className="action" aria-pressed={view==='cards'} onClick={()=>setView('cards')}><LayoutGrid aria-hidden/>{t('Cards','بطاقات','Kartlar')}</button>
           <button className="action" aria-pressed={view==='list'} onClick={()=>setView('list')}><List aria-hidden/>{t('List','قائمة','Liste')}</button>
         </div>
       </div></div>
       {tab==='content'&&<h2>{t('Contact purposes','أغراض التواصل','İletişim amaçları')}</h2>}
       {shown.length?<ul className={'capability-list '+(view==='cards'?'capability-cards':'capability-rows')}>{shown.map(card)}</ul>:<p role="status">{t('No matching items.','لا توجد عناصر مطابقة.','Eşleşen öğe yok.')}</p>}
     </>}
   </>}
   <dialog ref={dialog} className="capability-dialog" aria-label={t('Preview','معاينة','Önizle')}>
     {preview&&<><h2>{named(preview)}</h2>{preview.type==='channel'&&<p dir="auto">{preview.row.localized_value?.[lang]??preview.row.value}</p>}
       {preview.type==='social'&&<p dir="ltr">{preview.row.url}</p>}
       {'description' in preview.row&&preview.row.description&&<p>{preview.row.description[lang]}</p>}</>}
     <button className="action" onClick={()=>dialog.current?.close()}>{t('Close','إغلاق','Kapat')}</button>
   </dialog>
 </section></Shell>;
}

function placementName(place:Placement,t:ReturnType<typeof useCopy>){
 const names={home:t('Home','الرئيسية','Ana sayfa'),about:t('About','من أنا','Hakkımda'),
  contact:t('Contact','التواصل','İletişim'),footer:t('Footer','تذييل الموقع','Alt bilgi'),profile:t('Profile section','قسم الملف الشخصي','Profil bölümü')};
 return names[place];
}

function Editor({type,item,field,cancel,done}:{type:RecordType;item?:Row;field?:string;cancel:()=>void;done:()=>void}){
 const t=useCopy();
 const {lang}=useLanguage();
 const [tab,setTab]=useState(lang);
 const channel=item?.type==='channel'?item.row:undefined;
 const social=item?.type==='social'?item.row:undefined;
 const subject=item?.type==='subject'?item.row:undefined;
 const copy=item?.type==='copy'?item.row:undefined;
 const [id]=useState(()=>item?keyFor(item):field??crypto.randomUUID());
 const [label,setLabel]=useState(()=>channel?.label??social?.translated_label??subject?.label??copy?.value??blank());
 const [description,setDescription]=useState(()=>channel?.description??social?.description??blank());
 const [kind,setKind]=useState(channel?.kind??'email');
 const [location,setLocation]=useState(()=>channel?.localized_value??blank());
 const [targetValue,setTargetValue]=useState(channel?.value??social?.url??'');
 const [platform,setPlatform]=useState(social?.platform??social?.label??'LinkedIn');
 const [custom,setCustom]=useState(!platforms.includes((social?.platform??social?.label??'LinkedIn') as typeof platforms[number]));
 const [dirty,setDirty]=useState(false);
 const [busy,setBusy]=useState(false);
 const [preview,setPreview]=useState(false);
 const [error,setError]=useState('');
 const lock=useRef(false);
 const confirm=useRef<HTMLDialogElement>(null);
 const v=useValidation();
 const managed=type==='channel'||type==='social';
 const labelTitle=type==='copy'?t('Text','النص','Metin'):t('Display label','تسمية العرض','Görünen etiket');
 const currentField=fields.find(f=>f[0]===id);
 useEffect(()=>{
   if(!dirty)return;
   const warn=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue='';};
   window.addEventListener('beforeunload',warn);
   return ()=>window.removeEventListener('beforeunload',warn);
 },[dirty]);
 async function write(draft:Record<string,unknown>|null) {
   if(lock.current)return;
   lock.current=true;setBusy(true);setError('');
   try{
     if(!client||await access()!=='owner')throw Error('Unavailable');
     const original=item?.row;
     const table=client.from(matchTable[type]);
     if(!original){
       if(!draft)throw Error('Missing draft');
       const result=await table.insert(draft);
       if(result.error)throw result.error;
     }else{
       let change=(draft?table.update(draft):table.delete()).eq(type==='social'?'label':type==='copy'?'key':'id',id);
       if(type==='copy')change=change.eq('page','contactCopy');
       if('revision' in original)change=change.eq('revision',original.revision);
       else{
         change=change.eq('visible',original.visible).eq('position',original.position);
         const column='value' in original?'value':'label';
         change=change.eq(column,JSON.stringify(column==='value'&&'value' in original?original.value:'label' in original?original.label:null));
       }
       const result=await change.select(type==='social'?'label':type==='copy'?'key':'id').maybeSingle();
       if(result.error)throw result.error;
       if(!result.data){setError(t('This record changed elsewhere. Your inputs are preserved.','تغيّر السجل في مكان آخر. بقيت مدخلاتك محفوظة.','Kayıt başka yerde değişti. Girdileriniz korundu.'));return;}
     }
     setDirty(false);done();
   }catch(error){
     setError(errorCode(error)==='23505'?t('This account, contact value, or preferred channel is already registered.','الحساب أو قيمة التواصل أو القناة المفضلة مسجّلة بالفعل.','Hesap, iletişim değeri veya tercih edilen kanal zaten kayıtlı.'):
       t('The change could not be confirmed. Your inputs are preserved.','تعذر تأكيد التغيير. بقيت مدخلاتك محفوظة.','Değişiklik doğrulanamadı. Girdileriniz korundu.'));
   }finally{lock.current=false;setBusy(false);}
 }
 async function save(event:FormEvent<HTMLFormElement>){
   event.preventDefault();
   const data=new FormData(event.currentTarget);
   const get=(key:string)=>String(data.get(key)??'').trim();
   const position=Number(get('position'));
   const visible=data.has('visible'),draft=data.has('draft');
   const value=type==='channel'&&kind==='location'?languages.map(l=>location[l].trim()).find(Boolean)??'':get('value');
   const issues:Issues={position:get('position')?positionIssue(position):'required'};
   if(visible&&!draft){translations(issues,'label',label,type==='social');translations(issues,'description',description,true);if(type==='channel'&&kind==='location')translations(issues,'location',location);}
   if(managed&&!validValue(type==='social'?'social':kind,value)){
     if(type==='channel'&&kind==='location')issues['location.'+tab]='required';
     else issues.value=type==='social'||kind==='website'||kind==='custom'||kind==='whatsapp'||kind==='telegram'?'https':kind==='email'?'email':'required';
   }
   if(type==='social'&&!platform.trim())issues.platform='required';
   if(type==='social'&&!get('account'))issues.account='required';
   if(!v.check(event.currentTarget,setTab,issues))return;
   const base={position,visible};
   const place={draft,placements:data.getAll('placement'),icon:get('icon')||'auto'};
   if(type==='channel')await write({...base,...place,id,kind,label,description:optional(description),value,localized_value:kind==='location'?location:null,preferred:data.has('preferred')});
   else if(type==='social')await write({...base,...place,label:id,platform:platform.trim(),display_name:get('account'),username:get('username')||null,
     translated_label:optional(label),description:optional(description),url:value,featured:data.has('featured')});
   else if(type==='copy')await write({...base,page:'contactCopy',key:id,value:label});
   else await write({...base,id,label});
 }
 const translate=(key:string,title:string,value:Localized,change:(value:Localized)=>void,required=false)=><label>
   <FieldLabel optional={!required}>{title}</FieldLabel>
   <textarea rows={type==='copy'?5:2} lang={tab} dir={tab==='ar'?'rtl':'ltr'} value={value[tab]} {...v.props(key+'.'+tab)}
     onChange={e=>change({...value,[tab]:e.target.value})}/>{v.note(key+'.'+tab)}</label>;
 const iconNames=[['auto',t('Platform default','أيقونة المنصة','Platform simgesi')],['mail',t('Mail','بريد','E-posta')],['phone',t('Phone','هاتف','Telefon')],['pin',t('Location','الموقع','Konum')],['link',t('Link','رابط','Bağlantı')],['message',t('Message','رسالة','Mesaj')]];
 return <div className="capability-editor"><form noValidate className="capability-form" onChange={()=>setDirty(true)} onSubmit={save}>
   <fieldset disabled={busy}>
     <legend>{currentField?t(currentField[1],currentField[2],currentField[3]):t('Translations','الترجمات','Çeviriler')}</legend>
     <div className="capability-tabs" role="group" aria-label={t('Translation language','لغة الترجمة','Çeviri dili')}>{languages.map(l=><button key={l} type="button" className="action" aria-pressed={tab===l} onClick={()=>setTab(l)}>{l.toUpperCase()}{v.count(l)}{label[l].trim()&&<span aria-label={t('Translation entered','أُدخلت الترجمة','Çeviri girildi')}> ✓</span>}</button>)}</div>
     <div className="capability-grid">{translate('label',labelTitle,label,setLabel,type!=='social')}{managed&&translate('description',t('Description','الوصف','Açıklama'),description,setDescription)}{type==='channel'&&kind==='location'&&translate('location',t('City and country','المدينة والدولة','Şehir ve ülke'),location,setLocation,true)}</div>
   </fieldset>
   <fieldset disabled={busy}>
     <legend>{t('Details','التفاصيل','Ayrıntılar')}</legend>
     <div className="capability-grid">
       {type==='channel'&&<label>{t('Contact type','نوع التواصل','İletişim türü')}<select value={kind} onChange={e=>setKind(e.target.value)}>
         {contactKinds.map((k,i)=><option value={k} key={k}>{[t('Email','البريد الإلكتروني','E-posta'),t('Phone','الهاتف','Telefon'),'WhatsApp','Telegram',t('City and country','المدينة والدولة','Şehir ve ülke'),t('Website','الموقع','Web sitesi'),t('Custom','مخصص','Özel')][i]}</option>)}
       </select></label>}
       {type==='social'&&<>
         <label>{t('Platform','المنصة','Platform')}<select value={custom?'custom':platform} onChange={e=>{setCustom(e.target.value==='custom');setPlatform(e.target.value==='custom'?'':e.target.value);}}>
           {platforms.map(p=><option key={p}>{p}</option>)}<option value="custom">{t('Custom platform','منصة مخصصة','Özel platform')}</option></select></label>
         {custom&&<label>{t('Custom platform name','اسم المنصة المخصصة','Özel platform adı')}<input value={platform} maxLength={60} onChange={e=>setPlatform(e.target.value)} {...v.props('platform')}/>{v.note('platform')}</label>}
         <label><FieldLabel>{t('Account name','اسم الحساب','Hesap adı')}</FieldLabel><input name="account" maxLength={100} defaultValue={social?.display_name??social?.label??''} {...v.props('account')}/>{v.note('account')}</label>
         <label>{t('Username','اسم المستخدم','Kullanıcı adı')}<input dir="auto" name="username" maxLength={100} defaultValue={social?.username??''}/></label>
       </>}
       {managed&&<>{kind!=='location'&&<label><FieldLabel>{type==='social'?t('HTTPS URL','رابط HTTPS','HTTPS adresi'):t('Contact value','قيمة التواصل','İletişim değeri')}</FieldLabel>
         <input name="value" dir="auto" maxLength={2048} value={targetValue} onChange={e=>setTargetValue(e.target.value)} {...v.props('value')}/>{v.note('value')}</label>}
         <label>{t('Icon','الأيقونة','Simge')}<select name="icon" defaultValue={channel?.icon??social?.icon??'auto'}>{iconNames.map(([id,txt])=><option value={id} key={id}>{txt}</option>)}</select></label></>}
       <label><FieldLabel>{t('Display order','ترتيب العرض','Görüntüleme sırası')}</FieldLabel><input name="position" type="number" min={0} defaultValue={item?.row.position??0} {...v.props('position')}/>{v.note('position')}</label>
     </div>
   </fieldset>
   <fieldset disabled={busy}>
     <legend>{t('Visibility','الظهور','Görünürlük')}</legend>
     <div className="capability-switches">
       <label><input type="checkbox" name="visible" defaultChecked={item?.row.visible??false}/>{t('Public visibility','الظهور العام','Herkese açık görünürlük')}</label>
       {managed&&<label><input type="checkbox" name="draft" defaultChecked={channel?.draft??social?.draft??true}/>{t('Draft','مسودة','Taslak')}</label>}
       {type==='channel'&&<label><input type="checkbox" name="preferred" defaultChecked={channel?.preferred??false}/>{t('Preferred contact','قناة مفضلة','Tercih edilen iletişim')}</label>}
       {type==='social'&&<label><input type="checkbox" name="featured" defaultChecked={social?.featured??false}/>{t('Featured','مميز','Öne çıkan')}</label>}
     </div>
   </fieldset>
   {managed&&<fieldset disabled={busy}><legend>{t('Placements','مواضع العرض','Yerleşimler')}</legend>
     <div className="capability-switches">{placements.map(place=><label key={place}><input type="checkbox" name="placement" value={place}
       defaultChecked={(channel?.placements??social?.placements??['contact']).includes(place)}/>{placementName(place,t)}</label>)}</div>
   </fieldset>}
   {error&&<p role="alert">{error}</p>}
   {preview&&<section className="capability-preview" aria-label={t('Draft preview','معاينة المسودة','Taslak önizleme')}>
     <h2 dir="auto">{label[tab]||(type==='social'?platform:labelTitle)}</h2>{managed&&<p dir="auto">{kind==='location'?location[tab]:targetValue}</p>}<p dir="auto">{description[tab]}</p>
   </section>}
   <div className="capability-actions capability-form-actions">
     <button className="action visit" disabled={busy}>{busy?t('Saving…','جارٍ الحفظ…','Kaydediliyor…'):t('Save','حفظ','Kaydet')}</button>
     <button className="action" type="button" aria-expanded={preview} onClick={()=>setPreview(!preview)}>{t('Draft preview','معاينة المسودة','Taslak önizleme')}</button>
     <button className="action" type="button" disabled={busy} onClick={()=>{if(!dirty||window.confirm(t('Discard unsaved changes?','تجاهل التغييرات غير المحفوظة؟','Kaydedilmemiş değişiklikler silinsin mi?')))cancel();}}>{t('Cancel','إلغاء','İptal')}</button>
     {item&&<button className="action" type="button" disabled={busy} onClick={()=>confirm.current?.showModal()}>{t('Delete','حذف','Sil')}</button>}
   </div>
 </form>
 <dialog ref={confirm} className="capability-dialog" aria-label={t('Confirm deletion','تأكيد الحذف','Silme onayı')}>
   <p>{t('Permanently delete this record?','حذف هذا السجل نهائيًا؟','Bu kayıt kalıcı olarak silinsin mi?')}</p>
   <button className="action" onClick={()=>confirm.current?.close()}>{t('Cancel','إلغاء','İptal')}</button>
   <button className="action" onClick={()=>{confirm.current?.close();void write(null);}}>{t('Delete','حذف','Sil')}</button>
 </dialog></div>;
}