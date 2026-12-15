import { content } from '../data/content';
import portraitUrl from '@/assets/portrait.png';
import type { Localized } from './i18n';

type SocialName = 'GitHub' | 'LinkedIn' | 'X';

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
  socials: { label: SocialName; url: string | null }[];
}

const localProfile: Profile = {
  name: 'Bashar Alzuraiqi',
  shortName: 'Bashar',
  brand: 'ENG.',
  portraitUrl,
  email: 'eng.bashar.alzuraiqi@gmail.com',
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
    { label: 'GitHub', url: 'https://github.com/Bashar-ALZURAIQI' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/bashar-alzuraiqi/' },
    { label: 'X', url: null },
  ],
};
export const brandName = localProfile.name;
export const profile = content('profile', localProfile);

export const emailUrl = `mailto:${profile.email}`;

export function contactUrl(channel: SocialName | 'Email') {
  if (channel === 'Email') return emailUrl;
  return profile.socials.find(({ label }) => label === channel)?.url ?? null;
}
