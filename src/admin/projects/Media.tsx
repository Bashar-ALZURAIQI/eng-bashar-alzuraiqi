import { useEffect, useRef, useState } from 'react';
import { validPhoto } from '../photo';
import { useCopy } from '../useCopy';
import { Order } from './Details';
import type { Item, Row } from './data';

export function Media({row,change,files,checking}:{row:Row;change:(r:Row)=>void;files:Map<string,File>;checking:(v:boolean)=>void}){
  const t=useCopy();
  const [invalid,setInvalid]=useState(false);
  const shots=row.project_items.filter(it=>it.kind==='screenshots');
  const cover=t('Cover','الغلاف','Kapak');
  const secondary=t('Secondary image','صورة ثانية','İkinci görsel');
  const gallery=t('Screenshots','لقطات الشاشة','Ekran görüntüleri');
  useEffect(()=>()=>files.forEach((_,url)=>URL.revokeObjectURL(url)),[files]);
  function update(next:Item[]){
    change({...row,project_items:[...row.project_items.filter(it=>it.kind!=='screenshots'),...next]});
  }
  async function select(list:File[],target:'image'|'imageAlt'|number|'add'){
    if(!list.length)return;
    checking(true);setInvalid(false);
    try{
      for(const file of list)if(!await validPhoto(file)){setInvalid(true);return;}
      const urls=list.map(file=>{
        const url=URL.createObjectURL(file);
        files.set(url,file);
        return url;
      });
      if(target==='add')update([...shots,...urls.map((link,i):Item=>({
        visible:true,position:shots.length+i,kind:'screenshots',link,label:null,technology:null,
      }))]);
      else if(typeof target==='number')update(shots.map((s,i)=>i===target?{...s,link:urls[0]}:s));
      else change({...row,[target]:urls[0]});
    } finally {checking(false);}
  }
  return <section className="desk-box profile-editor">
    <h2>{t('Project images','صور المشروع','Proje görselleri')}</h2>
    <p>JPEG · PNG · WebP · AVIF · 5 MiB — {t('Uploaded images are public.','الصور المرفوعة متاحة للعامة.','Yüklenen görseller herkese açıktır.')}</p>
    {invalid&&<p role="alert">{t('Invalid image or over 5 MiB','صورة غير صالحة أو تتجاوز 5 MiB','Geçersiz görsel veya 5 MiB üzerinde')}</p>}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {(['image','imageAlt'] as const).map(key=><div key={key} className="grid gap-2">
        <Picker title={key==='image'?cover+' *':secondary} src={row[key]} onFiles={f=>select(f,key)}/>
        {row[key]&&<button type="button" className="action" onClick={()=>change({...row,[key]:key==='image'?'':null})}>{t('Remove','إزالة','Kaldır')}</button>}
      </div>)}
      <Picker title={gallery+' +'} multiple onFiles={f=>select(f,'add')}/>
      {shots.map((s,i)=><div key={i} className="grid gap-2" data-shot>
        <Picker title={gallery+' '+(i+1)} src={s.link} onFiles={f=>select(f,i)}/>
        <Order index={i} count={shots.length} move={to=>{
          const next=shots.slice();next.splice(i,1);if(to>=0)next.splice(to,0,s);update(next);
        }}/>
      </div>)}
    </div>
  </section>;
}

function Picker({title,src,multiple,onFiles}:{title:string;src?:string|null;multiple?:boolean;onFiles:(files:File[])=>void}){
  const input=useRef<HTMLInputElement>(null);
  return <div className="min-w-0">
    <input ref={input} hidden type="file" aria-label={title} multiple={multiple} accept="image/png,image/jpeg,image/avif,image/webp"
      onChange={e=>{onFiles(Array.from(e.target.files??[]));e.target.value='';}}/>
    <button type="button" className="w-full border border-dashed border-accent/50 rounded-xl p-3 text-accent" onClick={()=>input.current?.click()}>
      {src&&<img src={src} className="w-full h-28 object-contain mb-2" alt=""/>}{title}
    </button>
  </div>;
}
