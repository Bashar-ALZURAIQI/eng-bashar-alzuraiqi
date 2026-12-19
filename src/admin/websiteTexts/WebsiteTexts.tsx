import { Visibility } from '../Visibility';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CheckCircle2, Edit3, Languages, RotateCcw, Save, Search, Type, X } from 'lucide-react';
import { languages, languageMeta, type Language, type Localized } from '../../content/i18n';
import { localUi } from '../../content/ui';
import { localAchievementCopy } from '../../content/publicPages';
import { profile } from '../../content/profile';
import {
  websiteTextDefinitions, websiteTextGroups, websiteTextPages, websiteTextSections,
  type WebsiteTextDefinition, type WebsiteTextGroupId,
} from '../../content/websiteTextRegistry';
import {
  isBlankWebsiteText, isEligibleWebsiteText, WEBSITE_TEXT_MAX, websiteTextValueIssue,
} from '../../content/websiteTextRules';
import { access, client } from '../session';
import { useCopy } from '../useCopy';
import { useLanguage } from '../../providers/LanguageContext';
import { FieldLabel } from '../../forms/FieldLabel';
import { useValidation, type Issues } from '../../forms/validation';
import { Shell } from '../Shell';
import '../capabilities/capabilities.css';
import './websiteTexts.css';

type PageRow = { page: string; key: string; value: Localized; position: number; visible: boolean };
type StatusFilter = 'all' | 'custom' | 'default' | 'optional';
const groupIds: WebsiteTextGroupId[] = ['home', 'about', 'projects', 'achievements', 'contact', 'site'];
const achievementDefaults = localAchievementCopy as Record<string, Localized>;

function defaultFor(def: WebsiteTextDefinition): Localized {
  if (def.collection === 'achievementCopy') return achievementDefaults[def.key] ?? { en: '', ar: '', tr: '' };
  return {
    en: localUi.en[def.key] ?? '',
    ar: localUi.ar[def.key] ?? '',
    tr: localUi.tr[def.key] ?? '',
  };
}

function sameCopy(a: Localized, b: Localized) {
  return languages.every(language => a[language] === b[language]);
}

function rowIssue(def: WebsiteTextDefinition, value: Localized) {
  if (def.optional) {
    if (isBlankWebsiteText(value)) return undefined;
    if (!languages.every(language => value[language].trim())) return 'incomplete';
  }
  return isEligibleWebsiteText(value, def.tokens) ? undefined : 'invalid';
}

function statusOf(def: WebsiteTextDefinition, row?: PageRow) {
  if (!row) return 'defaultFallback';
  if (!row.visible) return 'hidden';
  if (def.optional && isBlankWebsiteText(row.value)) return 'optionalHidden';
  return rowIssue(def, row.value) ? 'invalid' : 'published';
}

export function WebsiteTexts() {
  const t = useCopy();
  const { lang } = useLanguage();
  const title = t('Website texts', 'نصوص الموقع', 'Site metinleri');
  const [rows, setRows] = useState<PageRow[]>([]);
  const [working, setWorking] = useState(true);
  const [failed, setFailed] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<WebsiteTextGroupId | 'all'>('all');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [viewLang, setViewLang] = useState<Language>(lang);
  const [editing, setEditing] = useState<WebsiteTextDefinition>();
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const api = client;
    if (!api) {
      setFailed(true);
      setWorking(false);
      return;
    }
    const abort = new AbortController();
    async function load() {
      if (!api) return;
      setWorking(true);
      setFailed(false);
      try {
        const result = await api.from('page_content').select('*').in('page', websiteTextPages)
          .order('page').order('position').order('key').abortSignal(abort.signal).returns<PageRow[]>();
        if (abort.signal.aborted) return;
        if (result.error) setFailed(true);
        else setRows(result.data ?? []);
      } catch {
        if (!abort.signal.aborted) setFailed(true);
      } finally {
        if (!abort.signal.aborted) setWorking(false);
      }
    }
    void load();
    return () => abort.abort();
  }, [refresh]);

  const rowFor = (def: WebsiteTextDefinition) => rows.find(row => row.page === def.page && row.key === def.key);
  const nextPosition = (def: WebsiteTextDefinition) => {
    const pageRows = rows.filter(row => row.page === def.page);
    return pageRows.reduce((max, row) => Math.max(max, row.position), -1) + 1;
  };

  const normalized = query.trim().toLocaleLowerCase();
  const visibleDefinitions = websiteTextDefinitions.filter(def => {
    const row = rowFor(def);
    const defaultValue = defaultFor(def);
    if (group !== 'all' && def.group !== group) return false;
    if (status === 'custom' && (!row || sameCopy(row.value, defaultValue))) return false;
    if (status === 'default' && row && !sameCopy(row.value, defaultValue)) return false;
    if (status === 'optional' && !def.optional) return false;
    if (!normalized) return true;
    const haystack = [
      def.key, def.page, def.group, def.section,
      websiteTextGroups[def.group].en, websiteTextGroups[def.group].ar, websiteTextGroups[def.group].tr,
      websiteTextSections[def.section].en, websiteTextSections[def.section].ar, websiteTextSections[def.section].tr,
      ...Object.values(defaultValue), ...(row ? Object.values(row.value) : []),
    ];
    return haystack.some(value => String(value).toLocaleLowerCase().includes(normalized));
  }).sort((a, b) => {
    const groupOrder = groupIds.indexOf(a.group) - groupIds.indexOf(b.group);
    if (groupOrder) return groupOrder;
    const sectionOrder = Object.keys(websiteTextSections).indexOf(a.section) - Object.keys(websiteTextSections).indexOf(b.section);
    if (sectionOrder) return sectionOrder;
    return websiteTextDefinitions.indexOf(a) - websiteTextDefinitions.indexOf(b);
  });

  const grouped = new Map<string, WebsiteTextDefinition[]>();
  for (const def of visibleDefinitions) {
    const list = grouped.get(def.section) ?? [];
    list.push(def);
    grouped.set(def.section, list);
  }

  function labelFor(def: WebsiteTextDefinition) {
    const fallback = defaultFor(def);
    return fallback[viewLang] || fallback.en || def.key;
  }

  function statusLabel(def: WebsiteTextDefinition, row?: PageRow) {
    const statusName = statusOf(def, row);
    if (statusName === 'published') return t('Published', 'منشور', 'Yayında');
    if (statusName === 'optionalHidden') return t('Hidden optional text', 'نص اختياري مخفي', 'İsteğe bağlı metin gizli');
    if (statusName === 'hidden') return t('Hidden in database', 'مخفي في قاعدة البيانات', 'Veritabanında gizli');
    if (statusName === 'invalid') return t('Needs attention', 'يحتاج مراجعة', 'İlgi gerekiyor');
    return t('Default fallback', 'القيمة الافتراضية', 'Varsayılan değer');
  }

  const counts = {
    all: websiteTextDefinitions.length,
    custom: websiteTextDefinitions.filter(def => {
      const row = rowFor(def);
      return row && !sameCopy(row.value, defaultFor(def));
    }).length,
  };

  return <Shell title={title}><section className="capability-workspace website-workspace">
    <div className="capability-heading">
      <div>
        <p className="website-eyebrow"><Type aria-hidden="true"/>{t('Website Content & Text Management', 'إدارة محتوى ونصوص الموقع', 'Site içeriği ve metin yönetimi')}</p>
        <h1>{title}</h1>
        <p className="website-lead">{t('Edit public headings, labels, introductions and footer phrases in English, Arabic and Turkish without touching code. Contact page content stays in Contact & Social Links.', 'عدّل العناوين والتسميات والمقدمات وعبارات التذييل بالإنجليزية والعربية والتركية دون تعديل الكود. يبقى محتوى صفحة التواصل في روابط التواصل.', 'Genel başlıkları, etiketleri, girişleri ve alt bilgi ifadelerini kod değiştirmeden İngilizce, Arapça ve Türkçe düzenleyin. İletişim sayfası içeriği İletişim ve sosyal bağlantılar bölümünde kalır.')}</p>
      </div>
    </div>

    {editing ? <Editor
      key={editing.id}
      def={editing}
      defaultValue={defaultFor(editing)}
      original={rowFor(editing)}
      position={nextPosition(editing)}
      cancel={() => setEditing(undefined)}
      done={message => {
        setEditing(undefined);
        setNotice(message);
        setRefresh(value => value + 1);
      }}
    /> : <>
      {notice && <p role="status" className="website-notice"><CheckCircle2 aria-hidden="true"/>{notice}</p>}
      {working ? <p role="status">{t('Loading', 'جارٍ التحميل', 'Yükleniyor')}</p> : failed ? <div role="alert" className="website-error">
        <p>{t('The website texts could not load. Check your owner session and connection.', 'تعذّر تحميل نصوص الموقع. تحقق من جلسة المالك والاتصال.', 'Site metinleri yüklenemedi. Sahip oturumunuzu ve bağlantınızı kontrol edin.')}</p>
        <button className="action" onClick={() => setRefresh(value => value + 1)}>{t('Retry', 'إعادة المحاولة', 'Yeniden dene')}</button>
      </div> : <>
        <dl className="capability-summary">
          <div><dt>{t('Managed texts', 'النصوص المُدارة', 'Yönetilen metinler')}</dt><dd>{counts.all}</dd></div>
          <div><dt>{t('Customized', 'مخصصة', 'Özelleştirilmiş')}</dt><dd>{counts.custom}</dd></div>
          <div><dt>{t('Default text', 'النص الافتراضي', 'Varsayılan metin')}</dt><dd>{counts.all - counts.custom}</dd></div>
          <div><dt>{t('Languages', 'اللغات', 'Diller')}</dt><dd>EN · AR · TR</dd></div>
        </dl>

        <div className="website-toolbar">
          <div className="website-filter-row">
            <label className="capability-search"><Search aria-hidden="true"/>
              <input type="search" value={query} onChange={event => setQuery(event.target.value)}
                aria-label={t('Search texts', 'ابحث في النصوص', 'Metinlerde ara')}
                placeholder={t('Search by text, label, key or section', 'ابحث حسب النص أو التسمية أو المفتاح أو القسم', 'Metin, etiket, anahtar veya bölüme göre ara')}/>
            </label>
            <select value={status} aria-label={t('Filter by status', 'تصفية حسب الحالة', 'Duruma göre filtrele')}
              onChange={event => setStatus(event.target.value as StatusFilter)}>
              <option value="all">{t('All texts', 'كل النصوص', 'Tüm metinler')}</option>
              <option value="custom">{t('Customized only', 'المخصصة فقط', 'Yalnızca özelleştirilmiş')}</option>
              <option value="default">{t('Default only', 'الافتراضية فقط', 'Yalnızca varsayılan')}</option>
              <option value="optional">{t('Optional texts', 'النصوص الاختيارية', 'İsteğe bağlı metinler')}</option>
            </select>
          </div>
          <div className="website-filter-row website-page-tabs" role="group" aria-label={t('Page sections', 'أقسام الصفحات', 'Sayfa bölümleri')}>
            <button className="action" aria-pressed={group === 'all'} onClick={() => setGroup('all')}>
              {t('All pages', 'كل الصفحات', 'Tüm sayfalar')} <span className="website-count">{websiteTextDefinitions.length}</span>
            </button>
            {groupIds.map(id => <button key={id} className="action" aria-pressed={group === id} onClick={() => setGroup(id)}>
              {websiteTextGroups[id][lang]} <span className="website-count">{websiteTextDefinitions.filter(def => def.group === id).length}</span>
            </button>)}
          </div>
          <div className="website-language-bar">
            <span className="website-language-label"><Languages aria-hidden="true"/>{t('Preview language', 'لغة المعاينة', 'Önizleme dili')}</span>
            <div className="website-language-tabs" role="group" aria-label={t('Preview language', 'لغة المعاينة', 'Önizleme dili')}>
              {languages.map(language => <button key={language} className="action" aria-pressed={viewLang === language}
                aria-label={languageMeta[language].label} onClick={() => setViewLang(language)}>
                <span>{languageMeta[language].flag}</span>{languageMeta[language].label}
              </button>)}
            </div>
          </div>
        </div>

        {visibleDefinitions.length ? <div className="website-groups">
          {[...grouped.entries()].map(([section, items]) => <section key={section} className="website-section" aria-labelledby={'section-' + section}>
            <div className="website-section-heading">
              <h2 id={'section-' + section}>{websiteTextSections[section]?.[lang] ?? section}</h2>
              <span>{websiteTextGroups[items[0].group][lang]}</span>
            </div>
            <ul className="website-list">
              {items.map(def => {
                const row = rowFor(def);
                const defaultValue = defaultFor(def);
                const statusName = statusOf(def, row);
                const custom = Boolean(row && !sameCopy(row.value, defaultValue));
                const current = row ? row.value[viewLang] : defaultValue[viewLang];
                return <li key={def.id} className="website-card">
                  <div className="website-card-heading">
                    <div>
                      <h3>{labelFor(def)}</h3>
                      <p className="website-location">{websiteTextGroups[def.group][lang]} · {websiteTextSections[def.section][lang]}</p>
                    </div>
                    <span className="website-status" data-status={statusName}>{statusLabel(def, row)}</span>
                  </div>
                  <p className="website-current" dir={viewLang === 'ar' ? 'rtl' : 'ltr'} lang={viewLang}>
                    {current || <em>{t('Empty — hidden on the public site', 'فارغ — مخفي في الموقع العام', 'Boş — genel sitede gizli')}</em>}
                  </p>
                  <div className="capability-meta">
                    <span>{def.optional ? t('Optional', 'اختياري', 'İsteğe bağlı') : t('Required', 'مطلوب', 'Zorunlu')}</span>
                    <span>{custom ? t('Customized', 'مخصص', 'Özelleştirilmiş') : t('Default text', 'النص الافتراضي', 'Varsayılan metin')}</span>
                    <code title={def.page + '/' + def.key}>{def.page}/{def.key}</code>
                  </div>
                  <div className="capability-actions">
                    <button className="action" onClick={() => { setNotice(''); setEditing(def); }}>
                      <Edit3 aria-hidden="true"/>{t('Edit text', 'تعديل النص', 'Metni düzenle')}
                    </button>
                  </div>
                </li>;
              })}
            </ul>
          </section>)}
        </div> : <p role="status" className="website-empty">{t('No matching website texts.', 'لا توجد نصوص مطابقة.', 'Eşleşen site metni yok.')}</p>}
      </>}
    </>}
  </section></Shell>;
}

function Editor({ def, defaultValue, original, position, cancel, done }: {
  def: WebsiteTextDefinition;
  defaultValue: Localized;
  original?: PageRow;
  position: number;
  cancel: () => void;
  done: (message: string) => void;
}) {
  const t = useCopy();
  const { lang } = useLanguage();
  const labels = websiteTextSections[def.section];
  const [tab, setTab] = useState<Language>(lang);
  const [draft, setDraft] = useState<Localized>(() => original ? { ...original.value } : { ...defaultValue });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const lock = useRef(false);
  const resetDialog = useRef<HTMLDialogElement>(null);
  const initial = original ? original.value : defaultValue;
  const [visible, setVisible] = useState(original?.visible ?? true);
  const dirty = !sameCopy(draft, initial) || visible !== (original?.visible ?? true);
  const trimmed: Localized = { en: draft.en.trim(), ar: draft.ar.trim(), tr: draft.tr.trim() };
  const label = defaultValue[lang] || defaultValue.en || def.key;

  const issues: Issues = {};
  if (def.optional) {
    if (languages.some(language => trimmed[language])) {
      for (const language of languages) if (!trimmed[language]) issues['value.' + language] = 'translation';
    }
  } else {
    for (const language of languages) if (!trimmed[language]) issues['value.' + language] = 'required';
  }
  for (const language of languages) {
    if (!trimmed[language] || issues['value.' + language]) continue;
    const issue = websiteTextValueIssue(trimmed[language], def.tokens);
    if (issue && issue !== 'required') issues['value.' + language] = issue;
  }
  const v = useValidation(issues);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  async function persist(value: Localized, mode: 'save' | 'reset') {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      if (!client || await access() !== 'owner') throw new Error('AUTH');
      const nextVisible = mode === 'reset' ? original?.visible ?? true : visible;
      const result = original
        ? await client.from('page_content').update({ value, visible: nextVisible })
          .eq('page', original.page).eq('key', original.key)
          .eq('visible', original.visible).eq('position', original.position)
          .eq('value', JSON.stringify(original.value))
          .select('page,key,value,position,visible').maybeSingle()
        : await client.from('page_content').insert({
          page: def.page, key: def.key, value, position, visible: nextVisible,
        }).select('page,key,value,position,visible').maybeSingle();
      if (result.error) {
        if (result.error.code === '23505') throw new Error('STALE');
        throw new Error('SAVE');
      }
      if (result.data?.visible !== nextVisible) throw new Error('STALE');
      done(mode === 'reset'
        ? t('Text reset to the default value.', 'تمت إعادة النص إلى القيمة الافتراضية.', 'Metin varsayılan değere sıfırlandı.')
        : t('Changes saved.', 'تم حفظ التغييرات.', 'Değişiklikler kaydedildi.'));
    } catch (caught) {
      const code = caught instanceof Error ? caught.message : '';
      if (code === 'STALE') setError(t('This text changed in another session. Your draft is kept. Reload to review the latest version.', 'تغير هذا النص في جلسة أخرى. تم الاحتفاظ بمسودتك. أعد التحميل لمراجعة أحدث نسخة.', 'Bu metin başka bir oturumda değişti. Taslağınız korundu. En son sürümü görmek için yeniden yükleyin.'));
      else if (code === 'AUTH') setError(t('Your owner session could not be verified with MFA. Sign in again before saving.', 'تعذّر التحقق من جلسة المالك عبر المصادقة الثنائية. سجّل الدخول مرة أخرى قبل الحفظ.', 'Sahip oturumunuz MFA ile doğrulanamadı. Kaydetmeden önce tekrar giriş yapın.'));
      else setError(t('Could not save this text. Check your connection and try again. Your draft is kept.', 'تعذّر حفظ هذا النص. تحقق من اتصالك وحاول مرة أخرى. تم الاحتفاظ بمسودتك.', 'Bu metin kaydedilemedi. Bağlantınızı kontrol edip tekrar deneyin. Taslağınız korundu.'));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!v.check(event.currentTarget, setTab)) return;
    void persist(trimmed, 'save');
  }

  function close() {
    if (busy) return;
    if (dirty && !window.confirm(t('Discard unsaved changes?', 'هل تريد تجاهل التغييرات غير المحفوظة؟', 'Kaydedilmemiş değişiklikler atılsın mı?'))) return;
    cancel();
  }

  function reset() {
    resetDialog.current?.close();
    if (original) void persist({ ...defaultValue }, 'reset');
    else done(t('Text reset to the default value.', 'تمت إعادة النص إلى القيمة الافتراضية.', 'Metin varsayılan değere sıfırlandı.'));
  }

  function preview(text: string) {
    let output = text;
    if (def.tokens.includes('{name}')) output = output.split('{name}').join(profile.name);
    if (def.tokens.includes('{year}')) output = output.split('{year}').join(String(new Date().getFullYear()));
    return output;
  }

  const savedValue = original ? original.value[tab] : defaultValue[tab];
  const previewDraft = trimmed[tab];
  const canReset = Boolean(original && !sameCopy(original.value, defaultValue)) || dirty;

  return <div className="capability-editor website-editor">
    <form noValidate className="website-editor-form" onSubmit={save}>
      <div className="website-editor-heading">
        <div>
          <p className="website-location">{websiteTextGroups[def.group][lang]} · {labels[lang]}</p>
          <h2>{label}</h2>
          <p className="website-location">{def.optional
            ? t('Optional text: leave all three languages empty to hide it on the public site.', 'نص اختياري: اترك اللغات الثلاث فارغة لإخفائه في الموقع العام.', 'İsteğe bağlı metin: genel sitede gizlemek için üç dili de boş bırakın.')
            : t('Required text: complete all three languages before saving.', 'نص مطلوب: أكمل اللغات الثلاث قبل الحفظ.', 'Zorunlu metin: kaydetmeden önce üç dili de tamamlayın.')}</p>
        </div>
        <span className="website-status" data-status={statusOf(def, original)}>{statusOf(def, original) === 'published'
          ? t('Published', 'منشور', 'Yayında')
          : original?.visible === false ? t('Hidden', 'مخفي', 'Gizli')
          : original ? t('Saved value', 'قيمة محفوظة', 'Kayıtlı değer') : t('Default fallback', 'القيمة الافتراضية', 'Varsayılan değer')}</span>
      </div>

      <div className="website-editor-grid">
        <fieldset disabled={busy} className="website-fields">
          <legend>{t('Text in three languages', 'النص باللغات الثلاث', 'Üç dilde metin')}</legend>
          <Visibility value={visible} onChange={setVisible}/>
          {!visible && <p>{t('Hidden overrides use the built-in default.', 'عند إخفاء النص المخصص يظهر النص الافتراضي.', 'Gizlenen metnin yerine varsayılan metin kullanılır.')}</p>}
          <div className="capability-tabs website-language-tabs" role="group" aria-label={t('Translation language', 'لغة الترجمة', 'Çeviri dili')}>
            {languages.map(language => <button key={language} type="button" className="action" aria-pressed={tab === language}
              onClick={() => setTab(language)}>
              {languageMeta[language].flag} {languageMeta[language].label}{v.count(language)}
              {trimmed[language] && <span aria-label={t('Translation entered', 'تم إدخال الترجمة', 'Çeviri girildi')}>✓</span>}
            </button>)}
          </div>
          <label className="website-textarea-label">
            <FieldLabel optional={def.optional}>{languageMeta[tab].label}</FieldLabel>
            <textarea rows={5} lang={tab} dir={tab === 'ar' ? 'rtl' : 'ltr'} value={draft[tab]}
              {...v.props('value.' + tab)}
              onChange={event => setDraft({ ...draft, [tab]: event.target.value })}/>
            {v.note('value.' + tab)}
          </label>
          <div className="website-field-meta">
            <span>{trimmed[tab].length}/{WEBSITE_TEXT_MAX}</span>
            {def.tokens.length > 0 && <span>{t('Allowed placeholders', 'العناصر النائبة المسموح بها', 'İzin verilen yer tutucular')}: <code>{def.tokens.join(' ')}</code></span>}
          </div>
        </fieldset>

        <aside className="website-reference" aria-label={t('Reference and preview', 'المرجع والمعاينة', 'Referans ve önizleme')}>
          <div className="website-reference-card">
            <h3>{t('Saved value', 'القيمة المحفوظة', 'Kayıtlı değer')}</h3>
            <p className="website-location">{original
              ? t('Stored in the database and published when eligible.', 'محفوظة في قاعدة البيانات وتُنشر عند استيفاء الشروط.', 'Veritabanında saklanır ve uygun olduğunda yayınlanır.')
              : t('No saved row yet; the public site uses the built-in default.', 'لا يوجد صف محفوظ بعد؛ يستخدم الموقع العام القيمة الافتراضية المضمنة.', 'Henüz kayıtlı satır yok; genel site yerleşik varsayılanı kullanır.')}</p>
            <p className="website-value" dir={tab === 'ar' ? 'rtl' : 'ltr'} lang={tab}>{savedValue || '—'}</p>
          </div>
          <div className="website-reference-card">
            <h3>{t('Default value', 'القيمة الافتراضية', 'Varsayılan değer')}</h3>
            <p className="website-value" dir={tab === 'ar' ? 'rtl' : 'ltr'} lang={tab}>{defaultValue[tab] || '—'}</p>
          </div>
          <div className="website-reference-card website-preview-card">
            <h3>{t('Draft preview', 'معاينة المسودة', 'Taslak önizleme')}{dirty && <span className="website-draft-badge">{t('Unsaved draft', 'مسودة غير محفوظة', 'Kaydedilmemiş taslak')}</span>}</h3>
            {previewDraft ? <p className="website-preview" dir={tab === 'ar' ? 'rtl' : 'ltr'} lang={tab}>{preview(previewDraft)}</p>
              : <p className="website-location">{def.optional
                ? t('Hidden on the website because all languages will be empty.', 'مخفي في الموقع لأن جميع اللغات ستكون فارغة.', 'Tüm diller boş olacağı için sitede gizlenecek.')
                : t('Enter text to preview it.', 'أدخل نصًا لمعاينته.', 'Önizlemek için metin girin.')}</p>}
            <p className="website-location">{t('Rendered and displayed as plain text. HTML is not allowed.', 'يُعرض كنص عادي. لا يُسمح باستخدام HTML.', 'Düz metin olarak işlenir ve gösterilir. HTML izin verilmez.')}</p>
          </div>
        </aside>
      </div>

      {error && <p role="alert" className="website-error">{error}</p>}
      <div className="capability-actions capability-form-actions">
        <button className="action visit" type="submit" disabled={busy}>{busy
          ? t('Saving', 'جارٍ الحفظ', 'Kaydediliyor')
          : <><Save aria-hidden="true"/>{t('Save text', 'حفظ النص', 'Metni kaydet')}</>}</button>
        <button className="action" type="button" disabled={busy} onClick={close}><X aria-hidden="true"/>{t('Cancel', 'إلغاء', 'İptal')}</button>
        <button className="action" type="button" disabled={busy || !canReset} onClick={() => resetDialog.current?.showModal()}>
          <RotateCcw aria-hidden="true"/>{t('Reset to default', 'إعادة إلى الافتراضي', 'Varsayılana sıfırla')}
        </button>
      </div>
    </form>
    <dialog ref={resetDialog} className="capability-dialog" aria-label={t('Confirm reset', 'تأكيد إعادة التعيين', 'Sıfırlamayı onayla')}>
      <p>{t('Reset this text to its original default value? This replaces the saved value in the database.', 'هل تريد إعادة هذا النص إلى قيمته الافتراضية الأصلية؟ سيؤدي ذلك إلى استبدال القيمة المحفوظة في قاعدة البيانات.', 'Bu metin özgün varsayılan değerine sıfırlansın mı? Bu, veritabanındaki kayıtlı değeri değiştirir.')}</p>
      <button className="action" type="button" onClick={() => resetDialog.current?.close()}>{t('Cancel', 'إلغاء', 'İptal')}</button>
      <button className="action visit" type="button" onClick={reset}>{t('Reset', 'إعادة تعيين', 'Sıfırla')}</button>
    </dialog>
  </div>;
}
