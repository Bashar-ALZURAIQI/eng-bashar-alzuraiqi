import type { Validation } from '../forms/validation';
import { FieldLabel } from '../forms/FieldLabel';
import { useCopy } from './useCopy';
import { useState, type ReactNode } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Brand } from '../components/Brand';
import { HeroCircuits } from '../components/HeroCircuits';
import { useLanguage } from '../providers/LanguageContext';
import { useTheme, themes } from '../providers/ThemeContext';
import { languages } from '../content/i18n';
import './access.css';

export function Panel({ title, children }: { title: string; children: ReactNode }) {
  const t = useCopy();
  return <main className="access-page">
    <div aria-hidden="true" className="absolute inset-0"><HeroCircuits /></div>
    <section className="access-panel" aria-labelledby="access-title">
      <div className="flex justify-between gap-3 mb-8">
        <Preferences />
      </div>
      <div className="flex justify-center"><Brand /></div>
      <h1 id="access-title">{title}</h1>
      {children}
      <a className="block mt-6 text-center" href="/">{t('Back to Website','العودة إلى الموقع','Siteye dön')}</a>
    </section>
  </main>;
}

export function Password({ v, label, name, current = false }: { v:Validation; label: string; name: string; current?: boolean }) {
  const [shown, setShown] = useState(false);
  const t = useCopy();
  return <div>
    <label htmlFor={name}><FieldLabel>{label}</FieldLabel></label>
    <div className="relative">
      <input {...v.props(name)} dir="ltr" id={name} name={name} required autoComplete={current ? 'current-password' : 'new-password'}
        type={shown ? 'text' : 'password'} style={{ paddingRight: '3rem' }} />
      <button type="button" className="absolute right-0 top-0 h-full px-3" aria-pressed={shown}
        aria-label={t('Show password','إظهار كلمة المرور','Parolayı göster') + ' · ' + label}
        onClick={() => setShown(!shown)}>{shown ? <EyeOff size={19} /> : <Eye size={19} />}</button>
    </div>
    {v.note(name)}
  </div>;
}


export function Preferences() {
  const t = useCopy();
  const { lang, setLang } = useLanguage();
  const { theme, setTheme } = useTheme();
  return <>
    <select aria-label={t('Language','اللغة','Dil')} value={lang}
      onChange={e => setLang(e.target.value as typeof lang)}>
      {languages.map(l => <option key={l} value={l}>{l.toUpperCase()}</option>)}
    </select>
    <select aria-label={t('Theme','المظهر','Tema')} value={theme}
      onChange={e => setTheme(e.target.value as typeof theme)}>
      {themes.map((v,i) => <option key={v} value={v}>{[
        t('Dark','داكن','Koyu'),t('Light','فاتح','Açık'),t('Midnight','منتصف الليل','Gece'),
      ][i]}</option>)}
    </select>
  </>;
}
