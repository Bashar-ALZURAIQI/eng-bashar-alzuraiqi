import { content } from '../data/content';
import type { Localized } from './i18n';

export const localAchievementCopy = {
  heading: { en: 'My Achievements', ar: 'إنجازاتي', tr: 'Başarılarım' },
  intro: {
    en: 'Certificates, awards, research, and memorable moments from my academic and professional journey.',
    ar: 'شهادات وجوائز وأبحاث ولحظات مميزة من مسيرتي الأكاديمية والمهنية.',
    tr: 'Akademik ve mesleki yolculuğumdan sertifikalar, ödüller, araştırmalar ve unutulmaz anlar.',
  },
  photos: { en: 'Photo Gallery', ar: 'معرض الصور', tr: 'Fotoğraf Galerisi' },
  photoIntro: {
    en: 'Meetings, conferences and team activities.',
    ar: 'لقاءات ومؤتمرات وأنشطة جماعية.',
    tr: 'Toplantılar, konferanslar ve ekip etkinlikleri.',
  },
} satisfies Record<string, Localized>;
export const achievementCopy = content('achievementCopy', localAchievementCopy);

const localContactCopy = {
  heading: { en: 'Let’s Get in Touch', ar: 'لنتواصل معًا', tr: 'İletişime Geçelim' },
  intro: {
    en: 'I’m always open to discussing projects, research ideas, collaborations, or new opportunities. Feel free to reach out!',
    ar: 'يسعدني مناقشة المشاريع والأفكار البحثية وفرص التعاون والعمل. لا تتردد في التواصل معي!',
    tr: 'Projeler, araştırma fikirleri, iş birlikleri veya yeni fırsatlar hakkında konuşmaya her zaman açığım. Bana ulaşabilirsiniz!',
  },
  send: { en: 'Send a Message', ar: 'اكتب رسالة', tr: 'Mesaj Yaz' },
  draftNote: {
    en: 'Open a draft in your email app. Review it there before sending.',
    ar: 'ستُفتح مسودة في تطبيق البريد لديك لتراجعها وترسلها بنفسك.',
    tr: 'E-posta uygulamanızda bir taslak açılır. Göndermeden önce orada inceleyebilirsiniz.',
  },
  info: { en: 'Contact Information', ar: 'معلومات التواصل', tr: 'İletişim Bilgileri' },
  infoIntro: { en: 'Contact me directly by email.', ar: 'راسلني مباشرة عبر البريد الإلكتروني.', tr: 'Bana doğrudan e-posta ile ulaşın.' },
  availability: { en: 'Availability', ar: 'التفرّغ', tr: 'Uygunluk' },
  status: { en: 'Open to Opportunities', ar: 'منفتح على الفرص', tr: 'Fırsatlara Açık' },
  collaboration: {
    en: 'Open to discussing projects, research collaborations, and academic or professional opportunities.',
    ar: 'أرحب بمناقشة المشاريع والتعاون البحثي والفرص الأكاديمية والمهنية.',
    tr: 'Proje, araştırma iş birliği, akademik ve mesleki fırsatları görüşmeye açığım.',
  },
  quick: { en: 'Quick Actions', ar: 'اختصارات التواصل', tr: 'Hızlı İşlemler' },
  choose: { en: 'Choose the type of collaboration or request.', ar: 'اختر نوع التعاون أو الطلب.', tr: 'İş birliği veya talep türünü seçin.' },
  online: { en: 'Find Me Online', ar: 'حساباتي على الإنترنت', tr: 'Çevrimiçi Hesaplarım' },
  connect: { en: 'Connect and follow my work.', ar: 'تواصل معي وتابع أعمالي.', tr: 'Bağlantı kurun ve çalışmalarımı takip edin.' },
} satisfies Record<string, Localized>;
export const contactCopy = content<Record<string,Localized>>('contactCopy', localContactCopy);

const localSubjects = [
  { id: 'project', label: { en: 'Project Collaboration', ar: 'تعاون في مشروع', tr: 'Proje İş Birliği' } },
  { id: 'research', label: { en: 'Research Collaboration', ar: 'تعاون بحثي', tr: 'Araştırma İş Birliği' } },
  { id: 'academic', label: { en: 'Academic Inquiry', ar: 'استفسار أكاديمي', tr: 'Akademik Soru' } },
  { id: 'job', label: { en: 'Job Opportunity', ar: 'فرصة عمل', tr: 'İş Fırsatı' } },
  { id: 'other', label: { en: 'Other Request', ar: 'طلب آخر', tr: 'Diğer Talepler' } },
] as const;
export const subjects = content('subjects', localSubjects);
