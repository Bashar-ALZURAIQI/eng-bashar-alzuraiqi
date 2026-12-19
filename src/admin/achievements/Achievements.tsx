import { Gallery } from './Gallery';
import { Categories, Navigation } from './Categories';
import { Editor } from './Editor';
import { write } from './save';
import { useEffect, useState } from 'react';
import { ExternalLink, Award, Plus, Pencil, Trash2, RefreshCw } from 'lucide-react';
import { useLanguage } from '../../providers/LanguageContext';
import { useCopy } from '../useCopy';
import { Shell } from '../Shell';
import { catalog, root, type Row, type Catalog } from './data';
import '../projects/projects.css';

export function Achievements(){
  const t=useCopy();
  if(location.pathname.startsWith(root+'/gallery'))return <Shell title={t('Achievements','الإنجازات','Başarılar')}><Gallery/></Shell>;
  return location.pathname===root+'/categories'
    ? <Shell title={t('Achievements','الإنجازات','Başarılar')}><Categories/></Shell>
    : <Records/>;
}

function Records() {
  const t=useCopy();
  const {lang}=useLanguage();
  const title=t('Achievements','الإنجازات','Başarılar');
  const [data,setData]=useState<Catalog>();
  const [error,setError]=useState(false);
  const [query,setQuery]=useState('');
  const [category,setCategory]=useState('all');
  const [page,setPage]=useState(0);
  const [revision,setRevision]=useState(0);
  useEffect(()=>{
    let active=true;
    catalog().then(result=>{if(active)setData(result);}).catch(()=>{if(active)setError(true);});
    return ()=>{active=false;};
  },[revision]);
  function refresh(){
    setData(undefined);setError(false);setPage(0);setCategory('all');setRevision(v=>v+1);
  }
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState('');
  const remove=t('Delete','حذف','Sil');
  async function erase(row:Row){
    if(busy||!confirm(row.title[lang]+'\n'+t('Remove this achievement and attachments? Public files remain accessible.',
      'حذف الإنجاز ومرفقاته؟ ستبقى الملفات العامة متاحة.','Başarı ve ekleri silinsin mi? Herkese açık dosyalar erişilebilir kalır.')))return;
    setBusy(true);
    try{
      await write(row,null);
      setNotice(t('Achievement deleted','تم حذف الإنجاز','Başarı silindi'));
      refresh();
    }catch{setNotice(t('Deletion unconfirmed. Refresh the list.','تعذر تأكيد الحذف. حدّث القائمة.','Silme doğrulanamadı. Listeyi yenileyin.'));}
    finally{setBusy(false);}
  }
  const [sort,setSort]=useState('position');
  const filtered=data?.rows.filter(r=>(category==='all'||category===r.kind)
    && [...Object.values(r.description),...Object.values(r.title),...Object.values(r.issuer)].join(' ').toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>sort==='year'?b.year.localeCompare(a.year):sort==='title'?a.title[lang].localeCompare(b.title[lang],lang):a.position-b.position)??[];
  const search=t('Search achievements','بحث في الإنجازات','Başarı ara');
  const group=t('Category','التصنيف','Kategori');
  const view=t('View public achievement','عرض الإنجاز العام','Başarıyı görüntüle');
  const add=t('Add achievement','إضافة إنجاز','Başarı ekle');
  const edit=t('Edit','تعديل','Düzenle');
  if(data&&location.pathname!==root){
    const creating=location.pathname===root+'/new';
    const original=data.rows.find(r=>root+'/'+encodeURIComponent(r.id)+'/edit'===location.pathname);
    return <Shell title={title}>{original||creating?<Editor data={data} original={original}/>:<a href={root}>{t('Achievement not found','الإنجاز غير موجود','Başarı bulunamadı')}</a>}</Shell>;
  }
  return <Shell title={title}>
    <Navigation/>
    <div className="project-tools">
      <Award className="text-accent"/><h1 className="flex-1">{t('Manage achievements','إدارة الإنجازات','Başarı yönetimi')}</h1>
      <a className="action visit" href={root+'/new'}><Plus/>{add}</a>
      <button className="action" disabled={busy} onClick={refresh}><RefreshCw/>{t('Refresh','تحديث','Yenile')}</button>
    </div>
    {notice&&<p role="status">{notice}</p>}
    {!data ? <p role="status">{error?t('Load failed. Refresh to retry.','تعذر التحميل. حاول التحديث.','Yüklenemedi. Yenileyin.'):'…'}</p> :
    <section className="desk-box project-list">
      <div className="project-tools mb-5">
        <input type="search" className="flex-1" placeholder={search} aria-label={search} value={query} onChange={e=>{setQuery(e.target.value);setPage(0);}}/>
        <select aria-label={group} value={category} onChange={e=>{setCategory(e.target.value);setPage(0);}}>
          <option value="all">{t('All categories','كل التصنيفات','Tüm kategoriler')}</option>
          {data.categories.map(c=><option key={c.id} value={c.id}>{c.label[lang]}</option>)}
        </select>
        <select aria-label={t('Sort','فرز','Sırala')} value={sort} onChange={e=>{setSort(e.target.value);setPage(0);}}>
          <option value="position">{t('Order','الترتيب','Sıra')}</option>
          <option value="year">{t('Newest','الأحدث','En yeni')}</option>
          <option value="title">{t('Title','العنوان','Başlık')}</option>
        </select>
      </div>
      {!filtered.length?<p>{t('No matching achievements','لا توجد إنجازات مطابقة','Eşleşen başarı yok')}</p>:
      <table>
        <thead><tr>{[t('Achievement','الإنجاز','Başarı'),group,t('Year','السنة','Yıl'),t('Order','الترتيب','Sıra'),t('Actions','الإجراءات','İşlemler')].map(h=><th key={h}>{h}</th>)}</tr></thead>
        <tbody>{filtered.slice(page*8,page*8+8).map(r=>{
          const cat=data.categories.find(c=>c.id===r.kind);
          return <tr key={r.id}>
            <td><div className="flex gap-3 items-start">
              {r.image&&<img className="rounded-lg w-20 h-16 object-contain" src={r.image} alt=""/>}
              <div><strong>{r.title[lang]}</strong><p className="line-clamp-2 text-sm">{r.issuer[lang]}</p>
                <small className="text-accent">{[r.documents.length>0&&t('Private PDF','ملف خاص','Özel PDF'),(r.fileUrl||r.url||r.credentialUrl)&&t('Document','مستند','Belge'),r.verifyUrl&&t('Verification link','رابط التحقق','Doğrulama bağlantısı'),r.isDemo&&t('Demo','تجريبي','Demo'),
                  r.visible?t('Visible','ظاهر','Görünür'):t('Hidden','مخفي','Gizli'),
                  !cat?.visible&&t('Category hidden','التصنيف مخفي','Kategori gizli')].filter(Boolean).join(' · ')}</small>
              </div>
            </div></td>
            <td><span className="project-category">{cat?.label[lang]}</span></td><td>{r.year}</td><td>#{r.position}</td>
            <td><div className="project-tools">
              <a className="action" title={edit} aria-label={edit} href={root+'/'+encodeURIComponent(r.id)+'/edit'}><Pencil/></a>
              <button disabled={busy} className="action remove" aria-label={remove} title={remove} onClick={()=>erase(r)}><Trash2/></button>
              {r.visible&&cat?.visible&&<a className="action" title={view} aria-label={view} href={'/achievements?achievement='+encodeURIComponent(r.id)} target="_blank" rel="noopener noreferrer"><ExternalLink/></a>}
            </div></td>
          </tr>;
        })}</tbody>
      </table>}
      <p className="mt-4">{title} · {filtered.length}</p>
      {filtered.length>8&&<div className="project-tools mt-4">
        <button className="action" disabled={!page} onClick={()=>setPage(page-1)}>{t('Previous','السابق','Önceki')}</button>
        {page+1} / {Math.ceil(filtered.length/8)}
        <button className="action" disabled={(page+1)*8>=filtered.length} onClick={()=>setPage(page+1)}>{t('Next','التالي','Sonraki')}</button>
      </div>}
    </section>}
  </Shell>;
}
