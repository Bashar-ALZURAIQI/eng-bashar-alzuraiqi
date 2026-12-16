import { useEffect, useState, type FormEvent } from 'react';
import { languages, type Localized } from '../../content/i18n';
import { FieldLabel } from '../../forms/FieldLabel';
import { useValidation, positionIssue, translations, type Issues } from '../../forms/validation';
import { useLanguage } from '../../providers/LanguageContext';
import { useCopy } from '../useCopy';
import { access, client } from '../session';

export type Category = { id:string; label:Localized; position:number; visible:boolean };

async function write(original?:Category, next?:Category){
  if(!client || await access()!=='owner') throw Error();
  const table=client.from('background_categories');
  if(!original && next) return table.insert(next).select('id').single();
  if(!original) throw Error();
  const request=next ? table.update({label:next.label,position:next.position,visible:next.visible}) : table.delete();
  return request.eq('id',original.id).eq('position',original.position).eq('visible',original.visible)
    .eq('label',JSON.stringify(original.label)).select('id').single();
}

export function Categories({groups,counts,add,close}:{
  groups:Category[]; counts:Map<string,number>; add:boolean; close:(saved?:string)=>void;
}){
  const t=useCopy();
  const {lang}=useLanguage();
  const [edit,setEdit]=useState<Category|'new'|null>(add?'new':null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const blocked=t('Remove linked records first, including hidden ones.','أزل السجلات المرتبطة أولًا، بما فيها المخفية.','Önce gizli olanlar dahil bağlı kayıtları kaldırın.');
  const failed=t('Change not confirmed. Refresh and check before retrying.','لم يتأكد التغيير. حدّث القائمة وتحقق قبل إعادة المحاولة.','Değişiklik doğrulanamadı. Yenileyip kontrol edin.');
  async function remove(group:Category){
    if(busy||!group.id.startsWith('custom-')||counts.get(group.id))return;
    if(!confirm(t('Delete category?','حذف التصنيف؟','Kategori silinsin mi?')+' '+group.label[lang]))return;
    setBusy(true);
    try{
      const result=await write(group);
      if(result.error?.code==='23503')setError(blocked);
      else if(result.data?.id!==group.id)setError(failed);
      else close('education');
    }catch{setError(failed);}finally{setBusy(false);}
  }
  if(edit)return <CategoryEditor groups={groups} original={edit==='new'?undefined:edit} failed={failed}
    cancel={()=>add?close():setEdit(null)} saved={close}/>;
  return <section className="desk-box grid gap-4">
    <div className="project-tools">
      <h1 className="grow basis-72 break-words">{t('Manage categories','إدارة التصنيفات','Kategorileri yönet')}</h1>
      <button disabled={busy} className="action visit" onClick={()=>setEdit('new')}>{t('Add category','إضافة تصنيف','Kategori ekle')}</button>
      <button disabled={busy} className="action" onClick={()=>close()}>{t('Back','رجوع','Geri')}</button>
    </div>
    {error&&<p role="alert">{error}</p>}
    <ul>{groups.map(group=>{
      const count=counts.get(group.id)??0;
      const custom=group.id.startsWith('custom-');
      return <li key={group.id} className="project-tools border-t border-line py-4">
        <div className="grow basis-full sm:basis-56 break-words"><strong>{group.label[lang]}</strong>
          <p>{group.position} · {group.visible?t('Visible','ظاهر','Görünür'):t('Hidden','مخفي','Gizli')} · {t('Records','السجلات','Kayıtlar')} {count}</p>
          <small>{!custom?t('Built-in','أساسي','Yerleşik'):count?blocked:''}</small>
        </div>
        <button disabled={busy} className="action" onClick={()=>setEdit(group)}>{t('Edit','تعديل','Düzenle')}</button>
        {custom&&<button disabled={busy||count>0} className="action remove" onClick={()=>void remove(group)}>{t('Delete','حذف','Sil')}</button>}
      </li>;
    })}</ul>
  </section>;
}

function CategoryEditor({groups,original,cancel,saved,failed}:{
  groups:Category[];original?:Category;cancel:()=>void;saved:(id:string)=>void;failed:string;
}){
  const t=useCopy();
  const {lang}=useLanguage();
  const [initial]=useState(()=>original??{id:'custom-'+crypto.randomUUID(),label:{en:'',ar:'',tr:''},
    position:Math.min(2147483647,Math.max(0,...groups.map(g=>g.position))+1),visible:false});
  const [draft,setDraft]=useState(initial);
  const [tab,setTab]=useState(lang);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const issues:Issues={position:positionIssue(draft.position)};
  translations(issues,'label',draft.label);
  for(const l of languages){
    const norm=(s:string)=>s.trim().toLocaleLowerCase(l);
    if(groups.some(g=>g.id!==draft.id&&norm(g.label[l])===norm(draft.label[l])))issues['label.'+l]='categoryName';
  }
  const v=useValidation(issues);
  const dirty=JSON.stringify(initial)!==JSON.stringify(draft);
  useEffect(()=>{
    if(!dirty)return;
    const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue='';};
    window.addEventListener('beforeunload',warn);
    return ()=>window.removeEventListener('beforeunload',warn);
  },[dirty]);
  async function save(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    if(busy||!v.check(e.currentTarget,setTab))return;
    if(draft.visible&&!initial.visible&&!confirm(t('Show this category and its visible records?','إظهار التصنيف وسجلاته الظاهرة؟','Kategori ve görünür kayıtlar gösterilsin mi?')))return;
    setBusy(true);setError('');
    try{
      const result=await write(original,draft);
      if(result.error?.code==='23505')setError(t('Category name already used.','اسم التصنيف مستخدم.','Kategori adı kullanılıyor.'));
      else if(result.data?.id!==draft.id)setError(failed);
      else saved(draft.id);
    }catch{setError(failed);}finally{setBusy(false);}
  }
  const field='label.'+tab;
  return <form className="project-form desk-box bg-editor" noValidate onSubmit={save}>
    <h1>{original?t('Edit category','تعديل التصنيف','Kategoriyi düzenle'):t('Add category','إضافة تصنيف','Kategori ekle')}</h1>
    <fieldset disabled={busy} className="profile-editor">
      <div className="project-tools project-tabs">{languages.map(l=><button key={l} type="button" className="action"
        aria-pressed={tab===l} onClick={()=>setTab(l)}>{l.toUpperCase()}{v.count(l)}</button>)}</div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label><FieldLabel>{t('Category name','اسم التصنيف','Kategori adı')}</FieldLabel>
          <input required lang={tab} dir={tab==='ar'?'rtl':'ltr'} {...v.props(field)} value={draft.label[tab]}
            onChange={e=>setDraft({...draft,label:{...draft.label,[tab]:e.target.value}})}/>{v.note(field)}</label>
        <label><FieldLabel>{t('Display order','ترتيب العرض','Sıralama')}</FieldLabel>
          <input type="number" min="0" required {...v.props('position')} value={Number.isNaN(draft.position)?'':draft.position}
            onChange={e=>setDraft({...draft,position:e.target.valueAsNumber})}/>{v.note('position')}</label>
      </div>
      <div className="project-tools"><label><input type="checkbox" checked={draft.visible}
        onChange={e=>setDraft({...draft,visible:e.target.checked})}/>{t('Visible','ظاهر','Görünür')}</label></div>
      {error&&<p role="alert">{error}</p>}
      <div className="project-tools">
        <button className="action visit">{t('Save','حفظ','Kaydet')}</button>
        <button className="action" type="button" onClick={()=>{if(!dirty||confirm(t('Discard changes?','تجاهل التغييرات؟','Değişiklikler silinsin mi?')))cancel();}}>{t('Cancel','إلغاء','İptal')}</button>
      </div>
    </fieldset>
  </form>;
}
