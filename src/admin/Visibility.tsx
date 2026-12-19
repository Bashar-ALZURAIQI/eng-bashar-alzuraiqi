import { FieldLabel } from '../forms/FieldLabel';
import { useCopy } from './useCopy';

export function Visibility({value,onChange,name='visibility'}:{
  value:boolean; onChange:(visible:boolean)=>void; name?:string;
}){
  const t=useCopy();
  return <label className="min-w-0"><FieldLabel>{t('Visibility','الظهور','Görünürlük')}</FieldLabel>
    <select name={name} value={String(value)} onChange={e=>onChange(e.target.value==='true')}>
      <option value="true">{t('Visible','ظاهر','Görünür')}</option>
      <option value="false">{t('Hidden','مخفي','Gizli')}</option>
    </select>
  </label>;
}
