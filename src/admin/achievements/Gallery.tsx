import { deleteAlbum } from './gallerySave';
import { CredentialModal } from '../../components/CredentialModal';
import '../../pages/Achievements.css';
import { GalleryEditor } from './GalleryEditor';
import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useLanguage } from '../../providers/LanguageContext';
import { useCopy } from '../useCopy';
import { Navigation } from './Categories';
import { galleryRoot, frames, library, type Album, type Library } from './galleryData';

export function Gallery(){
  const t=useCopy();
  const {lang}=useLanguage();
  const [data,setData]=useState<Library>();
  const [preview,setPreview]=useState<Album>();
  const [failed,setFailed]=useState(false);
  const [revision,setRevision]=useState(0);
  const [query,setQuery]=useState('');
  const [category,setCategory]=useState('all');
  const [sort,setSort]=useState('position');
  const [page,setPage]=useState(0);
  useEffect(()=>{
    let active=true;
    library().then(result=>{if(active)setData(result);}).catch(()=>{if(active)setFailed(true);});
    return ()=>{active=false;};
  },[revision]);
  function refresh(){
    setFailed(false);setData(undefined);setPage(0);setCategory('all');setRevision(n=>n+1);
  }
  const search=t('Search gallery','بحث في المعرض','Galeride ara');
  const order=t('Order','الترتيب','Sıra');
  const title=t('Photo gallery','معرض الصور','Fotoğraf galerisi');
  const matches=data?.albums.filter(a=>(category==='all'||a.kind===category)&&
    [a.year,...a.people??[],...[a.title,a.description,a.event,a.issuer,a.location,a.issueDate].flatMap(field=>Object.values(field??{}))]
      .join(' ').toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a,b)=>sort==='title'?a.title[lang].localeCompare(b.title[lang],lang):sort==='photos'?frames(b).length-frames(a).length:a.position-b.position)??[];
  const photos=t('Photos','الصور','Fotoğraflar');
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState('');
  async function erase(row:Album){
    const count=frames(row).length;
    if(busy||!confirm(row.title[lang]+'\n'+photos+' · '+count+'\n'+t(
      'Delete this entry and its image links? Stored files and other entries will remain.',
      'حذف هذا السجل وروابط صوره؟ ستبقى الملفات المخزنة والسجلات الأخرى.',
      'Bu kayıt ve görsel bağlantıları silinsin mi? Dosyalar ve diğer kayıtlar kalır.')))return;
    setBusy(true);setNotice('');
    try{
      await deleteAlbum(row);
      setNotice(t('Gallery entry deleted','حُذف سجل المعرض','Galeri kaydı silindi'));
      refresh();
    }catch(err){
      setNotice((err as {code?:string}).code==='40001'?t('Changed elsewhere. Refresh and review before deleting.',
        'تغيّر السجل. حدّث القائمة وراجعه قبل الحذف.','Kayıt değişti. Silmeden önce yenileyin.'):
        t('Deletion unconfirmed. Refresh to check.','لم يتأكد الحذف. حدّث القائمة للتحقق.','Silme doğrulanamadı. Yenileyin.'));
    }finally{setBusy(false);}
  }
  if(data&&location.pathname!==galleryRoot){
    const original=data.albums.find(a=>galleryRoot+'/'+encodeURIComponent(a.id)+'/edit'===location.pathname);
    return original||location.pathname===galleryRoot+'/new'?<GalleryEditor data={data} original={original}/>:
      <a href={galleryRoot}>{t('Entry not found','السجل غير موجود','Kayıt bulunamadı')}</a>;
  }
  return <>
    <Navigation/>
    {notice&&<p role="status">{notice}</p>}
    {preview&&<CredentialModal previewLabel={data?.categories.find(c=>c.id===preview.kind)?.label}
      onClose={()=>setPreview(undefined)} item={{
        id:preview.id,title:preview.title,kind:preview.kind,image:preview.image,isDemo:preview.isDemo,
        description:preview.description,issuer:preview.issuer??undefined,location:preview.location??undefined,
        event:preview.event??undefined,people:preview.people??undefined,roles:preview.roles??undefined,
        year:preview.year??undefined,issueDate:preview.issueDate??undefined,
        additionalImages:frames(preview).map(p=>p.src),
        captions:Object.fromEntries(frames(preview).flatMap(p=>p.caption?[[p.src,p.caption]]:[])),
        alternatives:Object.fromEntries(frames(preview).flatMap(p=>p.alt?[[p.src,p.alt]]:[])),
      }}/>}
    <div className="project-tools">
      <h1 className="flex-1">{title}</h1>
      <a className="action visit" href={galleryRoot+'/new'}>{t('Add gallery entry','إضافة سجل للمعرض','Galeri kaydı ekle')}</a>
      <button className="action" disabled={busy||(!data&&!failed)} onClick={refresh}><RefreshCw/>{t('Refresh','تحديث','Yenile')}</button>
    </div>
    {!data?<p role="status">{failed?t('Load failed. Refresh to retry.','تعذّر التحميل. حدّث القائمة.','Yüklenemedi. Yenileyin.'):'…'}</p>:
      <section className="desk-box grid gap-4">
        <div className="project-tools">
          <input type="search" className="flex-1" aria-label={search} placeholder={search} value={query} onChange={e=>{setQuery(e.target.value);setPage(0);}}/>
          <select aria-label={t('Category','التصنيف','Kategori')} value={category} onChange={e=>{setCategory(e.target.value);setPage(0);}}>
            <option value="all">{t('All categories','كل التصنيفات','Tüm kategoriler')}</option>
            {data.categories.map(c=><option key={c.id} value={c.id}>{c.label[lang]}</option>)}
          </select>
          <select aria-label={t('Sort','فرز','Sırala')} value={sort} onChange={e=>{setSort(e.target.value);setPage(0);}}>
            <option value="position">{order}</option><option value="title">{t('Title','العنوان','Başlık')}</option><option value="photos">{photos}</option>
          </select>
        </div>
        <p role="status">{t('Entries','السجلات','Kayıtlar')} · {matches.length} / {photos} · {matches.reduce((n,r)=>n+frames(r).length,0)}</p>
        {!matches.length&&<p>{t('No matching entries','لا توجد نتائج','Eşleşen kayıt yok')}</p>}
        <ul>{matches.slice(page*8,page*8+8).map(row=>{
          const cat=data.categories.find(c=>c.id===row.kind);
          const visible=row.visible&&cat?.visible;
          return <li key={row.id} className="project-tools border-t border-line py-4">
            <img src={row.image} className="w-24 h-20 rounded-lg object-contain bg-surface-800" alt=""/>
            <div className="flex-1 basis-44 break-words">
              <strong>{row.title[lang]}</strong>
              <p>{[cat?.label[lang],row.issueDate?.[lang]||row.year,photos+' '+frames(row).length].filter(Boolean).join(' · ')}</p>
              <small className="text-accent">{[row.visible?t('Visible','ظاهر','Görünür'):t('Hidden','مخفي','Gizli'),
                  !cat?.visible&&t('Category hidden','التصنيف مخفي','Kategori gizli'),row.isDemo&&t('Demo','تجريبي','Demo'),order+' '+row.position].filter(Boolean).join(' · ')}</small>
            </div>
            <a className="action" href={galleryRoot+'/'+encodeURIComponent(row.id)+'/edit'}>{t('Edit','تعديل','Düzenle')}</a>
            <button className="action" aria-haspopup="dialog" onClick={()=>setPreview(row)}>{t('Preview','معاينة','Önizle')}</button>
            {visible&&<a className="action" href={'/achievements?album='+encodeURIComponent(row.id)} target="_blank" rel="noopener noreferrer">{t('View public','عرض عام','Sitede gör')}</a>}
            <button className="action remove" disabled={busy} onClick={()=>erase(row)}>{t('Delete','حذف','Sil')}</button>
          </li>;
        })}</ul>
        {matches.length>8&&<div className="project-tools">
          <button className="action" disabled={!page} onClick={()=>setPage(page-1)}>{t('Previous','السابق','Önceki')}</button>
          {page+1} / {Math.ceil(matches.length/8)}
          <button className="action" disabled={(page+1)*8>=matches.length} onClick={()=>setPage(page+1)}>{t('Next','التالي','Sonraki')}</button>
        </div>}
      </section>}
  </>;
}
