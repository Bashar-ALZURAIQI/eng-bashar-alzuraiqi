import { Categories } from './Categories';
import { Trash2, FolderKanban } from 'lucide-react';
import { write } from './save';
import { Editor } from './Editor';
import { useEffect, useState } from 'react';
import { ExternalLink, Pencil, Plus, RefreshCw } from 'lucide-react';
import { useLanguage } from '../../providers/LanguageContext';
import { useCopy } from '../useCopy';
import { Shell } from '../Shell';
import { catalog, root, type Row, type Catalog } from './data';
import './projects.css';

export function Projects() {
  const t=useCopy();
  const {lang}=useLanguage();
  const title=t('Projects','المشاريع','Projeler');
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
    if(busy||!confirm(row.title[lang]+'\n'+t('Remove this project and its items? Public files remain accessible.',
      'حذف المشروع وعناصره؟ ستبقى الملفات العامة متاحة.','Proje ve öğeleri silinsin mi? Herkese açık dosyalar erişilebilir kalır.')))return;
    setBusy(true);
    try{
      await write(row,null);
      setNotice(t('Project deleted','تم حذف المشروع','Proje silindi'));
      refresh();
    }catch{setNotice(t('Deletion unconfirmed. Refresh the list.','تعذر تأكيد الحذف. حدّث القائمة.','Silme doğrulanamadı. Listeyi yenileyin.'));}
    finally{setBusy(false);}
  }
  const filtered=data?.rows.filter(r=>(category==='all'||category===r.category)
    && [r.slug,...Object.values(r.title),...Object.values(r.summary)].join(' ').toLowerCase().includes(query.trim().toLowerCase()))??[];
  const search=t('Search projects','بحث في المشاريع','Proje ara');
  const group=t('Category','التصنيف','Kategori');
  const edit=t('Edit','تعديل','Düzenle');
  const view=t('View public project','عرض المشروع العام','Projeyi görüntüle');
  const add=t('Add project','إضافة مشروع','Proje ekle');
  if(data&&location.pathname!==root){
    const creating=location.pathname===root+'/new';
    const original=data.rows.find(r=>root+'/'+encodeURIComponent(r.id)+'/edit'===location.pathname);
    return <Shell title={title}>{original||creating?<Editor data={data} original={original}/>:<a href={root}>{t('Project not found','المشروع غير موجود','Proje bulunamadı')}</a>}</Shell>;
  }
  return <Shell title={title}>
    <div className="project-tools">
      <FolderKanban className="text-accent"/><h1 className="flex-1">{t('Manage projects','إدارة المشاريع','Proje yönetimi')}</h1>
      <button className="action" onClick={refresh}><RefreshCw/>{t('Refresh','تحديث','Yenile')}</button>
      <a className="action visit" href={root+'/new'}><Plus/>{add}</a>
    </div>
    {data&&<Categories data={data} refresh={refresh}/>}
    {notice&&<p role="status">{notice}</p>}
    {!data ? <p role="status">{error?t('Load failed. Refresh to retry.','تعذر التحميل. حاول التحديث.','Yüklenemedi. Yenileyin.'):'…'}</p> :
    <section className="desk-box project-list">
      <div className="project-tools mb-5">
        <input type="search" className="flex-1" placeholder={search} aria-label={search} value={query} onChange={e=>{setQuery(e.target.value);setPage(0);}}/>
        <select aria-label={group} value={category} onChange={e=>{setCategory(e.target.value);setPage(0);}}>
          <option value="all">{t('All categories','كل التصنيفات','Tüm kategoriler')}</option>
          {data.categories.map(c=><option key={c.id} value={c.id}>{c.label[lang]}</option>)}
        </select>
      </div>
      {!filtered.length?<p>{t('No matching projects','لا توجد مشاريع مطابقة','Eşleşen proje yok')}</p>:
      <table>
        <thead><tr>{[t('Project','المشروع','Proje'),group,t('Year','السنة','Yıl'),t('Order','الترتيب','Sıra'),t('Actions','الإجراءات','İşlemler')].map(h=><th key={h}>{h}</th>)}</tr></thead>
        <tbody>{filtered.slice(page*8,page*8+8).map(r=>{
          const cat=data.categories.find(c=>c.id===r.category);
          return <tr key={r.id}>
            <td><div className="flex gap-3 items-start">
              <img className="rounded-lg w-20 h-16 object-cover" src={r.image} alt=""/>
              <div><strong>{r.title[lang]}</strong><p className="line-clamp-2 text-sm">{r.summary[lang]}</p>
                <small className="text-accent" data-featured={r.featured}>{[r.featured&&t('★ Featured','★ مميز','★ Öne çıkan'),r.isDemo&&t('Demo','تجريبي','Demo'),
                  r.visible?t('Visible','ظاهر','Görünür'):t('Hidden','مخفي','Gizli'),
                  !cat?.visible&&t('Category hidden','التصنيف مخفي','Kategori gizli')].filter(Boolean).join(' · ')}</small>
              </div>
            </div></td>
            <td><span className="project-category">{cat?.label[lang]}</span></td><td>{r.year}</td><td>#{r.position}</td>
            <td><div className="project-tools">
              <a className="action" title={edit} aria-label={edit} href={root+'/'+encodeURIComponent(r.id)+'/edit'}><Pencil/></a>
              {r.visible&&cat?.visible&&<a className="action" title={view} aria-label={view} href={'/projects/'+r.slug} target="_blank" rel="noopener noreferrer"><ExternalLink/></a>}
              <button disabled={busy} className="action remove" aria-label={remove} title={remove} onClick={()=>erase(r)}><Trash2/></button>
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
