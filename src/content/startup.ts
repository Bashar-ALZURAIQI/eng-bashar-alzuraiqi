import type { Language } from './i18n';

export const messages = {
  en: ['Loading…', 'Could not load the portfolio.', 'Retry'],
  ar: ['جارٍ التحميل…', 'تعذّر تحميل الموقع.', 'إعادة المحاولة'],
  tr: ['Yükleniyor…', 'Site yüklenemedi.', 'Yeniden dene'],
};

export const homeLabel: Record<Language,string> = {en:'Home', ar:'الرئيسية', tr:'Ana Sayfa'};

export const projectStatus = {
  ar: {
    unavailable: 'تعذّر تحميل تفاصيل المشروع مؤقتًا.',
    script: 'لعرض تفاصيل المشروع، فعّل JavaScript ثم أعد تحميل الصفحة.',
    back: 'العودة إلى المشاريع',
  },
  en: {
    unavailable: 'Project details are temporarily unavailable.',
    script: 'Enable JavaScript and reload the page to view project details.',
    back: 'Back to projects',
  },
  tr: {
    unavailable: 'Proje ayrıntıları şu anda yüklenemiyor.',
    script: 'Proje ayrıntılarını görmek için JavaScript’i etkinleştirip sayfayı yenileyin.',
    back: 'Projelere dön',
  },
};
