-- Approved baseline. Preserve existing rows and owner edits on repeat runs.

with seeded_profile as (
  insert into public.profile select * from jsonb_populate_recordset(null::public.profile,$rows$
[
  {
    "position": 0,
    "visible": true,
    "id": "owner",
    "name": "Bashar Alzuraiqi",
    "shortName": "Bashar",
    "brand": "ENG.",
    "portraitUrl": "bundled:portrait",
    "email": "eng.bashar.alzuraiqi@gmail.com",
    "location": {
      "en": "Available on request",
      "ar": "الموقع متاح عند الطلب",
      "tr": "Konum talep üzerine"
    },
    "role": {
      "en": "Computer Engineering Student",
      "ar": "طالب هندسة حاسوب",
      "tr": "Bilgisayar Mühendisliği Öğrencisi"
    },
    "tagline": {
      "en": "I build software at the intersection of engineering, research, and curiosity.",
      "ar": "أبني برمجيات عند تقاطع الهندسة والبحث والفضول.",
      "tr": "Mühendislik, araştırma ve merakın kesişiminde yazılım geliştiriyorum."
    },
    "about": {
      "en": "I am a Computer Engineering student focused on software engineering and applied research. I enjoy turning ideas into working systems — from embedded prototypes to web platforms — and I care deeply about clean architecture and thoughtful design.",
      "ar": "أنا طالب هندسة حاسوب أركز على هندسة البرمجيات والبحث التطبيقي. أستمتع بتحويل الأفكار إلى أنظمة عاملة — من النماذج المدمجة إلى منصات الويب — وأهتم كثيراً بالبنية النظيفة والتصميم المدروس.",
      "tr": "Bilgisayar mühendisliği öğrencisiyim; yazılım mühendisliği ve uygulamalı araştırmalara odaklanıyorum. Fikirleri çalışan sistemlere dönüştürmekten keyif alıyorum — gömülü prototiplerden web platformlarına kadar — ve temiz mimariye özen gösteriyorum."
    },
    "aboutExtended": {
      "en": "My path into engineering started with a simple question: how do the systems around us actually work? That question led me to Computer Engineering, where hardware meets software. Since then I have been exploring software development, artificial intelligence, and research methodology — always learning by building. Outside of coursework, I spend my time on personal projects, reading research papers, and volunteering in tech communities.",
      "ar": "بدأت رحلتي في الهندسة بسؤال بسيط: كيف تعمل الأنظمة من حولنا فعلاً؟ هذا السؤال قادني إلى هندسة الحاسوب، حيث يلتقي العتاد بالبرمجيات. ومنذ ذلك الحين وأستكشف تطوير البرمجيات والذكاء الاصطناعي ومنهجية البحث — أتعلم دائماً عبر البناء. خارج الدراسة، أقضي وقتي في مشاريع شخصية وقراءة الأوراق البحثية والتطوع في المجتمعات التقنية.",
      "tr": "Mühendisliğe gidiş yolculuğum basit bir soruyla başladı: etrafımızdaki sistemler gerçekte nasıl çalışıyor? Bu soru beni donanım ile yazılımın buluştuğu Bilgisayar Mühendisliğine yönlendirdi. O günden beri yazılım geliştirme, yapay zeka ve araştırma metodolojisi keşfediyorum — her zaman inşa ederek öğreniyorum."
    }
  }
]
$rows$) on conflict do nothing
  returning id,email,position,visible
)
insert into public.contact_channels(id,kind,label,value,position,visible,draft,preferred,placements)
select 'professional-email','email','{"en":"Professional email","ar":"البريد المهني","tr":"Profesyonel e-posta"}',
  email,position,visible,false,true,array['home','contact','footer']
from seeded_profile where id='owner'
on conflict do nothing;

insert into public.social_links(position,visible,label,url)
select position,visible,label,url from jsonb_populate_recordset(null::public.social_links,$rows$
[
  {
    "position": 0,
    "visible": true,
    "label": "GitHub",
    "url": "https://github.com/Bashar-ALZURAIQI"
  },
  {
    "position": 1,
    "visible": true,
    "label": "LinkedIn",
    "url": "https://www.linkedin.com/in/bashar-alzuraiqi/"
  },
  {
    "position": 2,
    "visible": true,
    "label": "X",
    "url": null
  }
]
$rows$) on conflict do nothing;

insert into public.page_content select * from jsonb_populate_recordset(null::public.page_content,$rows$
[
  {
    "position": 0,
    "visible": true,
    "page": "nav",
    "key": "nav.home",
    "value": {
      "en": "Home",
      "ar": "الرئيسية",
      "tr": "Ana Sayfa"
    }
  },
  {
    "position": 1,
    "visible": true,
    "page": "nav",
    "key": "nav.about",
    "value": {
      "en": "About",
      "ar": "نبذة عني",
      "tr": "Hakkımda"
    }
  },
  {
    "position": 2,
    "visible": true,
    "page": "nav",
    "key": "nav.projects",
    "value": {
      "en": "Projects",
      "ar": "المشاريع",
      "tr": "Projeler"
    }
  },
  {
    "position": 3,
    "visible": true,
    "page": "nav",
    "key": "nav.achievements",
    "value": {
      "en": "Achievements",
      "ar": "الإنجازات",
      "tr": "Başarılar"
    }
  },
  {
    "position": 4,
    "visible": true,
    "page": "nav",
    "key": "nav.contact",
    "value": {
      "en": "Contact",
      "ar": "تواصل",
      "tr": "İletişim"
    }
  },
  {
    "position": 5,
    "visible": true,
    "page": "hero",
    "key": "hero.greeting",
    "value": {
      "en": "Hello, I'm",
      "ar": "مرحباً، أنا",
      "tr": "Merhaba, ben"
    }
  },
  {
    "position": 6,
    "visible": true,
    "page": "hero",
    "key": "hero.areas",
    "value": {
      "en": "Engineering|Software|Research|Innovation",
      "ar": "الهندسة|البرمجيات|البحث|الابتكار",
      "tr": "Mühendislik|Yazılım|Araştırma|İnovasyon"
    }
  },
  {
    "position": 7,
    "visible": true,
    "page": "hero",
    "key": "hero.cta.projects",
    "value": {
      "en": "View Projects",
      "ar": "استعرض المشاريع",
      "tr": "Projeleri Gör"
    }
  },
  {
    "position": 8,
    "visible": true,
    "page": "hero",
    "key": "hero.social",
    "value": {
      "en": "Social links",
      "ar": "روابط التواصل",
      "tr": "Sosyal bağlantılar"
    }
  },
  {
    "position": 9,
    "visible": true,
    "page": "hero",
    "key": "hero.open",
    "value": {
      "en": "Open {name}",
      "ar": "فتح {name}",
      "tr": "{name} bağlantısını aç"
    }
  },
  {
    "position": 10,
    "visible": true,
    "page": "hero",
    "key": "hero.unavailable",
    "value": {
      "en": "{name} unavailable",
      "ar": "{name} غير متاح",
      "tr": "{name} kullanılamıyor"
    }
  },
  {
    "position": 11,
    "visible": true,
    "page": "hero",
    "key": "hero.cta.contact",
    "value": {
      "en": "Get in touch",
      "ar": "تواصل معي",
      "tr": "İletişime geç"
    }
  },
  {
    "position": 12,
    "visible": true,
    "page": "about",
    "key": "about.preview.badge",
    "value": {
      "en": "About me",
      "ar": "نبذة عني",
      "tr": "Hakkımda"
    }
  },
  {
    "position": 13,
    "visible": true,
    "page": "about",
    "key": "about.preview.more",
    "value": {
      "en": "More about me",
      "ar": "المزيد عني",
      "tr": "Daha fazlası"
    }
  },
  {
    "position": 14,
    "visible": true,
    "page": "home",
    "key": "home.featured.badge",
    "value": {
      "en": "Featured work",
      "ar": "أعمال مختارة",
      "tr": "Öne çıkanlar"
    }
  },
  {
    "position": 15,
    "visible": true,
    "page": "home",
    "key": "home.featured.title",
    "value": {
      "en": "Selected projects",
      "ar": "مشاريع مختارة",
      "tr": "Seçili projeler"
    }
  },
  {
    "position": 16,
    "visible": true,
    "page": "home",
    "key": "home.featured.cta",
    "value": {
      "en": "All projects",
      "ar": "كل المشاريع",
      "tr": "Tüm projeler"
    }
  },
  {
    "position": 17,
    "visible": true,
    "page": "home",
    "key": "home.skills.badge",
    "value": {
      "en": "Technical skills",
      "ar": "المهارات التقنية",
      "tr": "Teknik beceriler"
    }
  },
  {
    "position": 18,
    "visible": true,
    "page": "home",
    "key": "home.skills.title",
    "value": {
      "en": "What I work with",
      "ar": "ما أعمل به",
      "tr": "Nelerle çalışıyorum"
    }
  },
  {
    "position": 19,
    "visible": true,
    "page": "home",
    "key": "home.skills.cta",
    "value": {
      "en": "Full skill set",
      "ar": "كافة المهارات",
      "tr": "Tüm beceriler"
    }
  },
  {
    "position": 20,
    "visible": true,
    "page": "home",
    "key": "home.journey.badge",
    "value": {
      "en": "Background",
      "ar": "الخلفية",
      "tr": "Geçmiş"
    }
  },
  {
    "position": 21,
    "visible": true,
    "page": "home",
    "key": "home.journey.title",
    "value": {
      "en": "Education, experience & leadership",
      "ar": "التعليم والخبرة والقيادة",
      "tr": "Eğitim, deneyim ve liderlik"
    }
  },
  {
    "position": 22,
    "visible": true,
    "page": "home",
    "key": "home.samples",
    "value": {
      "en": "Sample entries",
      "ar": "بيانات تجريبية",
      "tr": "Örnek kayıtlar"
    }
  },
  {
    "position": 23,
    "visible": true,
    "page": "home",
    "key": "home.contactNote",
    "value": {
      "en": "Reach me by email, on GitHub or on LinkedIn.",
      "ar": "تواصل معي عبر البريد الإلكتروني أو GitHub أو LinkedIn.",
      "tr": "Bana e-posta, GitHub veya LinkedIn üzerinden ulaşabilirsin."
    }
  },
  {
    "position": 24,
    "visible": true,
    "page": "home",
    "key": "home.present",
    "value": {
      "en": "Present",
      "ar": "الآن",
      "tr": "Günümüz"
    }
  },
  {
    "position": 25,
    "visible": true,
    "page": "home",
    "key": "home.nlp",
    "value": {
      "en": "NLP fundamentals",
      "ar": "أساسيات معالجة اللغة الطبيعية",
      "tr": "Doğal dil işleme temelleri"
    }
  },
  {
    "position": 26,
    "visible": true,
    "page": "home",
    "key": "home.model",
    "value": {
      "en": "Model evaluation",
      "ar": "تقييم النماذج",
      "tr": "Model değerlendirme"
    }
  },
  {
    "position": 27,
    "visible": true,
    "page": "home",
    "key": "home.docker",
    "value": {
      "en": "Docker basics",
      "ar": "أساسيات Docker",
      "tr": "Docker temelleri"
    }
  },
  {
    "position": 28,
    "visible": true,
    "page": "home",
    "key": "home.navigation",
    "value": {
      "en": "Main navigation",
      "ar": "التنقل الرئيسي",
      "tr": "Ana menü"
    }
  },
  {
    "position": 29,
    "visible": true,
    "page": "home",
    "key": "home.journey.cta",
    "value": {
      "en": "Full journey",
      "ar": "الرحلة كاملة",
      "tr": "Tüm yolculuk"
    }
  },
  {
    "position": 30,
    "visible": true,
    "page": "home",
    "key": "home.achievements.badge",
    "value": {
      "en": "Recognition",
      "ar": "التقدير",
      "tr": "Takdir"
    }
  },
  {
    "position": 31,
    "visible": true,
    "page": "home",
    "key": "home.achievements.title",
    "value": {
      "en": "Achievements & research",
      "ar": "الإنجازات والبحث",
      "tr": "Başarılar ve araştırma"
    }
  },
  {
    "position": 32,
    "visible": true,
    "page": "home",
    "key": "home.achievements.cta",
    "value": {
      "en": "All achievements",
      "ar": "كل الإنجازات",
      "tr": "Tüm başarılar"
    }
  },
  {
    "position": 33,
    "visible": true,
    "page": "home",
    "key": "home.demoNote",
    "value": {
      "en": "Demo notice: some content on this site is placeholder material for demonstration and will be replaced with verified information.",
      "ar": "تنبيه تجريبي: بعض المحتوى في هذا الموقع هو مواد مؤقتة للعرض التوضيحي وسيُستبدل بمعلومات موثقة.",
      "tr": "Demo notu: Bu sitedeki bazı içerikler gösterim amaçlı yer tutucudur ve doğrulanmış bilgilerle değiştirilecektir."
    }
  },
  {
    "position": 34,
    "visible": true,
    "page": "about",
    "key": "about.title",
    "value": {
      "en": "About Me",
      "ar": "نبذة عني",
      "tr": "Hakkımda"
    }
  },
  {
    "position": 35,
    "visible": true,
    "page": "about",
    "key": "about.kicker",
    "value": {
      "en": "BEHIND THE ENGINEERING",
      "ar": "خلف الكواليس الهندسية",
      "tr": "MÜHENDİSLİĞİN PERDE ARKASI"
    }
  },
  {
    "position": 36,
    "visible": true,
    "page": "about",
    "key": "about.focus",
    "value": {
      "en": "Engineering · Software · Research · Innovation",
      "ar": "الهندسة · البرمجيات · البحث · الابتكار",
      "tr": "Mühendislik · Yazılım · Araştırma · İnovasyon"
    }
  },
  {
    "position": 37,
    "visible": true,
    "page": "about",
    "key": "about.who",
    "value": {
      "en": "Who I Am",
      "ar": "من أنا",
      "tr": "Ben Kimim"
    }
  },
  {
    "position": 38,
    "visible": true,
    "page": "about",
    "key": "about.languages",
    "value": {
      "en": "Languages",
      "ar": "اللغات",
      "tr": "Diller"
    }
  },
  {
    "position": 39,
    "visible": true,
    "page": "about",
    "key": "about.demo",
    "value": {
      "en": "Sample content",
      "ar": "محتوى تجريبي",
      "tr": "Örnek içerik"
    }
  },
  {
    "position": 40,
    "visible": true,
    "page": "about",
    "key": "about.pcb",
    "value": {
      "en": "PCB basics",
      "ar": "أساسيات اللوحات المطبوعة",
      "tr": "PCB temelleri"
    }
  },
  {
    "position": 41,
    "visible": true,
    "page": "about",
    "key": "about.education",
    "value": {
      "en": "Education",
      "ar": "التعليم",
      "tr": "Eğitim"
    }
  },
  {
    "position": 42,
    "visible": true,
    "page": "about",
    "key": "about.experience",
    "value": {
      "en": "Experience",
      "ar": "الخبرة",
      "tr": "Deneyim"
    }
  },
  {
    "position": 43,
    "visible": true,
    "page": "about",
    "key": "about.leadership",
    "value": {
      "en": "Leadership & volunteering",
      "ar": "القيادة والتطوع",
      "tr": "Liderlik ve gönüllülük"
    }
  },
  {
    "position": 44,
    "visible": true,
    "page": "about",
    "key": "about.skills",
    "value": {
      "en": "Technical skills",
      "ar": "المهارات التقنية",
      "tr": "Teknik beceriler"
    }
  },
  {
    "position": 45,
    "visible": true,
    "page": "about",
    "key": "about.timeline",
    "value": {
      "en": "My Journey",
      "ar": "رحلتي",
      "tr": "Yolculuğum"
    }
  },
  {
    "position": 46,
    "visible": true,
    "page": "about",
    "key": "about.story",
    "value": {
      "en": "Every milestone is part of the story.",
      "ar": "كل محطة جزء من الحكاية.",
      "tr": "Her dönüm noktası hikâyenin bir parçası."
    }
  },
  {
    "position": 47,
    "visible": true,
    "page": "projects",
    "key": "projects.title",
    "value": {
      "en": "Projects",
      "ar": "المشاريع",
      "tr": "Projeler"
    }
  },
  {
    "position": 48,
    "visible": true,
    "page": "projects",
    "key": "projects.overview",
    "value": {
      "en": "Overview",
      "ar": "نظرة عامة",
      "tr": "Genel Bakış"
    }
  },
  {
    "position": 49,
    "visible": true,
    "page": "projects",
    "key": "projects.results",
    "value": {
      "en": "Key Results",
      "ar": "النتائج الرئيسية",
      "tr": "Temel Sonuçlar"
    }
  },
  {
    "position": 50,
    "visible": true,
    "page": "projects",
    "key": "projects.features",
    "value": {
      "en": "Features",
      "ar": "الميزات",
      "tr": "Özellikler"
    }
  },
  {
    "position": 51,
    "visible": true,
    "page": "projects",
    "key": "projects.docs",
    "value": {
      "en": "Docs",
      "ar": "الوثائق",
      "tr": "Belgeler"
    }
  },
  {
    "position": 52,
    "visible": true,
    "page": "projects",
    "key": "projects.images",
    "value": {
      "en": "Gallery",
      "ar": "المعرض",
      "tr": "Galeri"
    }
  },
  {
    "position": 53,
    "visible": true,
    "page": "projects",
    "key": "projects.live",
    "value": {
      "en": "Live Demo",
      "ar": "عرض مباشر",
      "tr": "Canlı Demo"
    }
  },
  {
    "position": 54,
    "visible": true,
    "page": "projects",
    "key": "projects.zoom",
    "value": {
      "en": "Enlarge image",
      "ar": "تكبير الصورة",
      "tr": "Görseli büyüt"
    }
  },
  {
    "position": 55,
    "visible": true,
    "page": "projects",
    "key": "projects.close",
    "value": {
      "en": "Close",
      "ar": "إغلاق",
      "tr": "Kapat"
    }
  },
  {
    "position": 56,
    "visible": true,
    "page": "projects",
    "key": "projects.featured",
    "value": {
      "en": "Featured Project",
      "ar": "مشروع مميز",
      "tr": "Öne çıkan proje"
    }
  },
  {
    "position": 57,
    "visible": true,
    "page": "projects",
    "key": "projects.view",
    "value": {
      "en": "View Project",
      "ar": "عرض المشروع",
      "tr": "Projeyi Gör"
    }
  },
  {
    "position": 58,
    "visible": true,
    "page": "projects",
    "key": "projects.source",
    "value": {
      "en": "Source Code",
      "ar": "الكود المصدري",
      "tr": "Kaynak Kodu"
    }
  },
  {
    "position": 59,
    "visible": true,
    "page": "projects",
    "key": "projects.ai",
    "value": {
      "en": "AI & Data",
      "ar": "الذكاء الاصطناعي والبيانات",
      "tr": "Yapay Zekâ ve Veri"
    }
  },
  {
    "position": 60,
    "visible": true,
    "page": "projects",
    "key": "projects.heading",
    "value": {
      "en": "My Projects",
      "ar": "مشاريعي",
      "tr": "Projelerim"
    }
  },
  {
    "position": 61,
    "visible": true,
    "page": "projects",
    "key": "projects.subtitle",
    "value": {
      "en": "A selection of builds, prototypes, and studies.",
      "ar": "مختارات من البناء والنماذج والدراسات.",
      "tr": "Yapımlardan, prototiplerden ve çalışmalardan bir seçki."
    }
  },
  {
    "position": 62,
    "visible": true,
    "page": "projects",
    "key": "projects.search",
    "value": {
      "en": "Search projects…",
      "ar": "ابحث في المشاريع…",
      "tr": "Projelerde ara…"
    }
  },
  {
    "position": 63,
    "visible": true,
    "page": "projects",
    "key": "projects.empty",
    "value": {
      "en": "No projects match your search.",
      "ar": "لا توجد مشاريع تطابق بحثك.",
      "tr": "Aramanızla eşleşen proje yok."
    }
  },
  {
    "position": 64,
    "visible": true,
    "page": "projects",
    "key": "projects.tech",
    "value": {
      "en": "Technologies",
      "ar": "التقنيات",
      "tr": "Teknolojiler"
    }
  },
  {
    "position": 65,
    "visible": true,
    "page": "projects",
    "key": "projects.outcomes",
    "value": {
      "en": "Outcomes",
      "ar": "النتائج",
      "tr": "Sonuçlar"
    }
  },
  {
    "position": 66,
    "visible": true,
    "page": "projects",
    "key": "projects.repo",
    "value": {
      "en": "View repository",
      "ar": "زيارة المستودع",
      "tr": "Depoyu görüntüle"
    }
  },
  {
    "position": 67,
    "visible": true,
    "page": "projects",
    "key": "projects.back",
    "value": {
      "en": "All projects",
      "ar": "كل المشاريع",
      "tr": "Tüm projeler"
    }
  },
  {
    "position": 68,
    "visible": true,
    "page": "projects",
    "key": "projects.related",
    "value": {
      "en": "More projects",
      "ar": "مشاريع أخرى",
      "tr": "Diğer projeler"
    }
  },
  {
    "position": 69,
    "visible": true,
    "page": "projects",
    "key": "projects.demo",
    "value": {
      "en": "Demo project — placeholder content",
      "ar": "مشروع تجريبي — محتوى مؤقت",
      "tr": "Demo proje — yer tutucu içerik"
    }
  },
  {
    "position": 70,
    "visible": true,
    "page": "projects",
    "key": "projects.problem",
    "value": {
      "en": "The problem",
      "ar": "المشكلة",
      "tr": "Sorun"
    }
  },
  {
    "position": 71,
    "visible": true,
    "page": "projects",
    "key": "projects.solution",
    "value": {
      "en": "The solution",
      "ar": "الحل",
      "tr": "Çözüm"
    }
  },
  {
    "position": 72,
    "visible": true,
    "page": "projects",
    "key": "projects.contributions",
    "value": {
      "en": "My contributions",
      "ar": "إسهاماتي",
      "tr": "Katkılarım"
    }
  },
  {
    "position": 73,
    "visible": true,
    "page": "projects",
    "key": "projects.gallery",
    "value": {
      "en": "Screenshots",
      "ar": "لقطات الشاشة",
      "tr": "Ekran görüntüleri"
    }
  },
  {
    "position": 74,
    "visible": true,
    "page": "projects",
    "key": "projects.links",
    "value": {
      "en": "Links",
      "ar": "روابط",
      "tr": "Bağlantılar"
    }
  },
  {
    "position": 75,
    "visible": true,
    "page": "achievements",
    "key": "achievements.all",
    "value": {
      "en": "All",
      "ar": "الكل",
      "tr": "Tümü"
    }
  },
  {
    "position": 76,
    "visible": true,
    "page": "achievements",
    "key": "achievements.view",
    "value": {
      "en": "View credential",
      "ar": "عرض الإنجاز",
      "tr": "Belgeyi görüntüle"
    }
  },
  {
    "position": 77,
    "visible": true,
    "page": "achievements",
    "key": "achievements.download",
    "value": {
      "en": "Download",
      "ar": "تنزيل",
      "tr": "İndir"
    }
  },
  {
    "position": 78,
    "visible": true,
    "page": "achievements",
    "key": "achievements.close",
    "value": {
      "en": "Close preview",
      "ar": "إغلاق المعاينة",
      "tr": "Önizlemeyi kapat"
    }
  },
  {
    "position": 79,
    "visible": true,
    "page": "achievements",
    "key": "achievements.noPreview",
    "value": {
      "en": "No document preview available for this entry yet.",
      "ar": "لا توجد معاينة مستند لهذا الإدخال بعد.",
      "tr": "Bu kayıt için henüz belge önizlemesi yok."
    }
  },
  {
    "position": 80,
    "visible": true,
    "page": "achievements",
    "key": "achievements.title",
    "value": {
      "en": "Achievements",
      "ar": "الإنجازات",
      "tr": "Başarılar"
    }
  },
  {
    "position": 81,
    "visible": true,
    "page": "contact",
    "key": "contact.sender",
    "value": {
      "en": "Your Name",
      "ar": "اسمك",
      "tr": "Adınız"
    }
  },
  {
    "position": 82,
    "visible": true,
    "page": "contact",
    "key": "contact.reply",
    "value": {
      "en": "Your Email",
      "ar": "بريدك الإلكتروني",
      "tr": "E-posta adresiniz"
    }
  },
  {
    "position": 83,
    "visible": true,
    "page": "contact",
    "key": "contact.subject",
    "value": {
      "en": "Subject",
      "ar": "الموضوع",
      "tr": "Konu"
    }
  },
  {
    "position": 84,
    "visible": true,
    "page": "contact",
    "key": "contact.message",
    "value": {
      "en": "Your Message",
      "ar": "رسالتك",
      "tr": "Mesajınız"
    }
  },
  {
    "position": 85,
    "visible": true,
    "page": "contact",
    "key": "contact.draft",
    "value": {
      "en": "Open Email Draft",
      "ar": "فتح مسودة بريد",
      "tr": "E-posta Taslağını Aç"
    }
  },
  {
    "position": 86,
    "visible": true,
    "page": "contact",
    "key": "contact.required",
    "value": {
      "en": "Please complete this field.",
      "ar": "يرجى تعبئة هذا الحقل.",
      "tr": "Lütfen bu alanı doldurun."
    }
  },
  {
    "position": 87,
    "visible": true,
    "page": "contact",
    "key": "contact.invalid",
    "value": {
      "en": "Enter a valid email address.",
      "ar": "أدخل عنوان بريد إلكتروني صالحًا.",
      "tr": "Geçerli bir e-posta adresi girin."
    }
  },
  {
    "position": 88,
    "visible": true,
    "page": "contact",
    "key": "contact.copy",
    "value": {
      "en": "Copy Email",
      "ar": "نسخ البريد",
      "tr": "E-postayı Kopyala"
    }
  },
  {
    "position": 89,
    "visible": true,
    "page": "contact",
    "key": "contact.failed",
    "value": {
      "en": "Select and copy the address manually.",
      "ar": "حدّد العنوان وانسخه يدويًا.",
      "tr": "Adresi seçip elle kopyalayın."
    }
  },
  {
    "position": 90,
    "visible": true,
    "page": "achievements",
    "key": "achievements.allPhotos",
    "value": {
      "en": "View All Photos",
      "ar": "عرض كل الصور",
      "tr": "Tüm Fotoğraflar"
    }
  },
  {
    "position": 91,
    "visible": true,
    "page": "achievements",
    "key": "achievements.photoDemo",
    "value": {
      "en": "Demo photo",
      "ar": "صورة تجريبية",
      "tr": "Örnek fotoğraf"
    }
  },
  {
    "position": 92,
    "visible": true,
    "page": "achievements",
    "key": "achievements.verify",
    "value": {
      "en": "Verify Credential",
      "ar": "التحقق من الشهادة",
      "tr": "Belgeyi Doğrula"
    }
  },
  {
    "position": 93,
    "visible": true,
    "page": "achievements",
    "key": "achievements.document",
    "value": {
      "en": "View Document",
      "ar": "عرض المستند",
      "tr": "Dokümanı Görüntüle"
    }
  },
  {
    "position": 94,
    "visible": true,
    "page": "achievements",
    "key": "achievements.pdf",
    "value": {
      "en": "Download PDF",
      "ar": "تنزيل PDF",
      "tr": "PDF İndir"
    }
  },
  {
    "position": 95,
    "visible": true,
    "page": "achievements",
    "key": "achievements.id",
    "value": {
      "en": "Credential ID",
      "ar": "معرّف الشهادة",
      "tr": "Belge Numarası"
    }
  },
  {
    "position": 96,
    "visible": true,
    "page": "achievements",
    "key": "achievements.image",
    "value": {
      "en": "Image",
      "ar": "صورة",
      "tr": "Görsel"
    }
  },
  {
    "position": 97,
    "visible": true,
    "page": "achievements",
    "key": "achievements.zoom",
    "value": {
      "en": "Enlarge image",
      "ar": "تكبير الصورة",
      "tr": "Görseli büyüt"
    }
  },
  {
    "position": 98,
    "visible": true,
    "page": "achievements",
    "key": "achievements.restore",
    "value": {
      "en": "Restore image",
      "ar": "تصغير الصورة",
      "tr": "Görseli küçült"
    }
  },
  {
    "position": 99,
    "visible": true,
    "page": "achievements",
    "key": "achievements.previous",
    "value": {
      "en": "Previous",
      "ar": "السابق",
      "tr": "Önceki"
    }
  },
  {
    "position": 100,
    "visible": true,
    "page": "achievements",
    "key": "achievements.next",
    "value": {
      "en": "Next",
      "ar": "التالي",
      "tr": "Sonraki"
    }
  },
  {
    "position": 101,
    "visible": true,
    "page": "achievements",
    "key": "achievements.pages",
    "value": {
      "en": "Achievement pages",
      "ar": "صفحات الإنجازات",
      "tr": "Başarı sayfaları"
    }
  },
  {
    "position": 102,
    "visible": true,
    "page": "achievements",
    "key": "achievements.sample",
    "value": {
      "en": "Demo",
      "ar": "تجريبي",
      "tr": "Örnek"
    }
  },
  {
    "position": 103,
    "visible": true,
    "page": "achievements",
    "key": "achievements.search",
    "value": {
      "en": "Search achievements…",
      "ar": "ابحث في الإنجازات…",
      "tr": "Başarılarda ara…"
    }
  },
  {
    "position": 104,
    "visible": true,
    "page": "achievements",
    "key": "achievements.empty",
    "value": {
      "en": "No matching achievements.",
      "ar": "لا توجد إنجازات مطابقة.",
      "tr": "Eşleşen başarı bulunamadı."
    }
  },
  {
    "position": 105,
    "visible": true,
    "page": "achievements",
    "key": "achievements.certificates",
    "value": {
      "en": "Certificates & training",
      "ar": "الشهادات والتدريب",
      "tr": "Sertifikalar ve eğitimler"
    }
  },
  {
    "position": 106,
    "visible": true,
    "page": "achievements",
    "key": "achievements.awards",
    "value": {
      "en": "Awards & accomplishments",
      "ar": "الجوائز والإنجازات",
      "tr": "Ödüller ve başarılar"
    }
  },
  {
    "position": 107,
    "visible": true,
    "page": "achievements",
    "key": "achievements.research",
    "value": {
      "en": "Research & publications",
      "ar": "البحث والمنشورات",
      "tr": "Araştırma ve yayınlar"
    }
  },
  {
    "position": 108,
    "visible": true,
    "page": "achievements",
    "key": "achievements.demo",
    "value": {
      "en": "Demo entry — placeholder credential",
      "ar": "إدخال تجريبي — اعتماد مؤقت",
      "tr": "Demo kayıt — yer tutucu belge"
    }
  },
  {
    "position": 109,
    "visible": true,
    "page": "contact",
    "key": "contact.title",
    "value": {
      "en": "Let's build something",
      "ar": "لنبنِ شيئاً معاً",
      "tr": "Bir şeyler inşa edelim"
    }
  },
  {
    "position": 110,
    "visible": true,
    "page": "contact",
    "key": "contact.subtitle",
    "value": {
      "en": "I am always open to discussing projects, research ideas, or collaborations. Reach out through any of the channels below.",
      "ar": "أنا دائماً منفتح لمناقشة المشاريع أو أفكار البحث أو التعاون. تواصل عبر أي من القنوات أدناه.",
      "tr": "Projeler, araştırma fikirleri veya iş birliklerini tartışmaya her zaman açığım. Aşağıdaki kanallardan herhangi biriyle ulaşın."
    }
  },
  {
    "position": 111,
    "visible": true,
    "page": "contact",
    "key": "contact.email",
    "value": {
      "en": "Email",
      "ar": "البريد الإلكتروني",
      "tr": "E-posta"
    }
  },
  {
    "position": 112,
    "visible": true,
    "page": "contact",
    "key": "contact.socials",
    "value": {
      "en": "Elsewhere",
      "ar": "في أماكن أخرى",
      "tr": "Diğer yerler"
    }
  },
  {
    "position": 113,
    "visible": true,
    "page": "contact",
    "key": "contact.copyHint",
    "value": {
      "en": "Click to copy",
      "ar": "اضغط للنسخ",
      "tr": "Kopyalamak için tıkla"
    }
  },
  {
    "position": 114,
    "visible": true,
    "page": "contact",
    "key": "contact.copied",
    "value": {
      "en": "Copied",
      "ar": "تم النسخ",
      "tr": "Kopyalandı"
    }
  },
  {
    "position": 115,
    "visible": true,
    "page": "contact",
    "key": "contact.note",
    "value": {
      "en": "Note: this form-free page connects you directly — no message is stored or simulated.",
      "ar": "ملاحظة: هذه الصفحة تصل بك مباشرة — لا يتم تخزين رسائل أو محاكاتها.",
      "tr": "Not: Bu form içermeyen sayfa sizi doğrudan bağlar — hiçbir mesaj saklanmaz veya simüle edilmez."
    }
  },
  {
    "position": 116,
    "visible": true,
    "page": "footer",
    "key": "footer.rights",
    "value": {
      "en": "All rights reserved.",
      "ar": "جميع الحقوق محفوظة.",
      "tr": "Tüm hakları saklıdır."
    }
  },
  {
    "position": 117,
    "visible": true,
    "page": "footer",
    "key": "footer.built",
    "value": {
      "en": "Designed & built with care.",
      "ar": "صُمم وبني بعناية.",
      "tr": "Özenle tasarlandı ve geliştirildi."
    }
  },
  {
    "position": 118,
    "visible": true,
    "page": "theme",
    "key": "theme.dark",
    "value": {
      "en": "Dark",
      "ar": "داكن",
      "tr": "Koyu"
    }
  },
  {
    "position": 119,
    "visible": true,
    "page": "theme",
    "key": "theme.light",
    "value": {
      "en": "Light",
      "ar": "فاتح",
      "tr": "Açık"
    }
  },
  {
    "position": 120,
    "visible": true,
    "page": "theme",
    "key": "theme.midnight",
    "value": {
      "en": "Midnight",
      "ar": "منتصف الليل",
      "tr": "Gece Yarısı"
    }
  },
  {
    "position": 121,
    "visible": true,
    "page": "theme",
    "key": "theme.label",
    "value": {
      "en": "Theme",
      "ar": "المظهر",
      "tr": "Tema"
    }
  },
  {
    "position": 122,
    "visible": true,
    "page": "lang",
    "key": "lang.label",
    "value": {
      "en": "Language",
      "ar": "اللغة",
      "tr": "Dil"
    }
  },
  {
    "position": 123,
    "visible": true,
    "page": "menu",
    "key": "menu.open",
    "value": {
      "en": "Open menu",
      "ar": "فتح القائمة",
      "tr": "Menüyü aç"
    }
  },
  {
    "position": 124,
    "visible": true,
    "page": "menu",
    "key": "menu.close",
    "value": {
      "en": "Close menu",
      "ar": "إغلاق القائمة",
      "tr": "Menüyü kapat"
    }
  },
  {
    "position": 125,
    "visible": true,
    "page": "notfound",
    "key": "notfound.title",
    "value": {
      "en": "Page not found",
      "ar": "الصفحة غير موجودة",
      "tr": "Sayfa bulunamadı"
    }
  },
  {
    "position": 126,
    "visible": true,
    "page": "notfound",
    "key": "notfound.body",
    "value": {
      "en": "The page you're looking for doesn't exist or has moved.",
      "ar": "الصفحة التي تبحث عنها غير موجودة أو تم نقلها.",
      "tr": "Aradığınız sayfa mevcut değil veya taşınmış."
    }
  },
  {
    "position": 127,
    "visible": true,
    "page": "notfound",
    "key": "notfound.cta",
    "value": {
      "en": "Back home",
      "ar": "العودة للرئيسية",
      "tr": "Ana sayfaya dön"
    }
  },
  {
    "position": 128,
    "visible": true,
    "page": "timeline",
    "key": "timeline.present",
    "value": {
      "en": "present",
      "ar": "الآن",
      "tr": "devam ediyor"
    }
  },
  {
    "position": 129,
    "visible": true,
    "page": "skills",
    "key": "skills.legend",
    "value": {
      "en": "A snapshot of tools and technologies I use regularly.",
      "ar": "لمحة عن الأدوات والتقنيات التي أستخدمها بانتظام.",
      "tr": "Düzenli kullandığım araç ve teknolojilerin bir kesiti."
    }
  },
  {
    "position": 130,
    "visible": true,
    "page": "contactCopy",
    "key": "heading",
    "value": {
      "en": "Let’s Get in Touch",
      "ar": "لنتواصل معًا",
      "tr": "İletişime Geçelim"
    }
  },
  {
    "position": 131,
    "visible": true,
    "page": "contactCopy",
    "key": "intro",
    "value": {
      "en": "I’m always open to discussing projects, research ideas, collaborations, or new opportunities. Feel free to reach out!",
      "ar": "يسعدني مناقشة المشاريع والأفكار البحثية وفرص التعاون والعمل. لا تتردد في التواصل معي!",
      "tr": "Projeler, araştırma fikirleri, iş birlikleri veya yeni fırsatlar hakkında konuşmaya her zaman açığım. Bana ulaşabilirsiniz!"
    }
  },
  {
    "position": 132,
    "visible": true,
    "page": "contactCopy",
    "key": "send",
    "value": {
      "en": "Send a Message",
      "ar": "اكتب رسالة",
      "tr": "Mesaj Yaz"
    }
  },
  {
    "position": 133,
    "visible": true,
    "page": "contactCopy",
    "key": "draftNote",
    "value": {
      "en": "Open a draft in your email app. Review it there before sending.",
      "ar": "ستُفتح مسودة في تطبيق البريد لديك لتراجعها وترسلها بنفسك.",
      "tr": "E-posta uygulamanızda bir taslak açılır. Göndermeden önce orada inceleyebilirsiniz."
    }
  },
  {
    "position": 134,
    "visible": true,
    "page": "contactCopy",
    "key": "info",
    "value": {
      "en": "Contact Information",
      "ar": "معلومات التواصل",
      "tr": "İletişim Bilgileri"
    }
  },
  {
    "position": 135,
    "visible": true,
    "page": "contactCopy",
    "key": "infoIntro",
    "value": {
      "en": "Contact me directly by email.",
      "ar": "راسلني مباشرة عبر البريد الإلكتروني.",
      "tr": "Bana doğrudan e-posta ile ulaşın."
    }
  },
  {
    "position": 136,
    "visible": true,
    "page": "contactCopy",
    "key": "availability",
    "value": {
      "en": "Availability",
      "ar": "التفرّغ",
      "tr": "Uygunluk"
    }
  },
  {
    "position": 137,
    "visible": true,
    "page": "contactCopy",
    "key": "status",
    "value": {
      "en": "Open to Opportunities",
      "ar": "منفتح على الفرص",
      "tr": "Fırsatlara Açık"
    }
  },
  {
    "position": 138,
    "visible": true,
    "page": "contactCopy",
    "key": "collaboration",
    "value": {
      "en": "Open to discussing projects, research collaborations, and academic or professional opportunities.",
      "ar": "أرحب بمناقشة المشاريع والتعاون البحثي والفرص الأكاديمية والمهنية.",
      "tr": "Proje, araştırma iş birliği, akademik ve mesleki fırsatları görüşmeye açığım."
    }
  },
  {
    "position": 139,
    "visible": true,
    "page": "contactCopy",
    "key": "quick",
    "value": {
      "en": "Quick Actions",
      "ar": "اختصارات التواصل",
      "tr": "Hızlı İşlemler"
    }
  },
  {
    "position": 140,
    "visible": true,
    "page": "contactCopy",
    "key": "choose",
    "value": {
      "en": "Choose the type of collaboration or request.",
      "ar": "اختر نوع التعاون أو الطلب.",
      "tr": "İş birliği veya talep türünü seçin."
    }
  },
  {
    "position": 141,
    "visible": true,
    "page": "contactCopy",
    "key": "online",
    "value": {
      "en": "Find Me Online",
      "ar": "حساباتي على الإنترنت",
      "tr": "Çevrimiçi Hesaplarım"
    }
  },
  {
    "position": 142,
    "visible": true,
    "page": "contactCopy",
    "key": "connect",
    "value": {
      "en": "Connect and follow my work.",
      "ar": "تواصل معي وتابع أعمالي.",
      "tr": "Bağlantı kurun ve çalışmalarımı takip edin."
    }
  },
  {
    "position": 143,
    "visible": true,
    "page": "achievementCopy",
    "key": "heading",
    "value": {
      "en": "My Achievements",
      "ar": "إنجازاتي",
      "tr": "Başarılarım"
    }
  },
  {
    "position": 144,
    "visible": true,
    "page": "achievementCopy",
    "key": "intro",
    "value": {
      "en": "Certificates, awards, research, and memorable moments from my academic and professional journey.",
      "ar": "شهادات وجوائز وأبحاث ولحظات مميزة من مسيرتي الأكاديمية والمهنية.",
      "tr": "Akademik ve mesleki yolculuğumdan sertifikalar, ödüller, araştırmalar ve unutulmaz anlar."
    }
  },
  {
    "position": 145,
    "visible": true,
    "page": "achievementCopy",
    "key": "photos",
    "value": {
      "en": "Photo Gallery",
      "ar": "معرض الصور",
      "tr": "Fotoğraf Galerisi"
    }
  },
  {
    "position": 146,
    "visible": true,
    "page": "achievementCopy",
    "key": "photoIntro",
    "value": {
      "en": "Meetings, conferences and team activities.",
      "ar": "لقاءات ومؤتمرات وأنشطة جماعية.",
      "tr": "Toplantılar, konferanslar ve ekip etkinlikleri."
    }
  }
]
$rows$) on conflict do nothing;

insert into public.subjects select * from jsonb_populate_recordset(null::public.subjects,$rows$
[
  {
    "position": 0,
    "visible": true,
    "id": "project",
    "label": {
      "en": "Project Collaboration",
      "ar": "تعاون في مشروع",
      "tr": "Proje İş Birliği"
    }
  },
  {
    "position": 1,
    "visible": true,
    "id": "research",
    "label": {
      "en": "Research Collaboration",
      "ar": "تعاون بحثي",
      "tr": "Araştırma İş Birliği"
    }
  },
  {
    "position": 2,
    "visible": true,
    "id": "academic",
    "label": {
      "en": "Academic Inquiry",
      "ar": "استفسار أكاديمي",
      "tr": "Akademik Soru"
    }
  },
  {
    "position": 3,
    "visible": true,
    "id": "job",
    "label": {
      "en": "Job Opportunity",
      "ar": "فرصة عمل",
      "tr": "İş Fırsatı"
    }
  },
  {
    "position": 4,
    "visible": true,
    "id": "other",
    "label": {
      "en": "Other Request",
      "ar": "طلب آخر",
      "tr": "Diğer Talepler"
    }
  }
]
$rows$) on conflict do nothing;

insert into public.spoken_languages(position,visible,label,level)
select position,visible,label,level from jsonb_populate_recordset(null::public.spoken_languages,$rows$
[
  {
    "position": 0,
    "visible": true,
    "label": "العربية",
    "level": {
      "en": "Native",
      "ar": "اللغة الأم",
      "tr": "Ana dil"
    }
  },
  {
    "position": 1,
    "visible": true,
    "label": "English",
    "level": {
      "en": "Professional",
      "ar": "احترافي",
      "tr": "Profesyonel"
    }
  },
  {
    "position": 2,
    "visible": true,
    "label": "Türkçe",
    "level": {
      "en": "Conversational",
      "ar": "محادثة",
      "tr": "Konuşma"
    }
  }
]
$rows$) on conflict do nothing;

insert into public.background(position,visible,section,id,period,title,place,description,kind,image)
select position,visible,section,id,period,title,place,description,kind,image
from jsonb_populate_recordset(null::public.background,$rows$
[
  {
    "position": 0,
    "visible": true,
    "id": "exp-lab-assistant",
    "section": "experience",
    "period": "2025 — present",
    "kind": "experience",
    "title": {
      "en": "Student Lab Assistant (volunteer)",
      "ar": "مساعد مختبر طلابي (تطوع)",
      "tr": "Öğrenci Laboratuvar Asistanı (gönüllü)"
    },
    "place": {
      "en": "University engineering lab",
      "ar": "مختبر هندسة الجامعة",
      "tr": "Üniversite mühendislik laboratuvarı"
    },
    "description": {
      "en": "Helping maintain lab equipment and supporting first-year students with practical electronics sessions.",
      "ar": "أساعد في صيانة معدات المختبر ودعم طلبة السنة الأولى في جلسات الإلكترونيات العملية.",
      "tr": "Laboratuvar ekipmanlarının bakımına yardım eden ve birinci sınıf öğrencilerine uygulamalı elektronik oturumlarında destek olan."
    }
  },
  {
    "position": 1,
    "visible": true,
    "id": "exp-freelance",
    "section": "experience",
    "period": "2024 — 2025",
    "kind": "experience",
    "title": {
      "en": "Freelance Web Developer",
      "ar": "مطور ويب مستقل",
      "tr": "Serbest Web Geliştirici"
    },
    "place": {
      "en": "Self-employed",
      "ar": "عمل حر",
      "tr": "Serbest çalışma"
    },
    "description": {
      "en": "Built small websites and internal tools for local clients. Placeholder entry — replace with real engagements.",
      "ar": "بنيت مواقع ويب صغيرة وأدوات داخلية لعملاء محليين. إدخال مؤقت — استبدله بتجارب حقيقية.",
      "tr": "Yerel müşteriler için küçük web siteleri ve dahili araçlar geliştirdim. Yer tutucu giriş."
    }
  },
  {
    "position": 2,
    "visible": true,
    "id": "act-community",
    "section": "experience",
    "period": "2024 — present",
    "kind": "activity",
    "title": {
      "en": "Tech Community Volunteering",
      "ar": "تطوع في المجتمع التقني",
      "tr": "Teknoloji Topluluğu Gönüllülüğü"
    },
    "place": {
      "en": "Local student communities",
      "ar": "مجتمعات طلابية محلية",
      "tr": "Yerel öğrenci toplulukları"
    },
    "description": {
      "en": "Organizing study groups and introductory workshops for fellow students.",
      "ar": "تنظيم مجموعات دراسية وورش عمل تمهيدية للطلاب.",
      "tr": "Öğrenciler için çalışma grupları ve giriş seviyesi atölyeler düzenliyorum."
    }
  },
  {
    "position": 3,
    "visible": true,
    "id": "j-2019",
    "section": "journey",
    "period": "2019",
    "kind": "education",
    "title": {
      "en": "First line of code",
      "ar": "أول سطر برمجي",
      "tr": "İlk kod satırı"
    },
    "place": {
      "en": "Self-taught",
      "ar": "التعلم الذاتي",
      "tr": "Kendi kendine öğrenme"
    },
    "description": {
      "en": "Discovered programming through small scripts and never looked back.",
      "ar": "اكتشفت البرمجة عبر نصوص صغيرة ولم أنظر خلفي منذ ذلك الحين.",
      "tr": "Küçük betiklerle programlamayı keşfettim ve hiç geri dönmedim."
    }
  },
  {
    "position": 4,
    "visible": true,
    "id": "j-2023",
    "section": "journey",
    "period": "2023",
    "kind": "education",
    "title": {
      "en": "Started Computer Engineering",
      "ar": "بدأت هندسة الحاسوب",
      "tr": "Bilgisayar Mühendisliğine başladım"
    },
    "place": {
      "en": "University",
      "ar": "الجامعة",
      "tr": "Üniversite"
    },
    "description": {
      "en": "Enrolled in Computer Engineering, where hardware meets software.",
      "ar": "التحقت بهندسة الحاسوب، حيث يلتقي العتاد بالبرمجيات.",
      "tr": "Donanım ile yazılımın buluştuğu Bilgisayar Mühendisliğine kaydoldum."
    }
  },
  {
    "position": 5,
    "visible": true,
    "id": "j-2024",
    "section": "journey",
    "period": "2024",
    "kind": "activity",
    "title": {
      "en": "Joined the community",
      "ar": "انضمام إلى المجتمع",
      "tr": "Topluluğa katıldım"
    },
    "place": {
      "en": "Student tech clubs",
      "ar": "الأندية التقنية الطلابية",
      "tr": "Öğrenci teknoloji kulüpleri"
    },
    "description": {
      "en": "Started volunteering, running workshops, and building with others.",
      "ar": "بدأت التطوع وتنظيم الورش والبناء مع الآخرين.",
      "tr": "Gönüllülüğe, atölye düzenlemeye ve birlikte inşa etmeye başladım."
    }
  },
  {
    "position": 6,
    "visible": true,
    "id": "j-2025",
    "section": "journey",
    "period": "2025",
    "kind": "experience",
    "title": {
      "en": "First real projects",
      "ar": "أول المشاريع الحقيقية",
      "tr": "İlk gerçek projeler"
    },
    "place": {
      "en": "Lab & freelance work",
      "ar": "المختبر والعمل الحر",
      "tr": "Laboratuvar ve serbest iş"
    },
    "description": {
      "en": "Shipped embedded prototypes and web tools used by real people.",
      "ar": "أطلقت نماذج مدمجة وأدوات ويب يستخدمها أشخاص حقيقيون.",
      "tr": "Gerçek insanların kullandığı gömülü prototipler ve web araçları çıkardım."
    }
  },
  {
    "position": 7,
    "visible": true,
    "id": "j-2026",
    "section": "journey",
    "period": "2026",
    "kind": "experience",
    "title": {
      "en": "Into research",
      "ar": "نحو البحث",
      "tr": "Araştırmaya doğru"
    },
    "place": {
      "en": "Independent study",
      "ar": "دراسة مستقلة",
      "tr": "Bağımsız çalışma"
    },
    "description": {
      "en": "Deepening my interests with a structured literature survey and open questions ahead.",
      "ar": "أتعمق في اهتماماتي من خلال مسح منظم للأدبيات وأسئلة مفتوحة أمامي.",
      "tr": "Yapılandırılmış bir literatür taramasıyla ilgilerimi derinleştiriyorum."
    }
  },
  {
    "position": 8,
    "visible": true,
    "id": "lead-club",
    "section": "leadership",
    "period": "2025 — present",
    "title": {
      "en": "Technical team member",
      "ar": "عضو الفريق التقني",
      "tr": "Teknik ekip üyesi"
    },
    "place": {
      "en": "Student engineering club — placeholder",
      "ar": "نادي هندسة الطلبة — مؤقت",
      "tr": "Öğrenci mühendislik kulübü — yer tutucu"
    },
    "description": {
      "en": "Supporting workshop events and maintaining the club’s project showcase.",
      "ar": "دعم فعاليات الورش وصيانة معرض مشاريع النادي.",
      "tr": "Atölye etkinliklerini destekliyor ve kulübün proje vitrinini sürdürüyor."
    }
  },
  {
    "position": 9,
    "visible": true,
    "id": "lead-mentor",
    "section": "leadership",
    "period": "2025 — 2026",
    "title": {
      "en": "Peer mentor",
      "ar": "مرشد أكاديمي",
      "tr": "Akran mentoru"
    },
    "place": {
      "en": "First-year mentoring program — placeholder",
      "ar": "برنامج إرشاد السنة الأولى — مؤقت",
      "tr": "Birinci sınıf mentorluk programı — yer tutucu"
    },
    "description": {
      "en": "Mentoring new students on programming fundamentals and study habits.",
      "ar": "إرشاد الطلاب الجدد حول أساسيات البرمجة وعادات الدراسة.",
      "tr": "Yeni öğrencilere programlama temelleri ve çalışma alışkanlıkları konusunda mentorluk."
    }
  },
  {
    "position": 10,
    "visible": true,
    "id": "bsc-ce",
    "section": "education",
    "period": "2023 — present",
    "title": {
      "en": "B.Sc. in Computer Engineering",
      "ar": "بكالوريوس في هندسة الحاسوب",
      "tr": "Bilgisayar Mühendisliği Lisansı"
    },
    "place": {
      "en": "University — placeholder name",
      "ar": "الجامعة — اسم مؤقت",
      "tr": "Üniversite — yer tutucu ad"
    },
    "description": {
      "en": "Core coursework in digital design, computer architecture, operating systems, and algorithms.",
      "ar": "مقررات أساسية في التصميم الرقمي ومعمارية الحاسوب وأنظمة التشغيل والخوارزميات.",
      "tr": "Dijital tasarım, bilgisayar mimarisi, işletim sistemleri ve algoritmalarda temel dersler."
    }
  },
  {
    "position": 11,
    "visible": true,
    "id": "high-school",
    "section": "education",
    "period": "2019 — 2023",
    "title": {
      "en": "High School Diploma — Scientific Stream",
      "ar": "شهادة ثانوية — المسار العلمي",
      "tr": "Lise Diploması — Fen Bilimleri"
    },
    "place": {
      "en": "Secondary school — placeholder name",
      "ar": "المدرسة الثانوية — اسم مؤقت",
      "tr": "Lise — yer tutucu ad"
    },
    "description": {
      "en": "Graduated with focus on mathematics and physics.",
      "ar": "تخرج بتركيز على الرياضيات والفيزياء.",
      "tr": "Matematik ve fizik odaklı mezuniyet."
    }
  }
]
$rows$) on conflict do nothing;

insert into public.skill_groups select * from jsonb_populate_recordset(null::public.skill_groups,$rows$
[
  {
    "position": 0,
    "visible": true,
    "id": "software",
    "label": {
      "en": "Software",
      "ar": "برمجيات",
      "tr": "Yazılım"
    },
    "icon": "code"
  },
  {
    "position": 1,
    "visible": true,
    "id": "hardware",
    "label": {
      "en": "Hardware & Embedded",
      "ar": "عتاد وأنظمة مدمجة",
      "tr": "Donanım ve Gömülü"
    },
    "icon": "cpu"
  },
  {
    "position": 2,
    "visible": true,
    "id": "ai",
    "label": {
      "en": "AI & Data",
      "ar": "ذكاء اصطناعي وبيانات",
      "tr": "YZ ve Veri"
    },
    "icon": "brain"
  },
  {
    "position": 3,
    "visible": true,
    "id": "practices",
    "label": {
      "en": "Tools & Practices",
      "ar": "أدوات وممارسات",
      "tr": "Araçlar ve Uygulamalar"
    },
    "icon": "tool"
  }
]
$rows$) on conflict do nothing;

insert into public.skills(position,visible,group_id,skill)
select position,visible,group_id,skill from jsonb_populate_recordset(null::public.skills,$rows$
[
  {
    "position": 0,
    "visible": true,
    "group_id": "software",
    "skill": "TypeScript"
  },
  {
    "position": 1,
    "visible": true,
    "group_id": "software",
    "skill": "React"
  },
  {
    "position": 2,
    "visible": true,
    "group_id": "software",
    "skill": "Node.js"
  },
  {
    "position": 3,
    "visible": true,
    "group_id": "software",
    "skill": "Python"
  },
  {
    "position": 4,
    "visible": true,
    "group_id": "software",
    "skill": "C/C++"
  },
  {
    "position": 5,
    "visible": true,
    "group_id": "software",
    "skill": "SQL"
  },
  {
    "position": 0,
    "visible": true,
    "group_id": "hardware",
    "skill": "ESP32"
  },
  {
    "position": 1,
    "visible": true,
    "group_id": "hardware",
    "skill": "Arduino"
  },
  {
    "position": 2,
    "visible": true,
    "group_id": "hardware",
    "skill": "MQTT"
  },
  {
    "position": 3,
    "visible": true,
    "group_id": "hardware",
    "skill": "I2C / SPI"
  },
  {
    "position": 4,
    "visible": true,
    "group_id": "hardware",
    "skill": "PCB basics"
  },
  {
    "position": 0,
    "visible": true,
    "group_id": "ai",
    "skill": "scikit-learn"
  },
  {
    "position": 1,
    "visible": true,
    "group_id": "ai",
    "skill": "NLP fundamentals"
  },
  {
    "position": 2,
    "visible": true,
    "group_id": "ai",
    "skill": "Pandas"
  },
  {
    "position": 3,
    "visible": true,
    "group_id": "ai",
    "skill": "Model evaluation"
  },
  {
    "position": 0,
    "visible": true,
    "group_id": "practices",
    "skill": "Git"
  },
  {
    "position": 1,
    "visible": true,
    "group_id": "practices",
    "skill": "Linux"
  },
  {
    "position": 2,
    "visible": true,
    "group_id": "practices",
    "skill": "Docker basics"
  },
  {
    "position": 3,
    "visible": true,
    "group_id": "practices",
    "skill": "LaTeX"
  },
  {
    "position": 4,
    "visible": true,
    "group_id": "practices",
    "skill": "Figma"
  }
]
$rows$) on conflict do nothing;

insert into public.project_categories select * from jsonb_populate_recordset(null::public.project_categories,$rows$
[
  {
    "position": 0,
    "visible": true,
    "id": "all",
    "label": {
      "en": "All",
      "ar": "الكل",
      "tr": "Tümü"
    }
  },
  {
    "position": 1,
    "visible": true,
    "id": "engineering",
    "label": {
      "en": "Engineering",
      "ar": "هندسة",
      "tr": "Mühendislik"
    }
  },
  {
    "position": 2,
    "visible": true,
    "id": "software",
    "label": {
      "en": "Software",
      "ar": "برمجيات",
      "tr": "Yazılım"
    }
  },
  {
    "position": 3,
    "visible": true,
    "id": "ai",
    "label": {
      "en": "AI",
      "ar": "ذكاء اصطناعي",
      "tr": "Yapay Zeka"
    }
  },
  {
    "position": 4,
    "visible": true,
    "id": "research",
    "label": {
      "en": "Research",
      "ar": "بحث",
      "tr": "Araştırma"
    }
  }
]
$rows$) on conflict do nothing;

insert into public.projects select * from jsonb_populate_recordset(null::public.projects,$rows$
[
  {
    "position": 0,
    "visible": true,
    "slug": "smart-embedded-monitor",
    "featured": true,
    "id": "smart-embedded-monitor",
    "title": {
      "en": "Smart Environment Monitor",
      "ar": "مراقب البيئة الذكي",
      "tr": "Akıllı Çevre İzleyici"
    },
    "summary": {
      "en": "An embedded sensor node that streams temperature, humidity, and air-quality data to a live dashboard.",
      "ar": "عقدة حساسات مدمجة تبث بيانات الحرارة والرطوبة وجودة الهواء إلى لوحة تحكم مباشرة.",
      "tr": "Sıcaklık, nem ve hava kalitesi verilerini canlı bir panele aktaran gömülü sensör düğümü."
    },
    "description": {
      "en": "A low-power microcontroller node collects environmental readings every few seconds and publishes them over the network to a lightweight dashboard. The system includes alerting when thresholds are crossed and a data buffer that survives connectivity loss.",
      "ar": "تقوم عقدة microcontroller منخفضة الطاقة بجمع قراءات بيئية كل بضع ثوانٍ ونشرها عبر الشبكة إلى لوحة تحكم خفيفة. يتضمن النظام تنبيهات عند تجاوز الحدود المخزناً بيانات ينجو من انقطاع الاتصال.",
      "tr": "Düşük güçlü bir mikrodenetleyici düğümü birkaç saniyede bir çevresel ölçümler toplar ve ağ üzerinden hafif bir panele yayınlar. Sistem eşik aşımlarında uyarı ve bağlantı kesintilerine dayanıklı veri tamponu içerir."
    },
    "category": "engineering",
    "image": "https://images.pexels.com/photos/8108728/pexels-photo-8108728.jpeg?auto=compress&cs=tinysrgb&w=1400",
    "imageAlt": "https://images.pexels.com/photos/3520697/pexels-photo-3520697.jpeg?auto=compress&cs=tinysrgb&w=1400",
    "year": "2025",
    "repoUrl": "https://github.com/",
    "isDemo": true
  },
  {
    "position": 1,
    "visible": true,
    "slug": "campus-nav-assistant",
    "featured": true,
    "id": "campus-nav-assistant",
    "title": {
      "en": "Campus Navigation Assistant",
      "ar": "مساعد الملاحة الجامعية",
      "tr": "Kampüs Rehber Asistanı"
    },
    "summary": {
      "en": "A web app that maps campus buildings and computes accessible walking routes between lecture halls.",
      "ar": "تطبيق ويب يخطط مباني الجامعة ويحسب مسارات مشي ميسّرة بين القاعات.",
      "tr": "Kampüs binalarını haritalayan ve derslikler arası erişilebilir yürüyüş rotaları hesaplayan web uygulaması."
    },
    "description": {
      "en": "Built as a course project, this application lets students find the fastest — or most accessible — walking route between any two campus locations. It uses a weighted graph of walkways with live indoor positioning stubs and an interactive map view.",
      "ar": "بُني كمشروع دراسي، يتيح هذا التطبيق للطلاب إيجاد أسرع — أو الأسهل وصولاً — مسار مشي بين أي موقعين في الحرم الجامعي. يستخدم رسماً بيانياً موزوناً للممرات مع تحديد موضع داخلي تجريبي وخريطة تفاعلية.",
      "tr": "Ders projesi olarak geliştirilen bu uygulama, öğrencilerin kampüsteki herhangi iki konum arasındaki en hızlı — veya en erişilebilir — yürüyüş rotasını bulmasını sağlar."
    },
    "category": "software",
    "image": "https://images.pexels.com/photos/256502/pexels-photo-256502.jpeg?auto=compress&cs=tinysrgb&w=1400",
    "year": "2025",
    "repoUrl": "https://github.com/",
    "isDemo": true
  },
  {
    "position": 2,
    "visible": true,
    "slug": "arabic-text-summarizer",
    "featured": true,
    "id": "arabic-text-summarizer",
    "title": {
      "en": "Arabic Text Summarizer",
      "ar": "مُلخِّص النصوص العربية",
      "tr": "Arapça Metin Özetleyici"
    },
    "summary": {
      "en": "An extractive summarization pipeline for Arabic articles, built to explore NLP for under-served languages.",
      "ar": "خط معالجة للتلخيص الاستخلاصي للنصوص العربية، بُني لاستكشاف معالجة اللغة الطبيعية للغات المهمّشة.",
      "tr": "Arapça makaleler için çıkarımsı özetleme hattı; az hizmet verilen diller için NLP keşfi."
    },
    "description": {
      "en": "This project explores how classical NLP techniques behave with Arabic morphology. The pipeline tokenizes, normalizes, and ranks sentences using a hybrid of TF-IDF and positional scoring, producing concise extractive summaries through a simple web interface.",
      "ar": "يستكشف هذا المشروع كيف تتصرف تقنيات معالجة اللغة الكلاسيكية مع الصرف العربي. يقوم الخط المعالج بتقسيم النص وتطبيعها وترتيب الجمل باستخدام مزيج من TF-IDF والتقييم الموضعي، مما ينتج ملخصات استخلاصية مختصرة عبر واجهة ويب بسيطة.",
      "tr": "Bu proje, klasik NLP tekniklerinin Arapça morfolojisinde nasıl davrandığını inceler. Hat, TF-IDF ve konumsal puanlamanın birleşimiyle cümleleri sıralar ve kısa çıkarımsı özetler üretir."
    },
    "category": "ai",
    "image": "https://images.pexels.com/photos/6424583/pexels-photo-6424583.jpeg?auto=compress&cs=tinysrgb&w=1400",
    "imageAlt": "https://images.pexels.com/photos/8386356/pexels-photo-8386356.jpeg?auto=compress&cs=tinysrgb&w=1400",
    "year": "2026",
    "repoUrl": "https://github.com/",
    "isDemo": true
  },
  {
    "position": 3,
    "visible": true,
    "slug": "lab-inventory-iot",
    "featured": false,
    "id": "lab-inventory-iot",
    "title": {
      "en": "IoT Lab Inventory Tracker",
      "ar": "متتبع مخزون المختبرات IoT",
      "tr": "IoT Laboratuvar Envanter Takipçisi"
    },
    "summary": {
      "en": "An RFID-based system that keeps a live inventory of shared lab equipment and flags missing items.",
      "ar": "نظام قائم على RFID يحافظ على مخزون مباشر لمعدات المختبر المشتركة ويحدد العناصر المفقودة.",
      "tr": "Paylaşılan laboratuvar ekipmanlarının canlı envanterini tutan ve eksikleri işaretleyen RFID tabanlı sistem."
    },
    "description": {
      "en": "A collaborative build for the department workshop: RFID readers at the storage door update a central database as equipment moves in and out. A simple web view shows current availability and usage history per device, reducing lost equipment.",
      "ar": "بناء تعاوني لورشة القسم: قارئات RFID عند باب المخزن تحدّث قاعدة بيانات مركزية عند نقل المعدات. واجهة ويب بسيطة تعرض التوفر الحالي وسجل الاستخدام لكل جهاز، ما يقلل فقدان المعدات.",
      "tr": "Bölüm atölyesi için ortak bir çalışma: depo kapasındaki RFID okuyucular, ekipman hareket ettikçe merkezi veritabanını günceller. Basit bir web görünümü, cihaz başına kullanılabilirlik ve kullanım geçmişini gösterir."
    },
    "category": "engineering",
    "image": "https://images.pexels.com/photos/34007252/pexels-photo-34007252.jpeg?auto=compress&cs=tinysrgb&w=1400",
    "year": "2024",
    "isDemo": true
  },
  {
    "position": 4,
    "visible": true,
    "slug": "research-sensor-nets",
    "featured": false,
    "id": "research-sensor-nets",
    "title": {
      "en": "Survey: Energy-Efficient Sensor Networks",
      "ar": "مراجعة: شبكات الحساسات الموفرة للطاقة",
      "tr": "Derleme: Enerji Verimli Sensör Ağları"
    },
    "summary": {
      "en": "A structured literature survey of energy-saving routing techniques in wireless sensor networks.",
      "ar": "مسح منظم للأدبيات حول تقنيات التوجيه الموفرة للطاقة في شبكات الحساسات اللاسلكية.",
      "tr": "Kablosuz sensör ağlarında enerji tasarruflu yönlendirme tekniklerine dair yapılandırılmış literatür taraması."
    },
    "description": {
      "en": "An ongoing self-directed survey paper comparing clustering-based and topology-control routing strategies for wireless sensor networks. The work consolidates findings from 30+ papers into a structured taxonomy with open research questions.",
      "ar": "ورقة مسح ذاتية مستمرة تقارن استراتيجيات التوجيه المعتمدة على التجميع والتحكم في الطوبولوجيا لشبكات الحساسات اللاسلكية. يوحد العمل نتائج أكثر من 30 ورقة في تصنيف منظم مع أسئلة بحثية مفتوحة.",
      "tr": "Kablosuz sensör ağları için kümeleme tabanlı ve topoloji kontrolü yönlendirme stratejilerini karşılaştıran, süren bir derleme çalışması. 30+ makaleyi yapılandırılmış bir taksonomiye kavuşturur."
    },
    "category": "research",
    "image": "https://images.pexels.com/photos/37371667/pexels-photo-37371667.jpeg?auto=compress&cs=tinysrgb&w=1400",
    "year": "2026",
    "isDemo": true
  },
  {
    "position": 5,
    "visible": true,
    "slug": "dev-community-site",
    "featured": false,
    "id": "dev-community-site",
    "title": {
      "en": "Student Dev Community Portal",
      "ar": "بوابة مجتمع الطلاب المطورين",
      "tr": "Öğrenci Geliştirici Topluluk Portalı"
    },
    "summary": {
      "en": "A community hub where students share projects, find teammates, and announce campus tech events.",
      "ar": "مركز مجتمعي يشارك فيه الطلاب مشاريعهم ويجدون زملاء الفريق ويعلنون عن فعاليات تقنية جامعية.",
      "tr": "Öğrencilerin projeler paylaştığı, takım arkadaşı bulduğu ve kampüs etkinliklerini duyurduğu bir topluluk merkezi."
    },
    "description": {
      "en": "A volunteer-built platform for the student developer community. It aggregates event announcements, hosts a project showcase with team-matching, and profiles student clubs. Built with a modern web stack and a focus on fast, accessible UX.",
      "ar": "منصة طوعية لمجتمع المطورين الطلاب. تجمع إعلانات الفعاليات، وتستضيف معرضاً للمشاريع مع مطابقة الفرق، وتعرّف بالأندية الطلابية. بُنيت ببنية ويب حديثة وتركيز على تجربة استخدام سريعة ومتاحة.",
      "tr": "Öğrenci geliştirici topluluğu için gönüllülük esasında geliştirilen bir platform. Etkinlik duyurularını toplar, takım eşleştirmeli proje vitrini sunar ve öğrenci kulüplerini tanıtır."
    },
    "category": "software",
    "image": "https://images.pexels.com/photos/9242826/pexels-photo-9242826.jpeg?auto=compress&cs=tinysrgb&w=1400",
    "year": "2026",
    "repoUrl": "https://github.com/",
    "isDemo": true
  }
]
$rows$) on conflict do nothing;

insert into public.project_items select * from jsonb_populate_recordset(null::public.project_items,$rows$
[
  {
    "position": 0,
    "visible": true,
    "project_id": "smart-embedded-monitor",
    "kind": "technologies",
    "technology": "C/C++"
  },
  {
    "position": 1,
    "visible": true,
    "project_id": "smart-embedded-monitor",
    "kind": "technologies",
    "technology": "ESP32"
  },
  {
    "position": 2,
    "visible": true,
    "project_id": "smart-embedded-monitor",
    "kind": "technologies",
    "technology": "MQTT"
  },
  {
    "position": 3,
    "visible": true,
    "project_id": "smart-embedded-monitor",
    "kind": "technologies",
    "technology": "React"
  },
  {
    "position": 4,
    "visible": true,
    "project_id": "smart-embedded-monitor",
    "kind": "technologies",
    "technology": "Node.js"
  },
  {
    "position": 0,
    "visible": true,
    "project_id": "smart-embedded-monitor",
    "kind": "outcomes",
    "label": {
      "en": "Prototype running continuously for 3+ weeks",
      "ar": "نموذج أولي عمل باستمرار لأكثر من 3 أسابيع",
      "tr": "3+ hafta kesintisiz çalışan prototip"
    }
  },
  {
    "position": 1,
    "visible": true,
    "project_id": "smart-embedded-monitor",
    "kind": "outcomes",
    "label": {
      "en": "Sub-second dashboard latency",
      "ar": "زمن استجابة أقل من ثانية للوحة التحكم",
      "tr": "Saniyenin altında panel gecikmesi"
    }
  },
  {
    "position": 2,
    "visible": true,
    "project_id": "smart-embedded-monitor",
    "kind": "outcomes",
    "label": {
      "en": "Offline data buffering with automatic recovery",
      "ar": "تخزين مؤقت للبيانات دون اتصال مع استرداد تلقائي",
      "tr": "Otomatik kurtarma ile çevrimdışı veri tamponlama"
    }
  },
  {
    "position": 0,
    "visible": true,
    "project_id": "campus-nav-assistant",
    "kind": "technologies",
    "technology": "TypeScript"
  },
  {
    "position": 1,
    "visible": true,
    "project_id": "campus-nav-assistant",
    "kind": "technologies",
    "technology": "React"
  },
  {
    "position": 2,
    "visible": true,
    "project_id": "campus-nav-assistant",
    "kind": "technologies",
    "technology": "Dijkstra"
  },
  {
    "position": 3,
    "visible": true,
    "project_id": "campus-nav-assistant",
    "kind": "technologies",
    "technology": "Mapbox GL"
  },
  {
    "position": 0,
    "visible": true,
    "project_id": "campus-nav-assistant",
    "kind": "outcomes",
    "label": {
      "en": "Used in a pilot by 40 fellow students",
      "ar": "استُخدم تجريبياً من قبل 40 طالباً",
      "tr": "40 öğrenciyle pilot kullanım"
    }
  },
  {
    "position": 1,
    "visible": true,
    "project_id": "campus-nav-assistant",
    "kind": "outcomes",
    "label": {
      "en": "Route calculation under 50 ms",
      "ar": "حساب المسار في أقل من 50 مللي ثانية",
      "tr": "50 ms altında rota hesaplama"
    }
  },
  {
    "position": 0,
    "visible": true,
    "project_id": "arabic-text-summarizer",
    "kind": "technologies",
    "technology": "Python"
  },
  {
    "position": 1,
    "visible": true,
    "project_id": "arabic-text-summarizer",
    "kind": "technologies",
    "technology": "scikit-learn"
  },
  {
    "position": 2,
    "visible": true,
    "project_id": "arabic-text-summarizer",
    "kind": "technologies",
    "technology": "NLTK"
  },
  {
    "position": 3,
    "visible": true,
    "project_id": "arabic-text-summarizer",
    "kind": "technologies",
    "technology": "Flask"
  },
  {
    "position": 0,
    "visible": true,
    "project_id": "arabic-text-summarizer",
    "kind": "outcomes",
    "label": {
      "en": "ROUGE-scored against 100 hand-summarized articles",
      "ar": "قيّم بمعيار ROUGE مقابل 100 مقالة ملخّصة يدوياً",
      "tr": "100 elle özetlenmiş makaleye karşı ROUGE skorlaması"
    }
  },
  {
    "position": 1,
    "visible": true,
    "project_id": "arabic-text-summarizer",
    "kind": "outcomes",
    "label": {
      "en": "Open-sourced for further research",
      "ar": "مفتوح المصدر لمزيد من البحث",
      "tr": "Daha fazla araştırma için açık kaynak"
    }
  },
  {
    "position": 0,
    "visible": true,
    "project_id": "lab-inventory-iot",
    "kind": "technologies",
    "technology": "Arduino"
  },
  {
    "position": 1,
    "visible": true,
    "project_id": "lab-inventory-iot",
    "kind": "technologies",
    "technology": "RFID"
  },
  {
    "position": 2,
    "visible": true,
    "project_id": "lab-inventory-iot",
    "kind": "technologies",
    "technology": "PostgreSQL"
  },
  {
    "position": 3,
    "visible": true,
    "project_id": "lab-inventory-iot",
    "kind": "technologies",
    "technology": "Express"
  },
  {
    "position": 0,
    "visible": true,
    "project_id": "lab-inventory-iot",
    "kind": "outcomes",
    "label": {
      "en": "Deployed in one shared lab",
      "ar": "نُفِّذ في مختبر مشترك واحد",
      "tr": "Bir ortak laboratuvarda devreye alındı"
    }
  },
  {
    "position": 1,
    "visible": true,
    "project_id": "lab-inventory-iot",
    "kind": "outcomes",
    "label": {
      "en": "Reduced misplaced equipment incidents",
      "ar": "قلّل حالات سوء وضع المعدات",
      "tr": "Kayıp ekipman olaylarını azalttı"
    }
  },
  {
    "position": 0,
    "visible": true,
    "project_id": "research-sensor-nets",
    "kind": "technologies",
    "technology": "LaTeX"
  },
  {
    "position": 1,
    "visible": true,
    "project_id": "research-sensor-nets",
    "kind": "technologies",
    "technology": "Literature Review"
  },
  {
    "position": 2,
    "visible": true,
    "project_id": "research-sensor-nets",
    "kind": "technologies",
    "technology": "IEEE Format"
  },
  {
    "position": 0,
    "visible": true,
    "project_id": "research-sensor-nets",
    "kind": "outcomes",
    "label": {
      "en": "30+ papers analyzed and categorized",
      "ar": "تحليل وتصنيف أكثر من 30 ورقة",
      "tr": "30+ makale analiz edildi ve kategorize edildi"
    }
  },
  {
    "position": 1,
    "visible": true,
    "project_id": "research-sensor-nets",
    "kind": "outcomes",
    "label": {
      "en": "Draft submitted for internal review",
      "ar": "أُرسلت المسودة لمراجعة داخلية",
      "tr": "Taslak iç incelemeye sunuldu"
    }
  },
  {
    "position": 0,
    "visible": true,
    "project_id": "dev-community-site",
    "kind": "technologies",
    "technology": "React"
  },
  {
    "position": 1,
    "visible": true,
    "project_id": "dev-community-site",
    "kind": "technologies",
    "technology": "Supabase"
  },
  {
    "position": 2,
    "visible": true,
    "project_id": "dev-community-site",
    "kind": "technologies",
    "technology": "Tailwind CSS"
  },
  {
    "position": 0,
    "visible": true,
    "project_id": "dev-community-site",
    "kind": "outcomes",
    "label": {
      "en": "300+ students onboarded in first term",
      "ar": "أكثر من 300 طالب انضموا في الفصل الأول",
      "tr": "İlk dönemde 300+ öğrenci kaydoldu"
    }
  },
  {
    "position": 1,
    "visible": true,
    "project_id": "dev-community-site",
    "kind": "outcomes",
    "label": {
      "en": "Used to organize 5 campus events",
      "ar": "استُخدم لتنظيم 5 فعاليات جامعية",
      "tr": "5 kampüs etkinliği düzenlemek için kullanıldı"
    }
  }
]
$rows$) on conflict do nothing;

insert into public.achievement_categories select * from jsonb_populate_recordset(null::public.achievement_categories,$rows$
[
  {
    "position": 10,
    "visible": true,
    "id": "certificate",
    "slug": "certificates",
    "icon": "certificate",
    "label": {
      "en": "Certificates",
      "ar": "الشهادات",
      "tr": "Sertifikalar"
    },
    "singular": {
      "en": "Certificate",
      "ar": "شهادة",
      "tr": "Sertifika"
    }
  },
  {
    "position": 20,
    "visible": true,
    "id": "award",
    "slug": "awards",
    "icon": "trophy",
    "label": {
      "en": "Awards",
      "ar": "الجوائز",
      "tr": "Ödüller"
    },
    "singular": {
      "en": "Award",
      "ar": "جائزة",
      "tr": "Ödül"
    }
  },
  {
    "position": 30,
    "visible": true,
    "id": "research",
    "slug": "research",
    "icon": "research",
    "label": {
      "en": "Research",
      "ar": "الأبحاث",
      "tr": "Araştırma"
    },
    "singular": {
      "en": "Research",
      "ar": "بحث",
      "tr": "Araştırma"
    }
  },
  {
    "position": 40,
    "visible": true,
    "id": "gallery",
    "slug": "gallery",
    "icon": "images",
    "label": {
      "en": "Gallery",
      "ar": "المعرض",
      "tr": "Galeri"
    }
  }
]
$rows$) on conflict do nothing;

insert into public.achievements select * from jsonb_populate_recordset(null::public.achievements,$rows$
[
  {
    "position": 0,
    "visible": true,
    "gallery": false,
    "allowDownload": false,
    "id": "cert-fullstack-basics",
    "kind": "certificate",
    "title": {
      "en": "Full-Stack Web Development Fundamentals",
      "ar": "أساسيات تطوير الويب الشامل",
      "tr": "Full-Stack Web Geliştirme Temelleri"
    },
    "issuer": {
      "en": "Online learning platform",
      "ar": "منصة تعلم إلكتروني",
      "tr": "Çevrimiçi öğrenme platformu"
    },
    "year": "2025",
    "description": {
      "en": "Covered frontend and backend fundamentals: HTML/CSS, JavaScript, REST APIs, and relational databases.",
      "ar": "غطى أساسيات الواجهة الأمامية والخلفية: HTML/CSS و JavaScript وواجهات REST وقواعد البيانات العلائقية.",
      "tr": "Frontend ve backend temellerini kapsadı: HTML/CSS, JavaScript, REST API'leri ve ilişkisel veritabanları."
    },
    "image": "https://images.pexels.com/photos/8112202/pexels-photo-8112202.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "isDemo": true
  },
  {
    "position": 1,
    "visible": true,
    "gallery": false,
    "allowDownload": false,
    "id": "cert-python-data",
    "kind": "certificate",
    "title": {
      "en": "Python for Data Science — Intro",
      "ar": "بايثون لعلم البيانات — تمهيدي",
      "tr": "Veri Bilimi için Python — Giriş"
    },
    "issuer": {
      "en": "Online learning platform",
      "ar": "منصة تعلم إلكتروني",
      "tr": "Çevrimiçi öğrenme platformu"
    },
    "year": "2025",
    "description": {
      "en": "Introductory coursework in Python, NumPy, and Pandas with a small exploratory analysis capstone.",
      "ar": "دراسة تمهيدية في بايثون و NumPy و Pandas مع مشروع تحليلي استكشافي صغير.",
      "tr": "Python, NumPy ve Pandas'a giriş ve küçük bir keşifsel analiz projesi."
    },
    "image": "https://images.pexels.com/photos/8112185/pexels-photo-8112185.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "isDemo": true
  },
  {
    "position": 2,
    "visible": true,
    "gallery": false,
    "allowDownload": false,
    "id": "award-hackathon",
    "kind": "award",
    "title": {
      "en": "Campus Hackathon — Finalist Team",
      "ar": "هاكاثون الجامعة — فريق نهائي",
      "tr": "Kampüs Hackathon — Finalist Takım"
    },
    "issuer": {
      "en": "University engineering faculty",
      "ar": "كلية الهندسة الجامعية",
      "tr": "Üniversite mühendislik fakültesi"
    },
    "year": "2025",
    "description": {
      "en": "Reached the finals with a rapid prototype addressing a campus accessibility problem.",
      "ar": "بلغ النهائيات بنموذج أولي سريع يعالج مشكلة وصول في الحرم الجامعي.",
      "tr": "Kampüs erişilebilirlik sorununu çözen hızlı bir prototiple finallere ulaştı."
    },
    "image": "https://images.pexels.com/photos/6565255/pexels-photo-6565255.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "isDemo": true
  },
  {
    "position": 3,
    "visible": true,
    "gallery": false,
    "allowDownload": false,
    "id": "award-deans-list",
    "kind": "award",
    "title": {
      "en": "Academic Excellence Recognition",
      "ar": "تكريم للتميز الأكاديمي",
      "tr": "Akademik Mükemmellik Takdiri"
    },
    "issuer": {
      "en": "University",
      "ar": "الجامعة",
      "tr": "Üniversite"
    },
    "year": "2026",
    "description": {
      "en": "Recognized for strong academic standing. (Placeholder entry — replace with the exact honor and term.)",
      "ar": "تكريم للمستوى الأكاديمي المتقدم. (إدخال مؤقت — استبدله بالتكريم والفصل الدقيق.)",
      "tr": "Güçlü akademik durum için takdir. (Yer tutucu — gerçek onur ve dönemi ile değiştirin.)"
    },
    "image": "https://images.pexels.com/photos/37012315/pexels-photo-37012315.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "isDemo": true
  },
  {
    "position": 4,
    "visible": true,
    "gallery": false,
    "allowDownload": false,
    "id": "research-sensor-survey",
    "kind": "research",
    "title": {
      "en": "Energy-Efficient Routing in Wireless Sensor Networks — Survey (in progress)",
      "ar": "التوجيه الموفر للطاقة في شبكات الحساسات اللاسلكية — مراجعة (قيد التنفيذ)",
      "tr": "Kablosuz Sensör Ağlarında Enerji Verimli Yönlendirme — Derleme (devam ediyor)"
    },
    "issuer": {
      "en": "Independent research",
      "ar": "بحث مستقل",
      "tr": "Bağımsız araştırma"
    },
    "year": "2026",
    "description": {
      "en": "A structured literature survey consolidating 30+ papers into a taxonomy of routing strategies. Draft in internal review.",
      "ar": "مسح منظم للأدبيات يوحد أكثر من 30 ورقة في تصنيف لاستراتيجيات التوجيه. المسودة قيد المراجعة الداخلية.",
      "tr": "30+ makaleyi yönlendirme stratejileri taksonomisine kavuşturan yapılandırılmış bir literatür taraması. Taslak iç incelemede."
    },
    "image": "https://images.pexels.com/photos/6424591/pexels-photo-6424591.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "isDemo": true
  },
  {
    "position": 5,
    "visible": true,
    "gallery": true,
    "allowDownload": false,
    "id": "demo-meeting",
    "kind": "gallery",
    "isDemo": true,
    "image": "https://images.pexels.com/photos/7688375/pexels-photo-7688375.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "title": {
      "en": "Professional Meeting",
      "ar": "لقاء مهني",
      "tr": "İş Toplantısı"
    },
    "description": {
      "en": "A team discussing a project in an office.",
      "ar": "فريق يناقش مشروعًا في المكتب.",
      "tr": "Ofiste bir projeyi tartışan ekip."
    }
  },
  {
    "position": 6,
    "visible": true,
    "gallery": true,
    "allowDownload": false,
    "id": "demo-conference",
    "kind": "gallery",
    "isDemo": true,
    "image": "https://images.pexels.com/photos/20173227/pexels-photo-20173227.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "title": {
      "en": "Academic Conference",
      "ar": "مؤتمر أكاديمي",
      "tr": "Akademik Konferans"
    },
    "description": {
      "en": "A conference audience in a lecture hall.",
      "ar": "حضور مؤتمر في قاعة محاضرات.",
      "tr": "Konferans salonundaki dinleyiciler."
    }
  },
  {
    "position": 7,
    "visible": true,
    "gallery": true,
    "allowDownload": false,
    "id": "demo-team",
    "kind": "gallery",
    "isDemo": true,
    "image": "https://images.pexels.com/photos/9242832/pexels-photo-9242832.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "title": {
      "en": "Engineering Team Event",
      "ar": "فعالية فريق هندسي",
      "tr": "Mühendislik Ekibi Etkinliği"
    },
    "description": {
      "en": "A hands-on engineering workshop.",
      "ar": "ورشة عمل هندسية تطبيقية.",
      "tr": "Uygulamalı mühendislik atölyesi."
    }
  }
]
$rows$) on conflict do nothing;

insert into public.achievement_images select * from jsonb_populate_recordset(null::public.achievement_images,$rows$
[
  {
    "position": 0,
    "visible": true,
    "achievement_id": "demo-team",
    "src": "https://images.pexels.com/photos/33373082/pexels-photo-33373082.jpeg?auto=compress&cs=tinysrgb&w=1200"
  }
]
$rows$) on conflict do nothing;
