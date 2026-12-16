import { useEffect, useRef, useState, type FormEvent } from 'react';
import { languages, type Localized } from '../../content/i18n';
import { FieldLabel } from '../../forms/FieldLabel';
import { positionIssue, translations, useValidation, type Issues } from '../../forms/validation';
import { useLanguage } from '../../providers/LanguageContext';
import { client } from '../session';
import { useCopy } from '../useCopy';
import type { Entry, Section } from './Background';

const blank = (): Localized => ({en:'',ar:'',tr:''});
const datePattern = /^[1-9][0-9]{3}(?:-(?:0[1-9]|1[0-2]))?$/;

function initial(section:Section):Entry {
  return {id:crypto.randomUUID(),section,kind:section==='education'?'education':section==='experience'?'experience':'activity',
    title:blank(),place:blank(),description:blank(),period:'',position:0,visible:false,image:null,isDemo:true,
    start_period:null,end_period:null,ongoing:false,expected_end:false,location:null,specialization:null,
    level:null,responsibilities:null,contributions:null,website:null,academic_result:null,experience_type:null};
}

export function BackgroundEditor({original,section,onClose,onSaved}: {
  original?:Entry;section:Section;onClose:()=>void;onSaved:()=>void;
}) {
  const t=useCopy();
  const {lang}=useLanguage();
  const [tab,setTab]=useState(lang);
  const [baseline]=useState(()=>original??initial(section));
  const [draft,setDraft]=useState(baseline);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const submitting=useRef(false);
  const dirty=JSON.stringify(draft)!==JSON.stringify(baseline);
  const education=section==='education';
  const labels={
    title:education?t('Degree or qualification','الدرجة أو المؤهل','Derece veya yeterlilik'):t('Position or role','المنصب أو الدور','Pozisyon veya görev'),
    place:education?t('Institution','المؤسسة التعليمية','Eğitim kurumu'):t('Organization','المؤسسة','Kuruluş'),
    specialization:education?t('Field of study','مجال الدراسة','Çalışma alanı'):section==='volunteering'?t('Activity or initiative','النشاط أو المبادرة','Etkinlik veya girişim'):t('Organizational unit','الوحدة التنظيمية','Kuruluş birimi'),
    level:t('Academic level','المستوى الأكاديمي','Akademik düzey'),
    location:t('City and country','المدينة والدولة','Şehir ve ülke'),
    description:t('Description','الوصف','Açıklama'),
    responsibilities:t('Responsibilities','المسؤوليات','Sorumluluklar'),
    contributions:t('Achievements and activities','الإنجازات والأنشطة','Başarılar ve etkinlikler'),
  };
  const fields=(Object.keys(labels) as (keyof typeof labels)[]).filter(key=>
    education?key!=='responsibilities':key!=='level'&&(key!=='specialization'||section==='leadership'||section==='volunteering'));
  const issues:Issues={position:positionIssue(draft.position)};
  for(const key of fields)translations(issues,key,draft[key]??null,key!=='title'&&key!=='place');
  if(draft.start_period&&!datePattern.test(draft.start_period))issues.start_period='period';
  if(draft.end_period&&!datePattern.test(draft.end_period))issues.end_period='period';
  if(draft.start_period&&draft.end_period&&!issues.start_period&&!issues.end_period){
    const shared=Math.min(draft.start_period.length,draft.end_period.length);
    if(draft.start_period.slice(0,shared)>draft.end_period.slice(0,shared))issues.end_period='dateOrder';
  }
  if(draft.expected_end&&!draft.end_period)issues.end_period='required';
  if(draft.website&&(!/^https:\/\/[^/@\s]+(?:[/?#]|$)/.test(draft.website)))issues.website='https';
  if(draft.academic_result!==null&&draft.academic_result!==undefined&&
    (!Number.isFinite(draft.academic_result)||draft.academic_result<0||draft.academic_result>100))issues.academic_result='academic';
  const validation=useValidation(issues);
  useEffect(()=>{
    if(!dirty)return;
    const warn=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue=true;};
    window.addEventListener('beforeunload',warn);
    return ()=>window.removeEventListener('beforeunload',warn);
  },[dirty]);

  function update<K extends keyof Entry>(key:K,value:Entry[K]) {
    setDraft(current=>({...current,[key]:value}));
  }
  function leave(reset=false){
    if(dirty&&!confirm(t('Discard unsaved changes?','هل تريد تجاهل التغييرات غير المحفوظة؟','Kaydedilmemiş değişiklikler silinsin mi?')))return;
    if(reset){setDraft(baseline);validation.reset();setError('');}
    else onClose();
  }
  async function save(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(submitting.current||!validation.check(event.currentTarget,setTab))return;
    if(draft.visible&&!baseline.visible&&!confirm(t('Make this record public?','هل تريد إظهار هذا السجل للعامة؟','Bu kayıt herkese açık olsun mu?')))return;
    const changed=draft.start_period!==baseline.start_period||draft.end_period!==baseline.end_period||
      draft.ongoing!==baseline.ongoing||draft.expected_end!==baseline.expected_end;
    const period=changed?[draft.start_period,draft.end_period].filter(Boolean).join(' – '):draft.period;
    submitting.current=true;
    setBusy(true);setError('');
    try {
      if(!client)throw Error();
      const {data,error}=await client.rpc('write_background',{prior:original??null,draft:{...draft,period}});
      if(error)throw error;
      if(data!==draft.id)throw Error();
      onSaved();
    } catch(error) {
      setError((error as {code?:string}).code==='40001'?
        t('This record changed elsewhere. Keep this draft open and refresh the list in another tab.',
          'تغيّر هذا السجل في مكان آخر. أبقِ المسودة مفتوحة وحدّث القائمة في تبويب آخر.',
          'Bu kayıt başka bir yerde değişti. Taslağı açık tutup listeyi başka bir sekmede yenileyin.'):
        t('Save was not confirmed. Check the latest record before retrying.',
          'لم يتأكد الحفظ. تحقق من أحدث نسخة قبل المحاولة مجددًا.',
          'Kayıt doğrulanmadı. Tekrar denemeden önce güncel kaydı kontrol edin.'));
    } finally {submitting.current=false;setBusy(false);}
  }
  return <section className="desk-box">
    <h1>{education
      ? original?t('Edit education','تحرير التعليم','Eğitimi düzenle'):t('Add education','إضافة تعليم','Eğitim ekle')
      : section==='leadership'?original?t('Edit leadership','تحرير دور قيادي','Liderliği düzenle'):t('Add leadership','إضافة دور قيادي','Liderlik ekle')
      : section==='volunteering'?original?t('Edit volunteering','تحرير التطوع','Gönüllülüğü düzenle'):t('Add volunteering','إضافة تطوع','Gönüllülük ekle')
      : original?t('Edit experience','تحرير الخبرة','Deneyimi düzenle'):t('Add experience','إضافة خبرة','Deneyim ekle')}</h1>
    <form noValidate onSubmit={save} aria-busy={busy} className="grid gap-4">
      <fieldset disabled={busy} className="grid gap-4">
        <nav className="project-tools" aria-label={t('Translations','الترجمات','Çeviriler')}>
          {languages.map(language=><button key={language} className="action" type="button" aria-pressed={tab===language}
            onClick={()=>setTab(language)}>{language.toUpperCase()}{validation.count(language)}</button>)}
        </nav>
        <div className="grid gap-3 sm:grid-cols-2" lang={tab} dir={tab==='ar'?'rtl':'ltr'}>
          {fields.map(key=>{
            const required=key==='title'||key==='place';
            const field=key+'.'+tab;
            const props={...validation.props(field),value:draft[key]?.[tab]??'',required,
              onChange:(event:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement>)=>
                update(key,{...(draft[key]??blank()),[tab]:event.target.value})};
            return <label key={key}><FieldLabel optional={!required}>{labels[key]}</FieldLabel>
              {key==='description'||key==='contributions'||key==='responsibilities'?<textarea {...props} rows={3}/>:<input {...props}/>}
              {validation.note(field)}
            </label>;
          })}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label><FieldLabel optional>{t('Start date (YYYY or YYYY-MM)','البداية (السنة أو السنة والشهر)','Başlangıç (YYYY veya YYYY-AA)')}</FieldLabel>
            <input dir="ltr" {...validation.props('start_period')} value={draft.start_period??''}
              onChange={event=>update('start_period',event.target.value||null)}/>
            {validation.note('start_period')}
          </label>
          <label><FieldLabel optional={!draft.expected_end}>{draft.expected_end?t('Expected graduation','التخرج المتوقع','Beklenen mezuniyet'):
            t('End date (YYYY or YYYY-MM)','النهاية (السنة أو السنة والشهر)','Bitiş (YYYY veya YYYY-AA)')}</FieldLabel>
            <input dir="ltr" required={draft.expected_end} disabled={draft.ongoing&&!draft.expected_end}
              {...validation.props('end_period')} value={draft.end_period??''}
              onChange={event=>update('end_period',event.target.value||null)}/>
            {validation.note('end_period')}
          </label>
          {education&&<label><FieldLabel optional>{t('Academic result','النتيجة الأكاديمية','Akademik sonuç')}</FieldLabel>
            <input type="number" min="0" max="100" step="any" {...validation.props('academic_result')}
              value={draft.academic_result??''} onChange={event=>update('academic_result',event.target.value===''?null:event.target.valueAsNumber)}/>
            {validation.note('academic_result')}
          </label>}
          {section==='experience'&&<label><FieldLabel optional>{t('Experience type','نوع الخبرة','Deneyim türü')}</FieldLabel>
            <select value={draft.experience_type??''} onChange={event=>update('experience_type',event.target.value||null)}>
              <option value="">{t('Not specified','غير محدد','Belirtilmemiş')}</option>
              <option value="employment">{t('Employment','عمل','İstihdam')}</option>
              <option value="internship">{t('Internship','تدريب عملي','Staj')}</option>
              <option value="training">{t('Training','تدريب مهني','Mesleki eğitim')}</option>
              <option value="research">{t('Research','بحث','Araştırma')}</option>
              <option value="other">{t('Other','أخرى','Diğer')}</option>
            </select>
          </label>}
          <label><FieldLabel optional>{t('Institution website','موقع المؤسسة','Kurum web sitesi')}</FieldLabel>
            <input type="url" dir="ltr" {...validation.props('website')} value={draft.website??''}
              onChange={event=>update('website',event.target.value||null)}/>
            {validation.note('website')}
          </label>
          <label><FieldLabel>{t('Display order','ترتيب العرض','Görüntüleme sırası')}</FieldLabel>
            <input type="number" required min="0" {...validation.props('position')} value={Number.isNaN(draft.position)?'':draft.position}
              onChange={event=>update('position',event.target.valueAsNumber)}/>
            {validation.note('position')}
          </label>
        </div>
        {original?.period&&!original.start_period&&<p>{t('Original date','التاريخ الأصلي','Özgün tarih')} · <bdi>{original.period}</bdi></p>}
        <div className="project-tools">
          <label><input type="checkbox" checked={draft.ongoing} onChange={event=>{
            const ongoing=event.target.checked;
            if(!education&&ongoing&&draft.end_period&&!confirm(t('Clear the end date for this ongoing role?','هل تريد مسح تاريخ انتهاء هذا الدور المستمر؟','Devam eden bu görevin bitiş tarihi temizlensin mi?')))return;
            setDraft(row=>({...row,ongoing,expected_end:education&&ongoing&&!!row.end_period,
              end_period:!education&&ongoing?null:row.end_period}));
          }}/>{education?t('Currently studying','أدرس حاليًا','Eğitim sürüyor'):t('Ongoing role','دور مستمر','Devam eden görev')}</label>
          {education&&draft.ongoing&&<label><input type="checkbox" checked={draft.expected_end} onChange={event=>{
            const expected_end=event.target.checked;
            setDraft(row=>({...row,expected_end,end_period:expected_end?row.end_period:null}));
          }}/>{t('Use an expected graduation date','تحديد تاريخ تخرج متوقع','Beklenen mezuniyet tarihi kullan')}</label>}
          <label><input type="checkbox" checked={draft.visible} onChange={event=>update('visible',event.target.checked)}/>{t('Visible','ظاهر','Görünür')}</label>
          <label><input type="checkbox" checked={draft.isDemo} onChange={event=>update('isDemo',event.target.checked)}/>{t('Demo','تجريبي','Demo')}</label>
        </div>
      </fieldset>
      {error&&<p role="alert">{error}</p>}
      <div className="project-tools">
        <button className="primary" disabled={busy}>{busy?t('Saving…','جارٍ الحفظ…','Kaydediliyor…'):t('Save','حفظ','Kaydet')}</button>
        <button type="button" className="action" disabled={busy} onClick={()=>leave(true)}>{t('Reset','إعادة ضبط','Sıfırla')}</button>
        <button type="button" className="action" disabled={busy} onClick={()=>leave()}>{t('Cancel','إلغاء','İptal')}</button>
      </div>
    </form>
  </section>;
}
