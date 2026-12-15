import { useState, type FormEvent } from 'react';
import { languages } from '../../content/i18n';
import { useLanguage } from '../../providers/LanguageContext';
import { client } from '../session';
import { useCopy } from '../useCopy';
import type { Catalog, Category } from './data';

export function Categories({data,refresh}:{data:Catalog;refresh:()=>void}){
  const t=useCopy();
  const {lang}=useLanguage();
  const [draft,setDraft]=useState<Category>();
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState(false);
  const [open,setOpen]=useState(false);
  const used=(id:string)=>data.rows.some(row=>row.category===id);
  const edit=t('Edit','تعديل','Düzenle');
  const remove=t('Delete','حذف','Sil');
  async function submit(event:FormEvent){
    event.preventDefault();
    if(!client||busy||!draft)return;
    if(languages.some(l=>!draft.label[l].trim())){setError(true);return;}
    const table=client.from('project_categories');
    const old=data.categories.find(c=>c.id===draft.id);
    const query=old?table.update({label:draft.label,position:draft.position}).eq('id',old.id).eq('position',old.position)
      .eq('label->>en',old.label.en).eq('label->>ar',old.label.ar).eq('label->>tr',old.label.tr):table.insert(draft);
    setBusy(true);
    const result=await query.select('id').single();
    setBusy(false);
    if(result.data?.id!==draft.id){setError(true);return;}
    refresh();
  }
  async function erase(c:Category){
    if(!client||busy||used(c.id)||!confirm(remove+' — '+c.label[lang]+'?'))return;
    setBusy(true);
    const result=await client.from('project_categories').delete().eq('id',c.id).select('id').single();
    setBusy(false);
    if(result.data?.id!==c.id){setError(true);return;}
    refresh();
  }
  return <section className="desk-box project-categories">
    <button className="action" aria-expanded={open} onClick={()=>setOpen(!open)}>
      {t('Manage categories','إدارة التصنيفات','Kategorileri yönet')} {open?'−':'+'}
    </button>
    {open&&<div className="grid gap-3 mt-4">
      {data.categories.map(c=><div className="project-tools" key={c.id}>
        <span className="flex-1">#{c.position} · {c.label[lang]} {used(c.id)&&t('(in use)','(مستخدم)','(kullanımda)')}</span>
        <button disabled={busy} className="action" onClick={()=>{setDraft(c);setError(false);}}>{edit}</button>
        <button disabled={busy||used(c.id)} className="action" onClick={()=>erase(c)}>{remove}</button>
      </div>)}
      {!draft?<button className="action" onClick={()=>setDraft({id:crypto.randomUUID(),visible:true,
        label:{en:'',ar:'',tr:''},position:1+Math.max(0,...data.categories.map(c=>c.position))})}>
        {t('Add category','إضافة تصنيف','Kategori ekle')}
      </button>:<form onSubmit={submit} className="profile-editor sm:grid-cols-2">
        {languages.map(l=><label key={l}>{l.toUpperCase()}
          <input name={l} required dir={l==='ar'?'rtl':'ltr'} value={draft.label[l]} onChange={e=>setDraft({...draft,label:{...draft.label,[l]:e.target.value}})}/>
        </label>)}
        <label>{t('Display order','ترتيب العرض','Sıralama')}
          <input name="position" type="number" min="0" required value={draft.position} onChange={e=>setDraft({...draft,position:Number(e.target.value)})}/>
        </label>
        <button className="action visit" disabled={busy}>{t('Save category','حفظ التصنيف','Kategoriyi kaydet')}</button>
        <button type="button" disabled={busy} className="action" onClick={()=>setDraft(undefined)}>{t('Cancel','إلغاء','İptal')}</button>
      </form>}
      {error&&<p role="alert">{t('Check labels or refresh before retrying.','تحقق من الأسماء أو حدّث القائمة.','Adları kontrol edin veya yenileyin.')}</p>}
    </div>}
  </section>;
}
