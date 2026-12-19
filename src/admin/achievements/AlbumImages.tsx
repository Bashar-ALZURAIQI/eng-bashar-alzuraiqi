import { Visibility } from '../Visibility';
import { Order } from '../projects/Details';
import { useEffect, useRef, useState } from 'react';
import type { Language } from '../../content/i18n';
import { FieldLabel } from '../../forms/FieldLabel';
import type { Validation } from '../../forms/validation';
import { validPhoto } from '../photo';
import { useCopy } from '../useCopy';
import type { Frame } from './galleryData';
import { blank } from './save';

type Props={
  photos:Frame[];change:(next:Frame[])=>void;tab:Language;v:Validation;
  checking:(value:boolean)=>void;invalid?:string;reject:(key?:string)=>void;
};

const accept='image/jpeg,image/png,image/webp,image/avif';
async function fingerprint(file:File){
  const digest=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());
  return Array.from(new Uint8Array(digest)).join('.');
}

export function AlbumImages({photos,change,tab,v,checking,invalid,reject}:Props){
  const t=useCopy();
  const [problem,setProblem]=useState('');
  const [large,setLarge]=useState<Frame>();
  const dialog=useRef<HTMLDialogElement>(null);
  const urls=useRef(new Set<string>());
  useEffect(()=>{
    const previews=urls.current;
    return ()=>previews.forEach(url=>URL.revokeObjectURL(url));
  },[]);
  useEffect(()=>{
    if(!large)return;
    const root=document.documentElement;
    const prior=root.style.overflow;
    root.style.overflow='hidden';
    dialog.current?.showModal();
    return ()=>{root.style.overflow=prior;};
  },[large]);

  async function select(input:HTMLInputElement,index?:number){
    const files=Array.from(input.files??[]);
    input.value='';
    if(!files.length)return;
    checking(true);
    let current=files[0];
    try{
      const keys=new Set(await Promise.all(photos.filter((p,i)=>p.file&&i!==index).map(p=>fingerprint(p.file!))));
      for(const file of files){
        current=file;
        const ext=file.name.toLowerCase().split('.').pop();
        if(!ext||file.type!=='image/'+(ext==='jpg'?'jpeg':ext)||!await validPhoto(file))throw Error();
        const key=await fingerprint(file);
        if(keys.has(key)){
          setProblem(file.name);reject('repeat');return;
        }
        keys.add(key);
      }
      const next=[...photos];
      for(const file of files){
        const src=URL.createObjectURL(file);
        urls.current.add(src);
        if(index===undefined)next.push({file,src,visible:true,position:next.length,alt:null,caption:null});
        else next[index]={...next[index],file,src};
      }
      change(next);reject();
    }catch{setProblem(current.name);reject('image');}
    finally{checking(false);}
  }
  const alt=(p:Frame)=>p.alt?.[tab]||p.caption?.[tab]||t('Photo','صورة','Fotoğraf');
  return <section className="desk-box profile-editor">
    <h2>{t('Album images','صور الألبوم','Albüm görselleri')}</h2>
    <label><FieldLabel optional={!!photos.length}>{t('Choose images','اختيار الصور','Görselleri seç')} · JPEG PNG WebP AVIF ≤ 5 MiB</FieldLabel>
      <input name="images" type="file" multiple accept={accept} required={!photos.length} {...v.props('images')} onChange={e=>select(e.currentTarget)}/>
      {v.note('images')}
    </label>
    {invalid&&<div className="project-tools"><bdi className="break-all">{problem}</bdi>
      <button type="button" className="action" onClick={()=>reject()}>{t('Dismiss selection','تجاهل الاختيار','Seçimi iptal et')}</button>
    </div>}
    {photos.map((photo,i)=><div className="grid gap-4 min-w-0 border-t border-line pt-4 sm:grid-cols-2" key={photo.src}>
      <button className="sm:col-span-2" type="button" aria-haspopup="dialog" onClick={()=>setLarge(photo)}>
        <img src={photo.src} alt={alt(photo)+' '+(i+1)} className="w-full h-48 object-contain rounded-xl bg-surface-800"/>
        {t('Enlarge','تكبير','Büyüt')} · {i+1}
      </button>
      <div className="project-tools sm:col-span-2">
        {i===0?<strong className="text-accent">{t('Cover','الغلاف','Kapak')}</strong>:
          <button className="action" type="button" disabled={!photo.visible} onClick={()=>change([photo,...photos.filter(p=>p!==photo)])}>{t('Set cover','تعيين غلاف','Kapak yap')}</button>}
        {i>0&&<Visibility name={'image'+i+'Visibility'} value={photo.visible}
          onChange={visible=>change(photos.map((p,j)=>i===j?{...p,visible}:p))}/>}
        <Order index={i} count={photos.length} move={to=>{
          const next=[...photos];
          next.splice(i,1);
          if(to>=0)next.splice(to,0,photo);
          if(next[0]&&!next[0].visible){
            alert(t('Show the image before making it the cover.','أظهر الصورة قبل جعلها غلافًا.','Kapak yapmadan önce görseli görünür yapın.'));
            return;
          }
          change(next);
        }}/>
      </div>
      <label className="sm:col-span-2"><FieldLabel optional>{t('Replace image','استبدال الصورة','Görseli değiştir')} {i+1}</FieldLabel>
        <input name={'replace'+i} type="file" accept={accept} onChange={e=>select(e.currentTarget,i)}/>
      </label>
      {(['caption','alt'] as const).map(key=>{
        const name=key+i+'.'+tab;
        const required=Object.values(photo[key]??{}).some(x=>x.trim());
        return <label key={key}><FieldLabel optional={!required}>{key==='caption'?t('Caption','تعليق الصورة','Açıklama'):t('Alternative text','النص البديل','Alternatif metin')}</FieldLabel>
          <input name={key+i} required={required} lang={tab} dir={tab==='ar'?'rtl':'ltr'} {...v.props(name)} value={photo[key]?.[tab]??''}
            onChange={e=>change(photos.map((p,j)=>j===i?{...p,[key]:{...blank(),...p[key],[tab]:e.target.value}}:p))}/>{v.note(name)}
        </label>;
      })}
    </div>)}
    {large&&<dialog ref={dialog} className="album-preview" aria-label={alt(large)} onClose={()=>setLarge(undefined)}>
      <button className="action" type="button" onClick={()=>dialog.current?.close()}>{t('Close','إغلاق','Kapat')}</button>
      <img src={large.src} alt={alt(large)} className="w-full h-[76dvh] object-contain"/>
    </dialog>}
  </section>;
}
