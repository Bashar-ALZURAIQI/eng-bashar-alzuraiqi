import { content } from '../data/content';
import type { Localized } from './i18n';

export interface AchievementCategory {
  id: string;
  slug: string;
  label: Localized;
  singular?: Localized;
  icon?: 'certificate' | 'trophy' | 'research' | 'images' | 'flag' | 'users' | 'book' | 'training';
  order: number;
}

const localAchievementCategories: AchievementCategory[] = [
  {
    id: 'certificate', slug: 'certificates', icon: 'certificate', order: 10,
    label: { en: 'Certificates', ar: 'الشهادات', tr: 'Sertifikalar' },
    singular: { en: 'Certificate', ar: 'شهادة', tr: 'Sertifika' },
  },
  {
    id: 'award', slug: 'awards', icon: 'trophy', order: 20,
    label: { en: 'Awards', ar: 'الجوائز', tr: 'Ödüller' },
    singular: { en: 'Award', ar: 'جائزة', tr: 'Ödül' },
  },
  {
    id: 'research', slug: 'research', icon: 'research', order: 30,
    label: { en: 'Research', ar: 'الأبحاث', tr: 'Araştırma' },
    singular: { en: 'Research', ar: 'بحث', tr: 'Araştırma' },
  },
  {
    id: 'gallery', slug: 'gallery', icon: 'images', order: 40,
    label: { en: 'Gallery', ar: 'المعرض', tr: 'Galeri' },
  },
];
export const achievementCategories = content('achievementCategories', localAchievementCategories);

export function validateCategories(categories: AchievementCategory[], records: { kind: string }[]) {
  const ids = new Set<string>(['all']);
  const slugs = new Set<string>();
  for (const { id, slug } of categories) {
    if (!id.trim() || !slug.trim() || ids.has(id) || slugs.has(slug)) throw new Error('Invalid achievement category: ' + id);
    ids.add(id);
    slugs.add(slug);
  }
  for (const { kind } of records) {
    if (kind === 'all' || !ids.has(kind)) throw new Error('Reassign or remove records before deleting category: ' + kind);
  }
}

export interface Achievement {
  id: string;
  kind: string; // Stable achievement category ID.
  title: Localized;
  issuer: Localized;
  year: string;
  description: Localized;
  issueDate?: Localized;
  duration?: Localized;
  credentialId?: string;
  additionalImages?: string[];
  credentialUrl?: string;
  /** Approved public document link. */
  url?: string;
  /** Link to verify the credential with the issuer, when available. */
  verifyUrl?: string;
  /** Preview image for the visual gallery (real documents when available). */
  image?: string;
  /** Supply only public PDFs. Downloads require explicit approval. */
  fileUrl?: string;
  allowDownload?: boolean;
  /**
   * DEMO FLAG: when true this entry is temporary demonstration content,
   * not a verified credential. Set to false for real entries.
   */
  isDemo: boolean;
}

/**
 * DEMO CONTENT: these entries are temporary placeholders marked with
 * `isDemo: true`. Replace them with real certificates, awards, and
 * publications — no invented credentials are presented as real.
 */
const localAchievements: Achievement[] = [
  {
    id: 'cert-fullstack-basics',
    kind: 'certificate',
    title: {
      en: 'Full-Stack Web Development Fundamentals',
      ar: 'أساسيات تطوير الويب الشامل',
      tr: 'Full-Stack Web Geliştirme Temelleri',
    },
    issuer: { en: 'Online learning platform', ar: 'منصة تعلم إلكتروني', tr: 'Çevrimiçi öğrenme platformu' },
    year: '2025',
    description: {
      en: 'Covered frontend and backend fundamentals: HTML/CSS, JavaScript, REST APIs, and relational databases.',
      ar: 'غطى أساسيات الواجهة الأمامية والخلفية: HTML/CSS و JavaScript وواجهات REST وقواعد البيانات العلائقية.',
      tr: 'Frontend ve backend temellerini kapsadı: HTML/CSS, JavaScript, REST API\'leri ve ilişkisel veritabanları.',
    },
    image:
      'https://images.pexels.com/photos/8112202/pexels-photo-8112202.jpeg?auto=compress&cs=tinysrgb&w=1200',
    isDemo: true,
  },
  {
    id: 'cert-python-data',
    kind: 'certificate',
    title: {
      en: 'Python for Data Science — Intro',
      ar: 'بايثون لعلم البيانات — تمهيدي',
      tr: 'Veri Bilimi için Python — Giriş',
    },
    issuer: { en: 'Online learning platform', ar: 'منصة تعلم إلكتروني', tr: 'Çevrimiçi öğrenme platformu' },
    year: '2025',
    description: {
      en: 'Introductory coursework in Python, NumPy, and Pandas with a small exploratory analysis capstone.',
      ar: 'دراسة تمهيدية في بايثون و NumPy و Pandas مع مشروع تحليلي استكشافي صغير.',
      tr: 'Python, NumPy ve Pandas\'a giriş ve küçük bir keşifsel analiz projesi.',
    },
    image:
      'https://images.pexels.com/photos/8112185/pexels-photo-8112185.jpeg?auto=compress&cs=tinysrgb&w=1200',
    isDemo: true,
  },
  {
    id: 'award-hackathon',
    kind: 'award',
    title: {
      en: 'Campus Hackathon — Finalist Team',
      ar: 'هاكاثون الجامعة — فريق نهائي',
      tr: 'Kampüs Hackathon — Finalist Takım',
    },
    issuer: { en: 'University engineering faculty', ar: 'كلية الهندسة الجامعية', tr: 'Üniversite mühendislik fakültesi' },
    year: '2025',
    description: {
      en: 'Reached the finals with a rapid prototype addressing a campus accessibility problem.',
      ar: 'بلغ النهائيات بنموذج أولي سريع يعالج مشكلة وصول في الحرم الجامعي.',
      tr: 'Kampüs erişilebilirlik sorununu çözen hızlı bir prototiple finallere ulaştı.',
    },
    image:
      'https://images.pexels.com/photos/6565255/pexels-photo-6565255.jpeg?auto=compress&cs=tinysrgb&w=1200',
    isDemo: true,
  },
  {
    id: 'award-deans-list',
    kind: 'award',
    title: {
      en: 'Academic Excellence Recognition',
      ar: 'تكريم للتميز الأكاديمي',
      tr: 'Akademik Mükemmellik Takdiri',
    },
    issuer: { en: 'University', ar: 'الجامعة', tr: 'Üniversite' },
    year: '2026',
    description: {
      en: 'Recognized for strong academic standing. (Placeholder entry — replace with the exact honor and term.)',
      ar: 'تكريم للمستوى الأكاديمي المتقدم. (إدخال مؤقت — استبدله بالتكريم والفصل الدقيق.)',
      tr: 'Güçlü akademik durum için takdir. (Yer tutucu — gerçek onur ve dönemi ile değiştirin.)',
    },
    image:
      'https://images.pexels.com/photos/37012315/pexels-photo-37012315.jpeg?auto=compress&cs=tinysrgb&w=1200',
    isDemo: true,
  },
  {
    id: 'research-sensor-survey',
    kind: 'research',
    title: {
      en: 'Energy-Efficient Routing in Wireless Sensor Networks — Survey (in progress)',
      ar: 'التوجيه الموفر للطاقة في شبكات الحساسات اللاسلكية — مراجعة (قيد التنفيذ)',
      tr: 'Kablosuz Sensör Ağlarında Enerji Verimli Yönlendirme — Derleme (devam ediyor)',
    },
    issuer: { en: 'Independent research', ar: 'بحث مستقل', tr: 'Bağımsız araştırma' },
    year: '2026',
    description: {
      en: 'A structured literature survey consolidating 30+ papers into a taxonomy of routing strategies. Draft in internal review.',
      ar: 'مسح منظم للأدبيات يوحد أكثر من 30 ورقة في تصنيف لاستراتيجيات التوجيه. المسودة قيد المراجعة الداخلية.',
      tr: '30+ makaleyi yönlendirme stratejileri taksonomisine kavuşturan yapılandırılmış bir literatür taraması. Taslak iç incelemede.',
    },
    image:
      'https://images.pexels.com/photos/6424591/pexels-photo-6424591.jpeg?auto=compress&cs=tinysrgb&w=1200',
    isDemo: true,
  },
];
export const achievements = content('achievements', localAchievements);

export const participantsHeading: Localized = {
  ar: 'الشخصيات المشاركة',
  en: 'Participants',
  tr: 'Katılımcılar',
};

export interface GalleryPhoto extends Omit<Achievement, 'issuer' | 'year' | 'image'> {
  image: string;
  issuer?: Localized;
  year?: string;
  people?: string[];
  roles?: (Localized|null)[];
  event?: Localized;
  alternatives?: Record<string, Localized>;
  location?: Localized;
  captions?: Record<string, Localized>;
}

const pexels = (id: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1200`;

const localGalleryPhotos: GalleryPhoto[] = [
  {
    id: 'demo-meeting', kind: 'gallery', isDemo: true, image: pexels(7688375),
    title: { en: 'Professional Meeting', ar: 'لقاء مهني', tr: 'İş Toplantısı' },
    description: { en: 'A team discussing a project in an office.', ar: 'فريق يناقش مشروعًا في المكتب.', tr: 'Ofiste bir projeyi tartışan ekip.' },
  },
  {
    id: 'demo-conference', kind: 'gallery', isDemo: true, image: pexels(20173227),
    title: { en: 'Academic Conference', ar: 'مؤتمر أكاديمي', tr: 'Akademik Konferans' },
    description: { en: 'A conference audience in a lecture hall.', ar: 'حضور مؤتمر في قاعة محاضرات.', tr: 'Konferans salonundaki dinleyiciler.' },
  },
  {
    id: 'demo-team', kind: 'gallery', isDemo: true, image: pexels(9242832),
    additionalImages: [pexels(33373082)],
    title: { en: 'Engineering Team Event', ar: 'فعالية فريق هندسي', tr: 'Mühendislik Ekibi Etkinliği' },
    description: { en: 'A hands-on engineering workshop.', ar: 'ورشة عمل هندسية تطبيقية.', tr: 'Uygulamalı mühendislik atölyesi.' },
  },
];
export const galleryPhotos = content('galleryPhotos', localGalleryPhotos);

validateCategories(achievementCategories, [...achievements, ...galleryPhotos]);

export const achievementKindLabels = Object.fromEntries(
  achievementCategories.map(category => [category.id, category.singular ?? category.label])
);
