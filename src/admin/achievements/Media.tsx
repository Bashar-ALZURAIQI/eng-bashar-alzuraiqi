import { Visibility } from '../Visibility';
import { useEffect, useRef, useState } from 'react';
import type { Language } from '../../content/i18n';
import { FieldLabel } from '../../forms/FieldLabel';
import type { Validation } from '../../forms/validation';
import { validPhoto } from '../photo';
import { Order } from '../projects/Details';
import { useCopy } from '../useCopy';
import { blank, download, validPdf, type Slide } from './save';
import type { Row } from './data';

type Errors=Record<string,'image'|'pdf'>;
type Props={
  row:Row; setRow:(value:Row)=>void; pictures:Slide[]; setPictures:(value:Slide[])=>void;
  pdf?:File; setPdf:(file?:File)=>void; invalid:Errors; setInvalid:(errors:Errors)=>void;
  setChecking:(busy:boolean)=>void; v:Validation; tab:Language;
};

export function Media({row,setRow,pictures,setPictures,pdf,setPdf,invalid,setInvalid,setChecking,v,tab}:Props){
  const t=useCopy();
  const [failed,setFailed]=useState(false);
  const urls=useRef(new Set<string>());
  useEffect(()=>{
    const previews=urls.current;
    return ()=>{previews.forEach(url=>URL.revokeObjectURL(url));};
  },[]);
  const remove=t('Remove','إزالة','Kaldır');
  function issue(key:string,code?:'pdf'|'image'){
    const next={...invalid};
    if(code)next[key]=code;
    else delete next[key];
    setInvalid(next);
    v.setLive(next);
  }
  async function select(input:HTMLInputElement,index?:number){
    const files=Array.from(input.files??[]);
    input.value='';
    if(!files.length)return;
    setChecking(true);
    const key=input.name;
    try{
      if(key==='pdf'){
        if(!await validPdf(files[0]))return issue(key,'pdf');
        setPdf(files[0]);
        setRow({...row,allowDownload:false});
      }else{
        for(const file of files)if(!await validPhoto(file))return issue(key,'image');
        const next=[...pictures];
        for(const file of files){
          const src=URL.createObjectURL(file);
          urls.current.add(src);
          if(index===undefined)next.push({src,file,position:next.length,visible:true,caption:null});
          else next[index]={...next[index],src,file};
        }
        setPictures(next);
      }
      issue(key);
    }catch{issue(key,key==='pdf'?'pdf':'image');}
    finally{setChecking(false);}
  }
  function picker(key:string,label:string,index?:number){
    return <div>
      <label><FieldLabel optional>{label}</FieldLabel>
        <input type="file" name={key} {...v.props(key)} multiple={key==='images'}
          accept={key==='pdf'?'application/pdf':'image/jpeg,image/png,image/webp,image/avif'}
          onChange={e=>select(e.currentTarget,index)}/>{v.note(key)}
      </label>
      {invalid[key]&&<button type="button" className="action" onClick={()=>issue(key)}>{t('Dismiss selection','تجاهل الاختيار','Seçimi iptal et')}</button>}
    </div>;
  }
  return <>
    <section className="desk-box profile-editor">
      <h2>{t('Public images','صور عامة','Genel görseller')}</h2>
      <p>{t('First image is the cover. Anyone can save images or take screenshots.',
        'الصورة الأولى غلاف. يمكن لأي زائر حفظ الصور أو تصوير الشاشة.','İlk görsel kapaktır. Herkes görselleri kaydedebilir veya ekran görüntüsü alabilir.')}</p>
      {picker('images',t('Add images','إضافة صور','Görsel ekle')+' · JPEG PNG WebP AVIF ≤ 5 MiB')}
      {pictures.map((p,i)=>{
        const key='caption'+i+'.'+tab;
        const required=Object.values(p.caption??{}).some(x=>x.trim());
        return <div className="grid gap-3 min-w-0 border-t border-line pt-4" key={p.src+i}>
          <img className="w-full h-48 object-contain" src={p.src} alt={p.caption?.[tab]||String(i+1)}/>
          {picker('replace'+i,t('Replace image','استبدال الصورة','Görseli değiştir')+' '+(i+1),i)}
          <label><FieldLabel optional={!required}>{t('Caption','تعليق الصورة','Görsel açıklaması')}</FieldLabel>
            <input name={'caption'+i} lang={tab} dir={tab==='ar'?'rtl':'ltr'} {...v.props(key)} required={required} value={p.caption?.[tab]??''}
              onChange={e=>setPictures(pictures.map((pic,j)=>j===i?{...pic,caption:{...blank(),...pic.caption,[tab]:e.target.value}}:pic))}/>{v.note(key)}
          </label>
          <Visibility name={'image'+i+'Visibility'} value={p.visible} onChange={visible=>setPictures(pictures.map((pic,j)=>i===j?{...pic,visible}:pic))}/>
          <Order index={i} count={pictures.length} move={to=>{
            const next=[...pictures];
            next.splice(i,1);
            if(to>=0)next.splice(to,0,p);
            setPictures(next);
            const errors=Object.fromEntries(Object.entries(invalid).filter(([name])=>!name.startsWith('replace')));
            setInvalid(errors);v.setLive(errors);
          }}/>
        </div>;
      })}
    </section>
    <section className="desk-box profile-editor">
      <h2>PDF</h2>
      <p>{t('New PDFs are private by default and replace the first private attachment. Public uploads require consent. Removing a link leaves the file accessible. External links, downloads and cached copies may persist.',
        'الملف الجديد خاص افتراضيًا ويستبدل أول مرفق خاص. النشر يتطلب موافقتك. إزالة الرابط تترك الملف العام متاحًا وقد تبقى الروابط الخارجية والنسخ المحمّلة والمخزنة.',
        'Yeni PDF varsayılan olarak gizlidir ve ilk özel ekin yerini alır. Yayın için onay gerekir. Bağlantıyı kaldırmak dosyayı gizlemez. Harici bağlantılar, indirmeler ve önbellek kalabilir.')}</p>
      {row.documents.map((path,i)=><div key={path} className="project-tools">
        <button type="button" className="action" onClick={()=>download(path).catch(()=>setFailed(true))}>{t('Download private PDF','تنزيل الملف الخاص','Özel PDF indir')} {i+1}</button>
        <button type="button" className="action remove" onClick={()=>setRow({...row,documents:row.documents.filter(x=>x!==path)})}>{remove}</button>
      </div>)}
      {failed&&<p role="alert">{t('Download failed','تعذر التنزيل','İndirme başarısız')}</p>}
      {picker('pdf',t('Choose PDF','اختر ملف PDF','PDF seç')+' ≤ 10 MiB')}
      {pdf&&<div className="project-tools"><bdi className="break-all">{pdf.name} · {(pdf.size/1024).toFixed(1)} KiB</bdi>
        <button type="button" className="action" onClick={()=>setPdf()}>{remove}</button></div>}
      <label><input name="allowDownload" type="checkbox" checked={row.allowDownload} onChange={e=>setRow({...row,allowDownload:e.target.checked})}/>
        {t('Allow public download','السماح بالتنزيل العام','Herkese açık indirmeye izin ver')}</label>
      {row.allowDownload&&!pdf&&<label><FieldLabel optional>{t('Public PDF URL','رابط PDF العام','Genel PDF adresi')}</FieldLabel>
        <input name="fileUrl" dir="ltr" {...v.props('fileUrl')} value={row.fileUrl??''} onChange={e=>setRow({...row,fileUrl:e.target.value||null})}/>{v.note('fileUrl')}
      </label>}
      {row.fileUrl&&/^https:\/\//.test(row.fileUrl)&&!v.props('fileUrl')['aria-invalid']&&<a className="action" target="_blank" rel="noopener noreferrer" href={row.fileUrl}>{t('Open public PDF','فتح الملف العام','Genel PDF aç')}</a>}
    </section>
  </>;
}
