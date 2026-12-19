import { Visibility } from '../Visibility';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import type { Language } from '../../content/i18n';
import type { Validation } from '../../forms/validation';
import { FieldLabel } from '../../forms/FieldLabel';
import { useCopy } from '../useCopy';
import type { Item, Row } from './data';

export function Order({index,count,move}:{index:number;count:number;move:(to:number)=>void}){
  const t=useCopy();
  return <div className="project-tools">
    <button className="action" type="button" disabled={!index} aria-label={t('Up','أعلى','Yukarı')} onClick={()=>move(index-1)}><ArrowUp/></button>
    <button className="action" type="button" disabled={index===count-1} aria-label={t('Down','أسفل','Aşağı')} onClick={()=>move(index+1)}><ArrowDown/></button>
    <button className="action remove" type="button" aria-label={t('Remove','إزالة','Kaldır')} onClick={()=>move(-1)}><Trash2/></button>
  </div>;
}

export function Details({row,change,tab,v}:{v:Validation;row:Row;change:(r:Row)=>void;tab:Language}){
  const t=useCopy();
  const groups=[
    ['technologies',t('Technologies','التقنيات','Teknolojiler')],
    ['features',t('Features','المزايا','Özellikler')],
    ['outcomes',t('Outcomes','النتائج','Sonuçlar')],
    ['publicDocs',t('Public documents','وثائق عامة','Herkese açık belgeler')],
  ] as const;
  return <>
    <section className="desk-box profile-editor">
      <h2>{t('Public links','الروابط العامة','Herkese açık bağlantılar')}</h2>
      {(['repoUrl','demoUrl'] as const).map(key=><label key={key}><FieldLabel optional>{key==='repoUrl'?t('GitHub repository','مستودع GitHub','GitHub deposu'):t('Public live demo','رابط العرض العام','Herkese açık demo')}</FieldLabel>
        <input dir="ltr" name={key} {...v.props(key)} type="url" placeholder={key==='repoUrl'?'https://github.com/username/repository':'https://example.org/demo'} value={row[key]??''} onChange={e=>change({...row,[key]:e.target.value||null})}/>
        {v.note(key)}
      </label>)}
    </section>
    <div className="grid gap-4 xl:grid-cols-2 items-start">
    {groups.map(([kind,title])=>{
      const items=row.project_items.filter(i=>i.kind===kind);
      function update(next:Item[]){
        change({...row,project_items:[...row.project_items.filter(i=>i.kind!==kind),...next]});
      }
      return <section key={kind} data-kind={kind} className="desk-box profile-editor">
        <div className="project-tools justify-between">
          <h2>{title}</h2>
          <button className="action" type="button" onClick={()=>update([...items,{kind,visible:true,position:items.length,
            label:kind==='technologies'?null:{en:'',ar:'',tr:''},technology:kind==='technologies'?'':null,link:null}])}>
            <Plus/>{t('Add','إضافة','Ekle')}
          </button>
        </div>
        {items.map((item,i)=>{
          const id=kind+i;
          const field=kind==='technologies'?id:id+'.'+tab;
          const patch=(values:Partial<Item>)=>update(items.map((it,j)=>i===j?{...it,...values}:it));
          return <div key={i} className="grid gap-2 min-w-0">
            <label><FieldLabel>{title} {i+1}</FieldLabel>
            <input required {...v.props(field)} aria-label={title+' '+(i+1)} dir={kind!=='technologies'&&tab==='ar'?'rtl':'ltr'}
              value={item.label?.[tab]??item.technology??''} onChange={e=>patch(item.label?
                {label:{...item.label,[tab]:e.target.value}}:{technology:e.target.value})}/>
            {v.note(field)}</label>
            {kind==='publicDocs'&&<label><FieldLabel>{t('Approved public document URL','رابط وثيقة عامة معتمدة','Onaylı herkese açık belge bağlantısı')}</FieldLabel><input required {...v.props(id+'Url')} aria-label={'URL '+(i+1)} type="url" dir="ltr" placeholder="https://example.org/document" value={item.link??''} onChange={e=>patch({link:e.target.value})}/>{v.note(id+'Url')}</label>}
            <Visibility name={id+'Visibility'} value={item.visible} onChange={visible=>patch({visible})}/>
            <Order index={i} count={items.length} move={to=>{
              const next=items.slice();next.splice(i,1);
              if(to>=0)next.splice(to,0,item);
              update(next);
            }}/>
          </div>;
        })}
      </section>;
    })}
    </div>
  </>;
}
