import { useState, type FormEvent } from 'react';
import { useLanguage } from '../../providers/LanguageContext';
import { FieldLabel } from '../../forms/FieldLabel';
import { useValidation } from '../../forms/validation';
import { useCopy } from '../useCopy';
import { changeCategory, loadCategories, reassign, type Group } from './groups';

type Props={group:Group;groups:Group[];done:(message?:string)=>void};

export function CategoryRemoval({group,groups,done}:Props){
  const {lang}=useLanguage();
  const t=useCopy();
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [target,setTarget]=useState('');
  const count=group.photos+group.ordinary;
  const options=groups.filter(c=>c.id!==group.id&&c.visible);
  const destination=options.find(c=>c.id===target);
  const v=useValidation(count&&!destination?{target:'category'}:{});
  const name=group.label[lang];
  const remove=t('Delete category','حذف التصنيف','Kategoriyi sil');
  const move=t('Move all records','نقل جميع السجلات','Tüm kayıtları taşı');
  const summary=t('Achievements','الإنجازات','Başarılar')+' · '+group.ordinary+' / '+t('Gallery records','سجلات المعرض','Galeri kayıtları')+' · '+group.photos;
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(busy||!v.check(event.currentTarget))return;
    if(!confirm(name+'\n'+summary+'\n'+(destination?move+' → '+destination.label[lang]:remove)+'?'))return;
    setBusy(true);setError('');
    try{
      const current=await loadCategories();
      const same=(c:Group)=>JSON.stringify(current.find(x=>x.id===c.id))===JSON.stringify(c);
      if(!same(group)||(destination&&!same(destination)))throw Error();
      if(destination){
        await reassign(group,destination);
        done(t('Records moved. Review the empty category before deletion.',
          'نُقلت السجلات. راجع التصنيف الفارغ قبل حذفه.','Kayıtlar taşındı. Silmeden önce boş kategoriyi kontrol edin.'));
      }else{
        if(count)throw Error();
        const result=await changeCategory(group,null);
        if(result.error||result.data?.id!==group.id)throw Error();
        done(t('Category deleted','تم حذف التصنيف','Kategori silindi'));
      }
    }catch{
      setError(t('Action unconfirmed. Check for changes or new links and refresh before retrying.',
        'لم تتأكد العملية. تحقق من التغييرات والارتباطات الجديدة وحدّث القائمة قبل المحاولة.',
        'İşlem doğrulanamadı. Değişiklikleri ve yeni bağlantıları kontrol edip yenileyin.'));
    }finally{setBusy(false);}
  }
  return <form className="desk-box project-form" noValidate onSubmit={submit}>
    <h1 className="break-words">{name}</h1>
    <p>{summary}</p>
    <fieldset disabled={busy} className="profile-editor">
      {!!count&&<>
        <p>{t('Deletion blocked by linked records, including hidden ones. Moving changes their category only. Deletion requires a separate confirmation.',
          'الحذف محظور لارتباط التصنيف بسجلات، بما فيها المخفية. النقل يغيّر التصنيف فقط. الحذف يتطلب تأكيدًا منفصلًا.',
          'Gizli kayıtlar dahil bağlı kayıtlar silmeyi engeller. Taşıma yalnızca kategoriyi değiştirir. Silme için ayrı onay gerekir.')}</p>
        {options.length?<label><FieldLabel>{t('Destination category','التصنيف البديل','Hedef kategori')}</FieldLabel>
          <select required name="target" value={target} {...v.props('target')} onChange={e=>setTarget(e.target.value)}>
            <option value="">—</option>{options.map(c=><option key={c.id} value={c.id}>{c.label[lang]}</option>)}
          </select>{v.note('target')}
        </label>:<p>{t('Create a destination category first.','أنشئ تصنيفًا بديلًا أولًا.','Önce hedef kategori oluşturun.')}</p>}
      </>}
      {error&&<p role="alert">{error}</p>}
      <div className="project-tools">
        {(!count||!!options.length)&&<button className="action remove" type="submit">{busy?'…':count?move:remove}</button>}
        <button className="action" type="button" onClick={()=>done()}>{t('Cancel','إلغاء','İptal')}</button>
      </div>
    </fieldset>
  </form>;
}
