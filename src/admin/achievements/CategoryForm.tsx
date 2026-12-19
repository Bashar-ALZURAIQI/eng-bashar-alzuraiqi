import { Visibility } from '../Visibility';
import { useEffect, useState, type FormEvent } from 'react';
import { languages } from '../../content/i18n';
import { FieldLabel } from '../../forms/FieldLabel';
import { useValidation, positionIssue, translations, type Issues } from '../../forms/validation';
import { useLanguage } from '../../providers/LanguageContext';
import { useCopy } from '../useCopy';
import { client } from '../session';
import { changeCategory, loadCategories, type Entry, type Group } from './groups';

const blank=()=>({en:'',ar:'',tr:''});
const normalize=(text:string)=>text.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase().replace(/\u0307/g,'');

function validate(draft:Entry,groups:Group[]){
  const issues:Issues={};
  const others=groups.filter(c=>c.id!==draft.id);
  translations(issues,'label',draft.label);
  translations(issues,'singular',draft.singular,true);
  for(const l of languages){
    const name=normalize(draft.label[l]);
    if(name&&(['all','الكل','tümü'].includes(name)||others.some(c=>normalize(c.label[l])===name)))issues['label.'+l]='categoryName';
  }
  if(!draft.slug)issues.slug='required';
  else if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(draft.slug))issues.slug='slug';
  else if(draft.slug==='all'||others.some(c=>c.slug===draft.slug))issues.slug='duplicate';
  issues.position=positionIssue(draft.position);
  return issues;
}

export function CategoryForm({groups,close,original}:{original?:Group;groups:Group[];close:(saved:boolean)=>void}){
  const t=useCopy();
  const {lang}=useLanguage();
  const [start]=useState<Entry>(()=>original?{
    id:original.id,slug:original.slug,label:original.label,visible:original.visible,
    position:original.position,singular:original.singular,icon:original.icon,
  }:({
    id:crypto.randomUUID(),slug:'',label:blank(),singular:null,visible:true,icon:null,
    position:Math.min(2147483647,1+Math.max(0,...groups.map(c=>c.position))),
  }));
  const [draft,setDraft]=useState(start);
  const [tab,setTab]=useState(lang);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [latest,setLatest]=useState(groups);
  const v=useValidation(validate(draft,latest));
  const dirty=JSON.stringify(start)!==JSON.stringify(draft);
  useEffect(()=>{
    if(!dirty)return;
    const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=true;};
    window.addEventListener('beforeunload',warn);
    return ()=>window.removeEventListener('beforeunload',warn);
  },[dirty]);
  const choices={
    certificate:t('Certificate','شهادة','Sertifika'),trophy:t('Trophy','كأس','Kupa'),
    research:t('Research','بحث','Araştırma'),images:t('Images','صور','Görseller'),
    flag:t('Flag','علم','Bayrak'),users:t('People','أشخاص','Kişiler'),
    book:t('Book','كتاب','Kitap'),training:t('Training','تدريب','Eğitim'),
  };
  async function save(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    const form=e.currentTarget;
    if(!client||busy||!v.check(form,setTab))return;
    setBusy(true);setError('');
    try{
      const current=await loadCategories();
      setLatest(current);
      const issues=validate(draft,current);
      if(Object.values(issues).some(Boolean)){
        v.check(form,setTab,issues);
        return;
      }
      const record={...draft,singular:languages.some(l=>draft.singular?.[l].trim())?draft.singular:null};
      const result=original?await changeCategory(start,record):await client.from('achievement_categories').insert(record).select('id').single();
      if(!result.error&&!result.data){
        setError(t('Changed elsewhere. Reload before editing.','تغيّر التصنيف. أعد تحميل الصفحة قبل التعديل.','Kategori değişti. Sayfayı yenileyin.'));
        return;
      }
      if(result.error?.code==='23505'){
        v.check(form,setTab,{slug:'duplicate'});
        return;
      }
      if(result.error||result.data?.id!==draft.id)throw Error();
      close(true);
    }catch{
      setError(t('Save unconfirmed. Check the list in another tab before retrying.',
        'لم يتأكد الحفظ. تحقق من القائمة في تبويب آخر قبل إعادة المحاولة.',
        'Kayıt doğrulanamadı. Yeniden denemeden önce listeyi başka sekmede kontrol edin.'));
    }finally{setBusy(false);}
  }
  return <form className="project-form desk-box" noValidate onSubmit={save}>
    <h1>{original?t('Edit category','تعديل التصنيف','Kategoriyi düzenle'):t('Add category','إضافة تصنيف','Kategori ekle')}</h1>
    <fieldset disabled={busy} className="profile-editor">
      <div className="project-tools project-tabs">
        {languages.map(l=><button type="button" key={l} aria-pressed={tab===l} className="action" onClick={()=>setTab(l)}>{l.toUpperCase()}{v.count(l)}</button>)}
      </div>
      {(['label','singular'] as const).map(key=>{
        const optional=key==='singular'&&!languages.some(l=>draft.singular?.[l].trim());
        const field=key+'.'+tab;
        return <label key={key}><FieldLabel optional={optional}>{key==='label'?t('Category name','اسم التصنيف','Kategori adı'):t('Singular label on cards','المفرد على البطاقات','Kartlardaki tekil ad')}</FieldLabel>
          <input name={key} lang={tab} dir={tab==='ar'?'rtl':'ltr'} required={!optional} {...v.props(field)}
            value={draft[key]?.[tab]??''} onChange={e=>{v.setLive({});setDraft({...draft,[key]:{...blank(),...draft[key],[tab]:e.target.value}});}}/>{v.note(field)}
        </label>;
      })}
      <div className="grid gap-4 sm:grid-cols-2">
        <label><FieldLabel>{t('Unique slug','المعرّف النصي الفريد','Benzersiz kısa ad')}</FieldLabel>
          <input name="slug" readOnly={!!original} dir="ltr" required placeholder="demo-094" {...v.props('slug')} value={draft.slug}
            onChange={e=>{v.setLive({});setDraft({...draft,slug:e.target.value});}}/>{v.note('slug')}
        </label>
        <label><FieldLabel>{t('Display order','ترتيب العرض','Sıralama')}</FieldLabel>
          <input name="position" type="number" required min="0" {...v.props('position')} value={Number.isNaN(draft.position)?'':draft.position}
            onChange={e=>setDraft({...draft,position:e.target.valueAsNumber})}/>{v.note('position')}
        </label>
        <Visibility value={draft.visible} onChange={visible=>setDraft({...draft,visible})}/>
        <label><FieldLabel optional>{t('Icon','الأيقونة','Simge')}</FieldLabel>
          <select name="icon" value={draft.icon??''} onChange={e=>setDraft({...draft,icon:(e.target.value||null) as Entry['icon']})}>
            <option value="">—</option>
            {Object.entries(choices).map(([k,name])=><option key={k} value={k}>{name}</option>)}
          </select>
        </label>
      </div>
      {error&&<p role="alert">{error}</p>}
      <div className="project-tools">
        <button type="submit" className="action visit">{busy?'…':t('Save category','حفظ التصنيف','Kategoriyi kaydet')}</button>
        <button type="button" className="action" onClick={()=>{
          if(!dirty||confirm(t('Discard changes?','تجاهل التعديلات؟','Değişiklikler silinsin mi?')))close(false);
        }}>{t('Cancel','إلغاء','İptal')}</button>
      </div>
    </fieldset>
  </form>;
}
