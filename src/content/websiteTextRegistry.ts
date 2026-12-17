import type { Localized } from './i18n';

export type WebsiteTextGroupId = 'home' | 'about' | 'projects' | 'achievements' | 'contact' | 'site';
export type WebsiteTextCollection = 'ui' | 'achievementCopy';

export interface WebsiteTextDefinition {
  id: string;
  collection: WebsiteTextCollection;
  page: string;
  key: string;
  group: WebsiteTextGroupId;
  section: string;
  optional: boolean;
  tokens: readonly string[];
}

const l = (en: string, ar: string, tr: string): Localized => ({ en, ar, tr });

export const websiteTextGroups: Record<WebsiteTextGroupId, Localized> = {
  home: l('Home page', 'الصفحة الرئيسية', 'Ana sayfa'),
  about: l('About page', 'صفحة نبذة عني', 'Hakkımda sayfası'),
  projects: l('Projects pages', 'صفحات المشاريع', 'Projeler sayfaları'),
  achievements: l('Achievements page', 'صفحة الإنجازات', 'Başarılar sayfası'),
  contact: l('Contact page', 'صفحة التواصل', 'İletişim sayfası'),
  site: l('Navigation & site-wide', 'التنقل وعناصر الموقع', 'Gezinme ve site geneli'),
};

export const websiteTextSections: Record<string, Localized> = {
  'site.navigation': l('Navigation bar', 'شريط التنقل', 'Gezinme çubuğu'),
  'site.appearance': l('Theme and language controls', 'أدوات السمة واللغة', 'Tema ve dil denetimleri'),
  'site.menu': l('Mobile menu', 'قائمة الهاتف', 'Mobil menü'),
  'site.notfound': l('Not found page', 'صفحة غير موجودة', 'Bulunamadı sayfası'),
  'site.footer': l('Footer', 'تذييل الموقع', 'Alt bilgi'),
  'home.hero': l('Hero section', 'القسم الرئيسي', 'Giriş bölümü'),
  'home.about': l('About preview', 'معاينة نبذة عني', 'Hakkımda önizlemesi'),
  'home.featured': l('Featured projects', 'المشاريع المميزة', 'Öne çıkan projeler'),
  'home.skills': l('Technical skills', 'المهارات التقنية', 'Teknik beceriler'),
  'home.journey': l('Background highlights', 'أبرز المحطات', 'Geçmiş öne çıkanları'),
  'home.achievements': l('Achievements highlights', 'أبرز الإنجازات', 'Başarı öne çıkanları'),
  'home.contact': l('Contact call-to-action', 'دعوة التواصل', 'İletişim çağrısı'),
  'about.header': l('Page header', 'ترويسة الصفحة', 'Sayfa başlığı'),
  'about.bio': l('Biography panel', 'لوحة النبذة', 'Biyografi paneli'),
  'about.background': l('Background and languages', 'الخلفية واللغات', 'Geçmiş ve diller'),
  'about.skills': l('Technical skills', 'المهارات التقنية', 'Teknik beceriler'),
  'about.journey': l('Journey timeline', 'الخط الزمني للرحلة', 'Yolculuk zaman çizelgesi'),
  'projects.list': l('Projects index', 'فهرس المشاريع', 'Projeler dizini'),
  'projects.card': l('Project cards', 'بطاقات المشاريع', 'Proje kartları'),
  'projects.detail': l('Project detail page', 'صفحة تفاصيل المشروع', 'Proje ayrıntı sayfası'),
  'achievements.page': l('Achievements list', 'قائمة الإنجازات', 'Başarılar listesi'),
  'achievements.modal': l('Credential preview dialog', 'نافذة معاينة المستند', 'Belge önizleme penceresi'),
  'achievements.copy': l('Page headings', 'عناوين الصفحة', 'Sayfa başlıkları'),
  'contact.composer': l('Email composer', 'محرر البريد', 'E-posta düzenleyici'),
  'contact.page': l('Contact page', 'صفحة التواصل', 'İletişim sayfası'),
};

const optionalUi = new Set([
  'home.samples', 'home.contactNote', 'about.focus', 'about.story', 'about.demo',
  'projects.subtitle', 'footer.built',
]);
const optionalAchievement = new Set(['intro', 'photoIntro']);
const tokenMap: Record<string, readonly string[]> = {
  'hero.open': ['{name}'],
  'hero.unavailable': ['{name}'],
  'footer.copyright': ['{year}', '{name}'],
};

const definitions: WebsiteTextDefinition[] = [];

function add(collection: WebsiteTextCollection, group: WebsiteTextGroupId, section: string, keys: readonly string[]) {
  for (const key of keys) {
    const page = collection === 'ui' ? key.split('.')[0] : 'achievementCopy';
    definitions.push({
      id: collection + ':' + key,
      collection, page, key, group, section,
      optional: collection === 'ui' ? optionalUi.has(key) : optionalAchievement.has(key),
      tokens: tokenMap[key] ?? [],
    });
  }
}

add('ui', 'site', 'site.navigation', ['nav.home', 'nav.about', 'nav.projects', 'nav.achievements', 'nav.contact', 'home.navigation']);
add('ui', 'site', 'site.appearance', ['theme.dark', 'theme.light', 'theme.midnight', 'theme.label', 'lang.label']);
add('ui', 'site', 'site.menu', ['menu.open', 'menu.close']);
add('ui', 'site', 'site.notfound', ['notfound.title', 'notfound.body', 'notfound.cta']);
add('ui', 'site', 'site.footer', ['footer.copyright', 'footer.rights', 'footer.built']);

add('ui', 'home', 'home.hero', ['hero.greeting', 'hero.areas', 'hero.cta.projects', 'hero.cta.contact', 'hero.social', 'hero.open']);
add('ui', 'home', 'home.about', ['about.preview.badge', 'about.preview.more']);
add('ui', 'home', 'home.featured', ['home.featured.badge', 'home.featured.title', 'home.featured.cta']);
add('ui', 'home', 'home.skills', ['home.skills.badge', 'home.skills.title', 'home.skills.cta', 'home.samples', 'home.nlp', 'home.model', 'home.docker']);
add('ui', 'home', 'home.journey', ['home.journey.badge', 'home.journey.title', 'home.journey.cta', 'home.present']);
add('ui', 'home', 'home.achievements', ['home.achievements.badge', 'home.achievements.title', 'home.achievements.cta']);
add('ui', 'home', 'home.contact', ['home.contactNote']);

add('ui', 'about', 'about.header', ['about.title', 'about.kicker', 'about.focus']);
add('ui', 'about', 'about.bio', ['about.who']);
add('ui', 'about', 'about.background', ['about.education', 'about.experience', 'about.leadership', 'about.languages', 'about.native']);
add('ui', 'about', 'about.skills', ['about.skills', 'about.demo', 'about.pcb']);
add('ui', 'about', 'about.journey', ['about.timeline', 'about.story', 'about.categories', 'about.all', 'about.featured', 'about.external']);

add('ui', 'projects', 'projects.list', ['projects.heading', 'projects.subtitle', 'projects.search', 'projects.empty', 'projects.back']);
add('ui', 'projects', 'projects.card', ['projects.featured', 'projects.view', 'projects.source', 'projects.demo', 'projects.live']);
add('ui', 'projects', 'projects.detail', ['projects.overview', 'projects.results', 'projects.features', 'projects.docs', 'projects.images', 'projects.zoom', 'projects.close', 'projects.tech', 'projects.related', 'projects.problem', 'projects.solution', 'projects.contributions']);

add('ui', 'achievements', 'achievements.page', ['achievements.all', 'achievements.allPhotos', 'achievements.photoDemo', 'achievements.sample', 'achievements.search', 'achievements.empty', 'achievements.pages', 'achievements.previous', 'achievements.next', 'achievements.demo']);
add('ui', 'achievements', 'achievements.modal', ['achievements.view', 'achievements.close', 'achievements.noPreview', 'achievements.verify', 'achievements.document', 'achievements.pdf', 'achievements.id', 'achievements.image', 'achievements.zoom', 'achievements.restore']);
add('achievementCopy', 'achievements', 'achievements.copy', ['heading', 'intro', 'photos', 'photoIntro']);

add('ui', 'contact', 'contact.composer', ['contact.sender', 'contact.reply', 'contact.subject', 'contact.message', 'contact.draft', 'contact.copy', 'contact.failed']);
add('ui', 'contact', 'contact.page', ['contact.title', 'contact.email', 'contact.copied']);

export const websiteTextDefinitions: readonly WebsiteTextDefinition[] = definitions;

export const websiteTextPages = [...new Set(websiteTextDefinitions.map(item => item.page))].sort();

export const uiTextPage = new Map(
  websiteTextDefinitions.filter(item => item.collection === 'ui').map(item => [item.key, item.page]),
);

export const achievementTextKeys = new Set(
  websiteTextDefinitions.filter(item => item.collection === 'achievementCopy').map(item => item.key),
);
