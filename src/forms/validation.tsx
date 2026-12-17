import { useId, useState } from 'react';
import { languages, type Language, type Localized } from '../content/i18n';
import { useLanguage } from '../providers/LanguageContext';
import './validation.css';

const messages = {
  period: ['Enter YYYY or YYYY-MM.', 'أدخل السنة أو السنة والشهر.', 'YYYY veya YYYY-AA girin.'],
  dateOrder: ['The end date precedes the start date.', 'تاريخ النهاية يسبق تاريخ البداية.', 'Bitiş tarihi başlangıçtan önce.'],
  academic: ['Enter a number from 0 to 100.', 'أدخل رقمًا من 0 إلى 100.', '0 ile 100 arasında bir sayı girin.'],
  required: ['Fill in this field.', 'أكمل هذا الحقل.', 'Bu alanı doldurun.'],
  translation: ['Enter this translation.', 'أدخل ترجمة هذا الحقل.', 'Bu çeviriyi girin.'],
  characters: ['Remove angle brackets and control characters.', 'أزل الأقواس الزاوية ومحارف التحكم.', 'Açılı ayraçları ve kontrol karakterlerini kaldırın.'],
  tooLong: ['Use at most 600 characters.', 'استخدم 600 حرف كحد أقصى.', 'En fazla 600 karakter kullanın.'],
  placeholders: ['Use only the allowed placeholders for this text.', 'استخدم فقط العناصر النائبة المسموح بها لهذا النص.', 'Bu metin için yalnızca izin verilen yer tutucuları kullanın.'],
  categoryName: ['Choose a different name. This label is reserved or already used.', 'اختر اسمًا آخر. هذا الاسم محجوز أو مستخدم.', 'Başka bir ad seçin. Bu ad ayrılmış veya kullanılıyor.'],
  category: ['Choose a category.', 'اختر تصنيفًا.', 'Kategori seçin.'],
  year: ['Enter a four-digit year.', 'أدخل السنة بأربعة أرقام.', 'Dört basamaklı bir yıl girin.'],
  position: ['Use a whole number from 0 to 2147483647.', 'أدخل عددًا صحيحًا من 0 إلى 2147483647.', '0 ile 2147483647 arasında bir tam sayı girin.'],
  slug: ['Use lowercase a–z, numbers and single hyphens only.', 'استخدم أحرف a–z صغيرة وأرقامًا وشرطة واحدة بين الكلمات.', 'Küçük a–z harfleri, rakamlar ve tek tire kullanın.'],
  duplicate: ['This path is already used. Choose another.', 'المسار مستخدم. اختر مسارًا آخر.', 'Bu adres kullanımda. Başka bir adres seçin.'],
  cover: ['Choose a cover image.', 'اختر صورة الغلاف.', 'Kapak görseli seçin.'],
  pdf: ['Choose a valid PDF up to 10 MiB.', 'اختر ملف PDF صالحًا حتى 10 MiB.', 'En fazla 10 MiB geçerli PDF seçin.'],
  pdfLink: ['Use a public HTTPS link ending in .pdf.', 'استخدم رابط HTTPS عامًا ينتهي بـ .pdf.', '.pdf ile biten genel HTTPS bağlantısı girin.'],
  repeat: ['This image is already selected.', 'هذه الصورة محددة بالفعل.', 'Bu görsel zaten seçildi.'],
  image: ['Choose a valid JPEG, PNG, WebP or AVIF up to 5 MiB.', 'اختر صورة JPEG أو PNG أو WebP أو AVIF صالحة حتى 5 MiB.', 'En fazla 5 MiB geçerli JPEG, PNG, WebP veya AVIF seçin.'],
  https: ['Enter a complete public HTTPS URL.', 'أدخل رابط HTTPS عامًا كاملًا.', 'Tam bir herkese açık HTTPS adresi girin.'],
  nested: ['Enter one URL without a second address inside it.', 'أدخل رابطًا واحدًا دون رابط آخر بداخله.', 'İç içe adresler yerine tek bir bağlantı girin.'],
  credentials: ['Remove credentials from the URL.', 'احذف بيانات الدخول من الرابط.', 'Adresten giriş bilgilerini kaldırın.'],
  local: ['Use a public host. Local addresses are not supported.', 'استخدم عنوانًا عامًا. العناوين المحلية غير مدعومة.', 'Yerel adres yerine herkese açık bir adres kullanın.'],
  github: ['Use https://github.com/username/repository', 'أدخل مسار مستودع مثل https://github.com/username/repository', 'https://github.com/username/repository biçimini kullanın.'],
  email: ['Enter a valid email address.', 'أدخل عنوان بريد إلكتروني صالحًا.', 'Geçerli bir e-posta adresi girin.'],
  code: ['Enter six digits.', 'أدخل ستة أرقام.', 'Altı rakam girin.'],
  strength: ['Use 12+ characters with uppercase and lowercase letters, a number and a symbol.', 'استخدم 12 محرفًا على الأقل تشمل حرفًا لاتينيًا كبيرًا وصغيرًا ورقمًا ورمزًا.', 'En az 12 karakter, büyük ve küçük harf, rakam ve simge kullanın.'],
  mismatch: ['Passwords do not match.', 'كلمتا المرور غير متطابقتين.', 'Parolalar eşleşmiyor.'],
};
export type Issues = Record<string, keyof typeof messages | undefined>;

export function translations(issues:Issues, key:string, value:Localized|null, optional=false) {
  if (optional && !languages.some(l=>value?.[l].trim())) return;
  for (const l of languages) if (!value?.[l].trim()) issues[key+'.'+l]='translation';
}

export function positionIssue(n:number) {
  return Number.isInteger(n)&&n>=0&&n<=2147483647 ? undefined : 'position';
}

export function useValidation(issues:Issues = {}) {
  const {lang}=useLanguage();
  const id=useId();
  const [attempted,setAttempted]=useState(false);
  const [live,setLive]=useState<Issues>({});
  const errors={...live,...(attempted?issues:{})};
  function props(key:string) {
    return {'aria-invalid': errors[key]?true:undefined, 'aria-describedby':errors[key]?id+key:undefined};
  }
  function note(key:string) {
    const code=errors[key];
    return code?<small className="field-error" role="alert" id={id+key}>{messages[code][languages.indexOf(lang)]}</small>:null;
  }
  function count(l:Language) {
    const n=Object.keys(errors).filter(k=>errors[k]&&k.endsWith('.'+l)).length;
    return n?<span className="field-error"> ({n})</span>:null;
  }
  function check(form:HTMLFormElement, switchTab?:(l:Language)=>void, extra:Issues={}) {
    const all={...issues,...extra};
    setAttempted(true);
    setLive(extra);
    const keys=Object.keys(all).filter(k=>all[k]);
    if (!keys.length) return true;
    const first=languages.find(l=>keys.some(k=>k.endsWith('.'+l)));
    if(first) switchTab?.(first);
    requestAnimationFrame(()=>{
      const target=form.querySelector<HTMLElement>('[aria-invalid="true"]');
      target?.focus({preventScroll:true});
      target?.scrollIntoView({block:'center',behavior:'instant'});
    });
    return false;
  }
  return {props,note,count,check,attempted,setLive,reset:()=>{setAttempted(false);setLive({});}};
}

export type Validation = ReturnType<typeof useValidation>;
