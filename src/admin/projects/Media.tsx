import { Visibility } from '../Visibility';
import type { Validation } from '../../forms/validation';
import { FieldLabel } from '../../forms/FieldLabel';
import { useEffect, useRef } from 'react';
import { validPhoto } from '../photo';
import { useCopy } from '../useCopy';
import { Order } from './Details';
import type { Item, Row } from './data';

export function Media({row,change,files,checking,v,invalid,setInvalid}:{invalid?:string;setInvalid:(id?:string)=>void;v:Validation;row:Row;change:(r:Row)=>void;files:Map<string,File>;checking:(v:boolean)=>void}){
  const t=useCopy();
  const shots=row.project_items.filter(it=>it.kind==='screenshots');
  const cover=t('Cover','الغلاف','Kapak');
  const secondary=t('Secondary image','صورة ثانية','İkinci görsel');
  const gallery=t('Screenshots','لقطات الشاشة','Ekran görüntüleri');
  useEffect(()=>()=>files.forEach((_,url)=>URL.revokeObjectURL(url)),[files]);
  function update(next:Item[]){
    setInvalid();
    change({...row,project_items:[...row.project_items.filter(it=>it.kind!=='screenshots'),...next]});
  }
  async function select(list:File[],target:'image'|'imageAlt'|number|'add'){
    if(!list.length)return;
    checking(true);setInvalid(undefined);
    try{
      for(const file of list)if(!await validPhoto(file)){setInvalid(String(target));return;}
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
    } catch {setInvalid(String(target));} finally {checking(false);}
  }
  return <section className="desk-box profile-editor">
    <h2>{t('Project images','صور المشروع','Proje görselleri')}</h2>
    <p>JPEG · PNG · WebP · AVIF · 5 MiB — {t('Uploaded images are public.','الصور المرفوعة متاحة للعامة.','Yüklenen görseller herkese açıktır.')}</p>
    {invalid!==undefined&&<button className="action" type="button" onClick={()=>setInvalid()}>
      {t('Discard rejected selection','تجاهل الملف المرفوض','Reddedilen seçimi kaldır')}
    </button>}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {(['image','imageAlt'] as const).map(key=><div key={key} className="grid gap-2">
        <Picker v={v} id={key} invalid={invalid===key} title={key==='image'?cover:secondary} src={row[key]} onFiles={f=>select(f,key)}/>
        {row[key]&&<button type="button" className="action" onClick={()=>{setInvalid();change({...row,[key]:key==='image'?'':null});}}>{t('Remove','إزالة','Kaldır')}</button>}
      </div>)}
      <Picker v={v} id="add" invalid={invalid==='add'} title={gallery+' +'} multiple onFiles={f=>select(f,'add')}/>
      {shots.map((s,i)=><div key={i} className="grid gap-2" data-shot>
        <Picker v={v} id={String(i)} invalid={invalid===String(i)} title={gallery+' '+(i+1)} src={s.link} onFiles={f=>select(f,i)}/>
        <Visibility name={'image'+i+'Visibility'} value={s.visible} onChange={visible=>update(shots.map((item,j)=>i===j?{...item,visible}:item))}/>
        <Order index={i} count={shots.length} move={to=>{
          const next=shots.slice();next.splice(i,1);if(to>=0)next.splice(to,0,s);update(next);
        }}/>
      </div>)}
    </div>
  </section>;
}

function Picker({title,src,multiple,onFiles,v,id,invalid}:{v:Validation;id:string;invalid:boolean;title:string;src?:string|null;multiple?:boolean;onFiles:(files:File[])=>void}){
  const t=useCopy();
  const input=useRef<HTMLInputElement>(null);
  return <div className="min-w-0">
    <input ref={input} hidden type="file" aria-label={title} multiple={multiple} accept="image/png,image/jpeg,image/avif,image/webp"
      onChange={e=>{onFiles(Array.from(e.target.files??[]));e.target.value='';}}/>
    <button type="button" {...(invalid?{'aria-invalid':true,'aria-describedby':'invalid-'+id}:v.props(id))} className="w-full border border-dashed border-accent/50 rounded-xl p-3 text-accent" onClick={()=>input.current?.click()}>
      {src&&<img src={src} className="w-full h-28 object-contain mb-2" alt=""/>}<FieldLabel optional={id!=='image'}>{title}</FieldLabel>
    </button>
    {invalid?<small className="field-error" id={'invalid-'+id} role="alert">{t('Choose a valid image up to 5 MiB.','اختر صورة صالحة حتى 5 MiB.','En fazla 5 MiB geçerli görsel seçin.')}</small>:v.note(id)}
  </div>;
}
