import type { Language, Localized } from './i18n';

export interface BackgroundMetadata {
  start_period?: string | null;
  end_period?: string | null;
  ongoing?: boolean;
  expected_end?: boolean;
  isDemo?: boolean;
  location?: Localized;
  specialization?: Localized;
  level?: Localized;
  responsibilities?: Localized;
  contributions?: Localized;
  website?: string;
  academic_result?: number;
  image?: {src:string;alt:Localized};
  position?: number;
}

type Period = Pick<BackgroundMetadata, 'start_period' | 'end_period' | 'ongoing' | 'expected_end'> & {period:string};

export function backgroundPeriod(row:Period, locale:Language, present:string) {
  if(!row.start_period&&!row.end_period&&!row.ongoing) return row.period.replace('present',present);
  function format(value:string) {
    const [year,month]=value.split('-').map(Number);
    return month
      ? new Intl.DateTimeFormat(locale,{year:'numeric',month:'short',timeZone:'UTC'}).format(new Date(Date.UTC(year,month-1,1)))
      : new Intl.NumberFormat(locale,{useGrouping:false}).format(year);
  }
  const expected={en:'Expected',ar:'متوقع',tr:'Beklenen'}[locale];
  const end=row.expected_end&&row.end_period ? expected+' '+format(row.end_period)
    : row.ongoing ? present : row.end_period ? format(row.end_period) : '';
  return [row.start_period?format(row.start_period):'',end].filter(Boolean).join(' – ');
}
