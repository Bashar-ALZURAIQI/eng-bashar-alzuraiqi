import { content } from '../data/content';
import { publicProjectTitle } from './publicProjectTitle';
import type { Localized } from './i18n';

export type ProjectCategory = string;

export interface ProjectSection {
  en: string;
  ar: string;
  tr: string;
}

export interface Project {
  id: string;
  title: Localized;
  summary: Localized;
  description: Localized;
  category: ProjectCategory;
  technologies: string[];
  image: string;
  /** Optional second image for the detail page. */
  imageAlt?: string;
  year: string;
  outcomes: { en: string; ar: string; tr: string }[];
  repoUrl?: string;
  demoUrl?: string;
  featured?: boolean;
  /** Optional case-study sections rendered only when present. */
  problem?: ProjectSection;
  solution?: ProjectSection;
  contributions?: ProjectSection;
  /** Gallery of real screenshots when provided. */
  screenshots?: string[];
  features?: Localized[];
  /** Only include links approved for public access. */
  publicDocs?: { title: Localized; url: string }[];
  /**
   * DEMO FLAG: when true this entry is temporary demonstration content,
   * not a verified real project. Set to false for real entries.
   */
  isDemo: boolean;
}

const localProjectCategories: { id: ProjectCategory | 'all'; label: Localized }[] = [
  { id: 'all', label: { en: 'All', ar: 'الكل', tr: 'Tümü' } },
  { id: 'engineering', label: { en: 'Engineering', ar: 'هندسة', tr: 'Mühendislik' } },
  { id: 'software', label: { en: 'Software', ar: 'برمجيات', tr: 'Yazılım' } },
  { id: 'ai', label: { en: 'AI', ar: 'ذكاء اصطناعي', tr: 'Yapay Zeka' } },
  { id: 'research', label: { en: 'Research', ar: 'بحث', tr: 'Araştırma' } },
];
// Keep the approved public wording for the original shorthand only.
const legacyAI = localProjectCategories.find(c=>c.id==='ai')!.label;
export const projectCategories = content('projectCategories', localProjectCategories).map(c=>
  c.id==='ai' && c.label.en===legacyAI.en && c.label.ar===legacyAI.ar && c.label.tr===legacyAI.tr
    ? {...c,label:{en:'AI & Data',ar:'الذكاء الاصطناعي والبيانات',tr:'Yapay Zekâ ve Veri'}}
    : c);

/**
 * DEMO CONTENT: these projects are temporary placeholders that illustrate
 * the design and content structure. Each entry is marked with `isDemo: true`
 * and should be replaced with real projects.
 */
const localProjects: Project[] = [
  {
    id: 'smart-embedded-monitor',
    title: {
      en: 'Smart Environment Monitor',
      ar: 'مراقب البيئة الذكي',
      tr: 'Akıllı Çevre İzleyici',
    },
    summary: {
      en: 'An embedded sensor node that streams temperature, humidity, and air-quality data to a live dashboard.',
      ar: 'عقدة حساسات مدمجة تبث بيانات الحرارة والرطوبة وجودة الهواء إلى لوحة تحكم مباشرة.',
      tr: 'Sıcaklık, nem ve hava kalitesi verilerini canlı bir panele aktaran gömülü sensör düğümü.',
    },
    description: {
      en: 'A low-power microcontroller node collects environmental readings every few seconds and publishes them over the network to a lightweight dashboard. The system includes alerting when thresholds are crossed and a data buffer that survives connectivity loss.',
      ar: 'تقوم عقدة microcontroller منخفضة الطاقة بجمع قراءات بيئية كل بضع ثوانٍ ونشرها عبر الشبكة إلى لوحة تحكم خفيفة. يتضمن النظام تنبيهات عند تجاوز الحدود المخزناً بيانات ينجو من انقطاع الاتصال.',
      tr: 'Düşük güçlü bir mikrodenetleyici düğümü birkaç saniyede bir çevresel ölçümler toplar ve ağ üzerinden hafif bir panele yayınlar. Sistem eşik aşımlarında uyarı ve bağlantı kesintilerine dayanıklı veri tamponu içerir.',
    },
    category: 'engineering',
    technologies: ['C/C++', 'ESP32', 'MQTT', 'React', 'Node.js'],
    image:
      'https://images.pexels.com/photos/8108728/pexels-photo-8108728.jpeg?auto=compress&cs=tinysrgb&w=1400',
    imageAlt:
      'https://images.pexels.com/photos/3520697/pexels-photo-3520697.jpeg?auto=compress&cs=tinysrgb&w=1400',
    year: '2025',
    outcomes: [
      { en: 'Prototype running continuously for 3+ weeks', ar: 'نموذج أولي عمل باستمرار لأكثر من 3 أسابيع', tr: '3+ hafta kesintisiz çalışan prototip' },
      { en: 'Sub-second dashboard latency', ar: 'زمن استجابة أقل من ثانية للوحة التحكم', tr: 'Saniyenin altında panel gecikmesi' },
      { en: 'Offline data buffering with automatic recovery', ar: 'تخزين مؤقت للبيانات دون اتصال مع استرداد تلقائي', tr: 'Otomatik kurtarma ile çevrimdışı veri tamponlama' },
    ],
    repoUrl: 'https://github.com/',
    featured: true,
    isDemo: true,
  },
  {
    id: 'campus-nav-assistant',
    title: {
      en: 'Campus Navigation Assistant',
      ar: 'مساعد الملاحة الجامعية',
      tr: 'Kampüs Rehber Asistanı',
    },
    summary: {
      en: 'A web app that maps campus buildings and computes accessible walking routes between lecture halls.',
      ar: 'تطبيق ويب يخطط مباني الجامعة ويحسب مسارات مشي ميسّرة بين القاعات.',
      tr: 'Kampüs binalarını haritalayan ve derslikler arası erişilebilir yürüyüş rotaları hesaplayan web uygulaması.',
    },
    description: {
      en: 'Built as a course project, this application lets students find the fastest — or most accessible — walking route between any two campus locations. It uses a weighted graph of walkways with live indoor positioning stubs and an interactive map view.',
      ar: 'بُني كمشروع دراسي، يتيح هذا التطبيق للطلاب إيجاد أسرع — أو الأسهل وصولاً — مسار مشي بين أي موقعين في الحرم الجامعي. يستخدم رسماً بيانياً موزوناً للممرات مع تحديد موضع داخلي تجريبي وخريطة تفاعلية.',
      tr: 'Ders projesi olarak geliştirilen bu uygulama, öğrencilerin kampüsteki herhangi iki konum arasındaki en hızlı — veya en erişilebilir — yürüyüş rotasını bulmasını sağlar.',
    },
    category: 'software',
    technologies: ['TypeScript', 'React', 'Dijkstra', 'Mapbox GL'],
    image:
      'https://images.pexels.com/photos/256502/pexels-photo-256502.jpeg?auto=compress&cs=tinysrgb&w=1400',
    year: '2025',
    outcomes: [
      { en: 'Used in a pilot by 40 fellow students', ar: 'استُخدم تجريبياً من قبل 40 طالباً', tr: '40 öğrenciyle pilot kullanım' },
      { en: 'Route calculation under 50 ms', ar: 'حساب المسار في أقل من 50 مللي ثانية', tr: '50 ms altında rota hesaplama' },
    ],
    repoUrl: 'https://github.com/',
    featured: true,
    isDemo: true,
  },
  {
    id: 'arabic-text-summarizer',
    title: {
      en: 'Arabic Text Summarizer',
      ar: 'مُلخِّص النصوص العربية',
      tr: 'Arapça Metin Özetleyici',
    },
    summary: {
      en: 'An extractive summarization pipeline for Arabic articles, built to explore NLP for under-served languages.',
      ar: 'خط معالجة للتلخيص الاستخلاصي للنصوص العربية، بُني لاستكشاف معالجة اللغة الطبيعية للغات المهمّشة.',
      tr: 'Arapça makaleler için çıkarımsı özetleme hattı; az hizmet verilen diller için NLP keşfi.',
    },
    description: {
      en: 'This project explores how classical NLP techniques behave with Arabic morphology. The pipeline tokenizes, normalizes, and ranks sentences using a hybrid of TF-IDF and positional scoring, producing concise extractive summaries through a simple web interface.',
      ar: 'يستكشف هذا المشروع كيف تتصرف تقنيات معالجة اللغة الكلاسيكية مع الصرف العربي. يقوم الخط المعالج بتقسيم النص وتطبيعها وترتيب الجمل باستخدام مزيج من TF-IDF والتقييم الموضعي، مما ينتج ملخصات استخلاصية مختصرة عبر واجهة ويب بسيطة.',
      tr: 'Bu proje, klasik NLP tekniklerinin Arapça morfolojisinde nasıl davrandığını inceler. Hat, TF-IDF ve konumsal puanlamanın birleşimiyle cümleleri sıralar ve kısa çıkarımsı özetler üretir.',
    },
    category: 'ai',
    technologies: ['Python', 'scikit-learn', 'NLTK', 'Flask'],
    image:
      'https://images.pexels.com/photos/6424583/pexels-photo-6424583.jpeg?auto=compress&cs=tinysrgb&w=1400',
    imageAlt:
      'https://images.pexels.com/photos/8386356/pexels-photo-8386356.jpeg?auto=compress&cs=tinysrgb&w=1400',
    year: '2026',
    outcomes: [
      { en: 'ROUGE-scored against 100 hand-summarized articles', ar: 'قيّم بمعيار ROUGE مقابل 100 مقالة ملخّصة يدوياً', tr: '100 elle özetlenmiş makaleye karşı ROUGE skorlaması' },
      { en: 'Open-sourced for further research', ar: 'مفتوح المصدر لمزيد من البحث', tr: 'Daha fazla araştırma için açık kaynak' },
    ],
    repoUrl: 'https://github.com/',
    featured: true,
    isDemo: true,
  },
  {
    id: 'lab-inventory-iot',
    title: {
      en: 'IoT Lab Inventory Tracker',
      ar: 'متتبع مخزون المختبرات IoT',
      tr: 'IoT Laboratuvar Envanter Takipçisi',
    },
    summary: {
      en: 'An RFID-based system that keeps a live inventory of shared lab equipment and flags missing items.',
      ar: 'نظام قائم على RFID يحافظ على مخزون مباشر لمعدات المختبر المشتركة ويحدد العناصر المفقودة.',
      tr: 'Paylaşılan laboratuvar ekipmanlarının canlı envanterini tutan ve eksikleri işaretleyen RFID tabanlı sistem.',
    },
    description: {
      en: 'A collaborative build for the department workshop: RFID readers at the storage door update a central database as equipment moves in and out. A simple web view shows current availability and usage history per device, reducing lost equipment.',
      ar: 'بناء تعاوني لورشة القسم: قارئات RFID عند باب المخزن تحدّث قاعدة بيانات مركزية عند نقل المعدات. واجهة ويب بسيطة تعرض التوفر الحالي وسجل الاستخدام لكل جهاز، ما يقلل فقدان المعدات.',
      tr: 'Bölüm atölyesi için ortak bir çalışma: depo kapasındaki RFID okuyucular, ekipman hareket ettikçe merkezi veritabanını günceller. Basit bir web görünümü, cihaz başına kullanılabilirlik ve kullanım geçmişini gösterir.',
    },
    category: 'engineering',
    technologies: ['Arduino', 'RFID', 'PostgreSQL', 'Express'],
    image:
      'https://images.pexels.com/photos/34007252/pexels-photo-34007252.jpeg?auto=compress&cs=tinysrgb&w=1400',
    year: '2024',
    outcomes: [
      { en: 'Deployed in one shared lab', ar: 'نُفِّذ في مختبر مشترك واحد', tr: 'Bir ortak laboratuvarda devreye alındı' },
      { en: 'Reduced misplaced equipment incidents', ar: 'قلّل حالات سوء وضع المعدات', tr: 'Kayıp ekipman olaylarını azalttı' },
    ],
    isDemo: true,
  },
  {
    id: 'research-sensor-nets',
    title: {
      en: 'Survey: Energy-Efficient Sensor Networks',
      ar: 'مراجعة: شبكات الحساسات الموفرة للطاقة',
      tr: 'Derleme: Enerji Verimli Sensör Ağları',
    },
    summary: {
      en: 'A structured literature survey of energy-saving routing techniques in wireless sensor networks.',
      ar: 'مسح منظم للأدبيات حول تقنيات التوجيه الموفرة للطاقة في شبكات الحساسات اللاسلكية.',
      tr: 'Kablosuz sensör ağlarında enerji tasarruflu yönlendirme tekniklerine dair yapılandırılmış literatür taraması.',
    },
    description: {
      en: 'An ongoing self-directed survey paper comparing clustering-based and topology-control routing strategies for wireless sensor networks. The work consolidates findings from 30+ papers into a structured taxonomy with open research questions.',
      ar: 'ورقة مسح ذاتية مستمرة تقارن استراتيجيات التوجيه المعتمدة على التجميع والتحكم في الطوبولوجيا لشبكات الحساسات اللاسلكية. يوحد العمل نتائج أكثر من 30 ورقة في تصنيف منظم مع أسئلة بحثية مفتوحة.',
      tr: 'Kablosuz sensör ağları için kümeleme tabanlı ve topoloji kontrolü yönlendirme stratejilerini karşılaştıran, süren bir derleme çalışması. 30+ makaleyi yapılandırılmış bir taksonomiye kavuşturur.',
    },
    category: 'research',
    technologies: ['LaTeX', 'Literature Review', 'IEEE Format'],
    image:
      'https://images.pexels.com/photos/37371667/pexels-photo-37371667.jpeg?auto=compress&cs=tinysrgb&w=1400',
    year: '2026',
    outcomes: [
      { en: '30+ papers analyzed and categorized', ar: 'تحليل وتصنيف أكثر من 30 ورقة', tr: '30+ makale analiz edildi ve kategorize edildi' },
      { en: 'Draft submitted for internal review', ar: 'أُرسلت المسودة لمراجعة داخلية', tr: 'Taslak iç incelemeye sunuldu' },
    ],
    isDemo: true,
  },
  {
    id: 'dev-community-site',
    title: {
      en: 'Student Dev Community Portal',
      ar: 'بوابة مجتمع الطلاب المطورين',
      tr: 'Öğrenci Geliştirici Topluluk Portalı',
    },
    summary: {
      en: 'A community hub where students share projects, find teammates, and announce campus tech events.',
      ar: 'مركز مجتمعي يشارك فيه الطلاب مشاريعهم ويجدون زملاء الفريق ويعلنون عن فعاليات تقنية جامعية.',
      tr: 'Öğrencilerin projeler paylaştığı, takım arkadaşı bulduğu ve kampüs etkinliklerini duyurduğu bir topluluk merkezi.',
    },
    description: {
      en: 'A volunteer-built platform for the student developer community. It aggregates event announcements, hosts a project showcase with team-matching, and profiles student clubs. Built with a modern web stack and a focus on fast, accessible UX.',
      ar: 'منصة طوعية لمجتمع المطورين الطلاب. تجمع إعلانات الفعاليات، وتستضيف معرضاً للمشاريع مع مطابقة الفرق، وتعرّف بالأندية الطلابية. بُنيت ببنية ويب حديثة وتركيز على تجربة استخدام سريعة ومتاحة.',
      tr: 'Öğrenci geliştirici topluluğu için gönüllülük esasında geliştirilen bir platform. Etkinlik duyurularını toplar, takım eşleştirmeli proje vitrini sunar ve öğrenci kulüplerini tanıtır.',
    },
    category: 'software',
    technologies: ['React', 'Supabase', 'Tailwind CSS'],
    image:
      'https://images.pexels.com/photos/9242826/pexels-photo-9242826.jpeg?auto=compress&cs=tinysrgb&w=1400',
    year: '2026',
    outcomes: [
      { en: '300+ students onboarded in first term', ar: 'أكثر من 300 طالب انضموا في الفصل الأول', tr: 'İlk dönemde 300+ öğrenci kaydoldu' },
      { en: 'Used to organize 5 campus events', ar: 'استُخدم لتنظيم 5 فعاليات جامعية', tr: '5 kampüs etkinliği düzenlemek için kullanıldı' },
    ],
    repoUrl: 'https://github.com/',
    isDemo: true,
  },
];
export const projects = content('projects', localProjects).map(project => ({
  ...project, title: publicProjectTitle(project),
}));

export const getProject = (id: string) => projects.find((p) => p.id === id);
