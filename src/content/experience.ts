import { content } from '../data/content';
import type { BackgroundMetadata } from './background';
import type { JourneyFields } from './journey';
import type { Localized } from './i18n';

export interface SkillDisplay { name?: Localized; description?: Localized; proficiency?: Localized; logo?: string; website?: string; demo?: boolean }

export interface SkillGroup {
  id: string;
  label: Localized;
  icon: 'code' | 'cpu' | 'brain' | 'tool';
  skills: string[];
  description?: Localized;
  details?: Record<string,SkillDisplay>;
}

export interface TimelineEntry extends BackgroundMetadata, JourneyFields {
  related?: {title:Localized; href:string};
  image?: { src: string; alt: Localized };
  id: string;
  period: string;
  title: Localized;
  place: Localized;
  description: Localized;
  kind: 'education' | 'experience' | 'activity';
}

export interface LeadershipEntry extends BackgroundMetadata {
  id: string;
  role: Localized;
  org: Localized;
  period: string;
  description: Localized;
}

export interface EducationEntry extends BackgroundMetadata {
  id: string;
  degree: Localized;
  school: Localized;
  period: string;
  detail: Localized;
}

/**
 * DEMO CONTENT: institutions, dates, and entries below are temporary
 * placeholders. Replace with real education, experience, and activities.
 */
const localSkillGroups: SkillGroup[] = [
  {
    id: 'software',
    label: { en: 'Software', ar: 'برمجيات', tr: 'Yazılım' },
    icon: 'code',
    skills: ['TypeScript', 'React', 'Node.js', 'Python', 'C/C++', 'SQL'],
  },
  {
    id: 'hardware',
    label: { en: 'Hardware & Embedded', ar: 'عتاد وأنظمة مدمجة', tr: 'Donanım ve Gömülü' },
    icon: 'cpu',
    skills: ['ESP32', 'Arduino', 'MQTT', 'I2C / SPI', 'PCB basics'],
  },
  {
    id: 'ai',
    label: { en: 'AI & Data', ar: 'ذكاء اصطناعي وبيانات', tr: 'YZ ve Veri' },
    icon: 'brain',
    skills: ['scikit-learn', 'NLP fundamentals', 'Pandas', 'Model evaluation'],
  },
  {
    id: 'practices',
    label: { en: 'Tools & Practices', ar: 'أدوات وممارسات', tr: 'Araçlar ve Uygulamalar' },
    icon: 'tool',
    skills: ['Git', 'Linux', 'Docker basics', 'LaTeX', 'Figma'],
  },
];
export const skillGroups = content('skillGroups', localSkillGroups);

const localEducation: EducationEntry[] = [
  {
    id: 'bsc-ce',
    degree: { en: 'B.Sc. in Computer Engineering', ar: 'بكالوريوس في هندسة الحاسوب', tr: 'Bilgisayar Mühendisliği Lisansı' },
    school: { en: 'University — placeholder name', ar: 'الجامعة — اسم مؤقت', tr: 'Üniversite — yer tutucu ad' },
    period: '2023 — present',
    detail: {
      en: 'Core coursework in digital design, computer architecture, operating systems, and algorithms.',
      ar: 'مقررات أساسية في التصميم الرقمي ومعمارية الحاسوب وأنظمة التشغيل والخوارزميات.',
      tr: 'Dijital tasarım, bilgisayar mimarisi, işletim sistemleri ve algoritmalarda temel dersler.',
    },
  },
  {
    id: 'high-school',
    degree: { en: 'High School Diploma — Scientific Stream', ar: 'شهادة ثانوية — المسار العلمي', tr: 'Lise Diploması — Fen Bilimleri' },
    school: { en: 'Secondary school — placeholder name', ar: 'المدرسة الثانوية — اسم مؤقت', tr: 'Lise — yer tutucu ad' },
    period: '2019 — 2023',
    detail: {
      en: 'Graduated with focus on mathematics and physics.',
      ar: 'تخرج بتركيز على الرياضيات والفيزياء.',
      tr: 'Matematik ve fizik odaklı mezuniyet.',
    },
  },
];
export const education = content('education', localEducation);

const localExperience: TimelineEntry[] = [
  {
    id: 'exp-lab-assistant',
    period: '2025 — present',
    kind: 'experience',
    title: { en: 'Student Lab Assistant (volunteer)', ar: 'مساعد مختبر طلابي (تطوع)', tr: 'Öğrenci Laboratuvar Asistanı (gönüllü)' },
    place: { en: 'University engineering lab', ar: 'مختبر هندسة الجامعة', tr: 'Üniversite mühendislik laboratuvarı' },
    description: {
      en: 'Helping maintain lab equipment and supporting first-year students with practical electronics sessions.',
      ar: 'أساعد في صيانة معدات المختبر ودعم طلبة السنة الأولى في جلسات الإلكترونيات العملية.',
      tr: 'Laboratuvar ekipmanlarının bakımına yardım eden ve birinci sınıf öğrencilerine uygulamalı elektronik oturumlarında destek olan.',
    },
  },
  {
    id: 'exp-freelance',
    period: '2024 — 2025',
    kind: 'experience',
    title: { en: 'Freelance Web Developer', ar: 'مطور ويب مستقل', tr: 'Serbest Web Geliştirici' },
    place: { en: 'Self-employed', ar: 'عمل حر', tr: 'Serbest çalışma' },
    description: {
      en: 'Built small websites and internal tools for local clients. Placeholder entry — replace with real engagements.',
      ar: 'بنيت مواقع ويب صغيرة وأدوات داخلية لعملاء محليين. إدخال مؤقت — استبدله بتجارب حقيقية.',
      tr: 'Yerel müşteriler için küçük web siteleri ve dahili araçlar geliştirdim. Yer tutucu giriş.',
    },
  },
  {
    id: 'act-community',
    period: '2024 — present',
    kind: 'activity',
    title: { en: 'Tech Community Volunteering', ar: 'تطوع في المجتمع التقني', tr: 'Teknoloji Topluluğu Gönüllülüğü' },
    place: { en: 'Local student communities', ar: 'مجتمعات طلابية محلية', tr: 'Yerel öğrenci toplulukları' },
    description: {
      en: 'Organizing study groups and introductory workshops for fellow students.',
      ar: 'تنظيم مجموعات دراسية وورش عمل تمهيدية للطلاب.',
      tr: 'Öğrenciler için çalışma grupları ve giriş seviyesi atölyeler düzenliyorum.',
    },
  },
];
export const experience = content('experience', localExperience);

const localLeadership: LeadershipEntry[] = [
  {
    id: 'lead-club',
    role: { en: 'Technical team member', ar: 'عضو الفريق التقني', tr: 'Teknik ekip üyesi' },
    org: { en: 'Student engineering club — placeholder', ar: 'نادي هندسة الطلبة — مؤقت', tr: 'Öğrenci mühendislik kulübü — yer tutucu' },
    period: '2025 — present',
    description: {
      en: 'Supporting workshop events and maintaining the club’s project showcase.',
      ar: 'دعم فعاليات الورش وصيانة معرض مشاريع النادي.',
      tr: 'Atölye etkinliklerini destekliyor ve kulübün proje vitrinini sürdürüyor.',
    },
  },
  {
    id: 'lead-mentor',
    role: { en: 'Peer mentor', ar: 'مرشد أكاديمي', tr: 'Akran mentoru' },
    org: { en: 'First-year mentoring program — placeholder', ar: 'برنامج إرشاد السنة الأولى — مؤقت', tr: 'Birinci sınıf mentorluk programı — yer tutucu' },
    period: '2025 — 2026',
    description: {
      en: 'Mentoring new students on programming fundamentals and study habits.',
      ar: 'إرشاد الطلاب الجدد حول أساسيات البرمجة وعادات الدراسة.',
      tr: 'Yeni öğrencilere programlama temelleri ve çalışma alışkanlıkları konusunda mentorluk.',
    },
  },
];
export const leadership = content('leadership', localLeadership);

const localJourney: TimelineEntry[] = [
  {
    id: 'j-2019',
    period: '2019',
    kind: 'education',
    title: { en: 'First line of code', ar: 'أول سطر برمجي', tr: 'İlk kod satırı' },
    place: { en: 'Self-taught', ar: 'التعلم الذاتي', tr: 'Kendi kendine öğrenme' },
    description: {
      en: 'Discovered programming through small scripts and never looked back.',
      ar: 'اكتشفت البرمجة عبر نصوص صغيرة ولم أنظر خلفي منذ ذلك الحين.',
      tr: 'Küçük betiklerle programlamayı keşfettim ve hiç geri dönmedim.',
    },
  },
  {
    id: 'j-2023',
    period: '2023',
    kind: 'education',
    title: { en: 'Started Computer Engineering', ar: 'بدأت هندسة الحاسوب', tr: 'Bilgisayar Mühendisliğine başladım' },
    place: { en: 'University', ar: 'الجامعة', tr: 'Üniversite' },
    description: {
      en: 'Enrolled in Computer Engineering, where hardware meets software.',
      ar: 'التحقت بهندسة الحاسوب، حيث يلتقي العتاد بالبرمجيات.',
      tr: 'Donanım ile yazılımın buluştuğu Bilgisayar Mühendisliğine kaydoldum.',
    },
  },
  {
    id: 'j-2024',
    period: '2024',
    kind: 'activity',
    title: { en: 'Joined the community', ar: 'انضمام إلى المجتمع', tr: 'Topluluğa katıldım' },
    place: { en: 'Student tech clubs', ar: 'الأندية التقنية الطلابية', tr: 'Öğrenci teknoloji kulüpleri' },
    description: {
      en: 'Started volunteering, running workshops, and building with others.',
      ar: 'بدأت التطوع وتنظيم الورش والبناء مع الآخرين.',
      tr: 'Gönüllülüğe, atölye düzenlemeye ve birlikte inşa etmeye başladım.',
    },
  },
  {
    id: 'j-2025',
    period: '2025',
    kind: 'experience',
    title: { en: 'First real projects', ar: 'أول المشاريع الحقيقية', tr: 'İlk gerçek projeler' },
    place: { en: 'Lab & freelance work', ar: 'المختبر والعمل الحر', tr: 'Laboratuvar ve serbest iş' },
    description: {
      en: 'Shipped embedded prototypes and web tools used by real people.',
      ar: 'أطلقت نماذج مدمجة وأدوات ويب يستخدمها أشخاص حقيقيون.',
      tr: 'Gerçek insanların kullandığı gömülü prototipler ve web araçları çıkardım.',
    },
  },
  {
    id: 'j-2026',
    period: '2026',
    kind: 'experience',
    title: { en: 'Into research', ar: 'نحو البحث', tr: 'Araştırmaya doğru' },
    place: { en: 'Independent study', ar: 'دراسة مستقلة', tr: 'Bağımsız çalışma' },
    description: {
      en: 'Deepening my interests with a structured literature survey and open questions ahead.',
      ar: 'أتعمق في اهتماماتي من خلال مسح منظم للأدبيات وأسئلة مفتوحة أمامي.',
      tr: 'Yapılandırılmış bir literatür taramasıyla ilgilerimi derinleştiriyorum.',
    },
  },
];
export const journey = content('journey', localJourney);
