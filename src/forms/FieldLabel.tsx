import type { ReactNode } from 'react';
import { useLanguage } from '../providers/LanguageContext';

export function FieldLabel({children, optional=false}:{children:ReactNode;optional?:boolean}){
  const {lang}=useLanguage();
  return <span className="field-label">{children}
    {optional?<span className="optional-mark"> ({({en:'optional',ar:'اختياري',tr:'isteğe bağlı'})[lang]})</span>
      :<span className="required-mark" aria-hidden="true">*</span>}
  </span>;
}
