import type { Localized } from './i18n';

export interface Profile {
  name: string;
  shortName: string;
  brand: string;
  portraitUrl: string;
  email: string;
  location: Localized;
  role: Localized;
  tagline: Localized;
  about: Localized;
  aboutExtended: Localized;
  socials: { label: string; url: string; handle: string }[];
}

/**
 * DEMO CONTENT: the portrait is a placeholder stock photo and the social
 * links use placeholder handles. Replace `portraitUrl`, `email`, and the
 * `socials` array with real values when available.
 */
export const profile: Profile = {
  name: 'Bashar Alzuraiqi',
  shortName: 'Bashar',
  brand: 'ENG.',
  portraitUrl:
    'https://images.pexels.com/photos/37218479/pexels-photo-37218479.jpeg?auto=compress&cs=tinysrgb&w=1200',
  email: 'hello@bz-portfolio.dev',
  location: {
    en: 'Available on request',
    ar: 'الموقع متاح عند الطلب',
    tr: 'Konum talep üzerine',
  },
  role: {
    en: 'Computer Engineering Student',
    ar: 'طالب هندسة حاسوب',
    tr: 'Bilgisayar Mühendisliği Öğrencisi',
  },
  tagline: {
    en: 'I build software at the intersection of engineering, research, and curiosity.',
    ar: 'أبني برمجيات عند تقاطع الهندسة والبحث والفضول.',
    tr: 'Mühendislik, araştırma ve merakın kesişiminde yazılım geliştiriyorum.',
  },
  about: {
    en: 'I am a Computer Engineering student focused on software engineering and applied research. I enjoy turning ideas into working systems — from embedded prototypes to web platforms — and I care deeply about clean architecture and thoughtful design.',
    ar: 'أنا طالب هندسة حاسوب أركز على هندسة البرمجيات والبحث التطبيقي. أستمتع بتحويل الأفكار إلى أنظمة عاملة — من النماذج المدمجة إلى منصات الويب — وأهتم كثيراً بالبنية النظيفة والتصميم المدروس.',
    tr: 'Bilgisayar mühendisliği öğrencisiyim; yazılım mühendisliği ve uygulamalı araştırmalara odaklanıyorum. Fikirleri çalışan sistemlere dönüştürmekten keyif alıyorum — gömülü prototiplerden web platformlarına kadar — ve temiz mimariye özen gösteriyorum.',
  },
  aboutExtended: {
    en: 'My path into engineering started with a simple question: how do the systems around us actually work? That question led me to Computer Engineering, where hardware meets software. Since then I have been exploring software development, artificial intelligence, and research methodology — always learning by building. Outside of coursework, I spend my time on personal projects, reading research papers, and volunteering in tech communities.',
    ar: 'بدأت رحلتي في الهندسة بسؤال بسيط: كيف تعمل الأنظمة من حولنا فعلاً؟ هذا السؤال قادني إلى هندسة الحاسوب، حيث يلتقي العتاد بالبرمجيات. ومنذ ذلك الحين وأستكشف تطوير البرمجيات والذكاء الاصطناعي ومنهجية البحث — أتعلم دائماً عبر البناء. خارج الدراسة، أقضي وقتي في مشاريع شخصية وقراءة الأوراق البحثية والتطوع في المجتمعات التقنية.',
    tr: 'Mühendisliğe gidiş yolculuğum basit bir soruyla başladı: etrafımızdaki sistemler gerçekte nasıl çalışıyor? Bu soru beni donanım ile yazılımın buluştuğu Bilgisayar Mühendisliğine yönlendirdi. O günden beri yazılım geliştirme, yapay zeka ve araştırma metodolojisi keşfediyorum — her zaman inşa ederek öğreniyorum.',
  },
  socials: [
    { label: 'GitHub', url: 'https://github.com/', handle: '@basharalzuraiqi' },
    { label: 'LinkedIn', url: 'https://linkedin.com/', handle: 'in/basharalzuraiqi' },
    { label: 'X', url: 'https://x.com/', handle: '@basharalzuraiqi' },
  ],
};
