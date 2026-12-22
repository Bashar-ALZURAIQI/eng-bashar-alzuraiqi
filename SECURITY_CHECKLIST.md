# حماية المعاينة والإطلاق

## Render Static Site

إعدادات يدوية مقترحة فقط بعد الموافقة، في Headers. افحص الاستجابة النهائية للمسار المباشر وللمسار المعاد كتابته. ابدأ بسياسة Content-Security-Policy-Report-Only بالقيمة أدناه في اختبار منفصل، ثم استبدل اسمها بالاسم التنفيذي بعد اختبار الدخول وMFA ومعاينة الملفات. لا تضف السياستين معًا. راجع [صيغة المسارات لدى Render](https://render.com/docs/static-site-headers) و[مرجع CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy).

| Request Path | Header Name | Header Value | السبب |
|---|---|---|---|
| /* | Content-Security-Policy | `default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; frame-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://gtoehzylwcnarxfrozfp.supabase.co https://images.pexels.com; font-src 'self'; connect-src 'self' https://gtoehzylwcnarxfrozfp.supabase.co; form-action 'self' mailto:` | يقيّد السكربتات والاتصال ويمنع التأطير وتغيير الأساس وتضمين الكائنات |
| /* | Referrer-Policy | no-referrer | يمنع إرسال المسار ومعاملات العودة إلى الجهات الخارجية |
| /* | Permissions-Policy | camera=(), microphone=(), geolocation=() | لا يحتاج الموقع هذه الأذونات، وتبقى الحافظة متاحة |
| /assets/* | Cache-Control | public, max-age=31536000, immutable | ملفات بناء ذات بصمات فقط. تأكد من استبدال قيمة المنصة وألغِ القاعدة إن ظهرت توجيهات متعارضة |

لا تضف X-Frame-Options مع frame-ancestors. لوحظ X-Content-Type-Options: nosniff وHSTS لمدة 315360000 ثانية مع includeSubdomains وpreload على عنوان Render. لا تنسخهما فوق القيم الموجودة. افحصهما مجددًا على النطاق الخاص، وأضف nosniff إذا غاب. لا تطلب preload للنطاق الجديد. إذا غاب HSTS ابدأ بمهلة قصيرة بعد استقرار HTTPS دون توسيعه للنطاقات الفرعية. اترك HTML والأسماء الثابتة مثل share.png خارج immutable. HTML الحالي عام بلا جلسات وله max-age=0 وs-maxage=300، والمحول الديناميكي يعيد no-store. لا تخزّن استجابات Auth أو البيانات الخاصة في CDN.

الطلبات المرصودة في الواجهة العامة اقتصرت على الموقع وSupabase الشخصي. Pexels للصور الاحتياطية الموجودة بالكود. data: للزخارف وQR وblob: للمعاينات. الأنماط المضمّنة للحركة وتنسيقات React. لا توجد حاجة إلى unsafe-eval أو سكربتات خارجية أو خوادم خطوط خارجية. أسماء الخطوط في CSS لا تضمن تثبيتها على الجهاز. اختبر أي مضيف وسائط جديد قبل إدراجه. الروابط الخارجية العادية وفتح PDF للتنزيل لا يتطلبان منح صلاحية تضمين إطارات. اختُبرت CSP بالتنفيذ محليًا على الصفحات العامة وواجهات الزائر. لا تعتمدها سحابيًا قبل فحص المسارات المحمية.

## Supabase الشخصي

1. طابق حساب المالك والمؤسسة Bashar-ALZURAIQI والمشروع eng-bashar-alzuraiqi والمرجع gtoehzylwcnarxfrozfp وخطة Free. إن اختلفت أي هوية توقّف. لا تربط GitHub branching.
2. في Authentication > URL Configuration تحقّق من Site URL بقيمة https://eng.bashar-alzuraiqi.com ومن مسار /admin/reset-password بالضبط على كل من https://eng.bashar-alzuraiqi.com وhttps://eng-bashar-alzuraiqi.onrender.com وhttp://127.0.0.1:5173 وhttp://localhost:5173. لا تستخدم wildcards. ابدأ الاستعادة وافتح الرسالة في المتصفح والأصل نفسيهما بسبب PKCE. تحقق من احترام القالب لقيمة redirectTo. [دليل التحويل](https://supabase.com/docs/guides/auth/redirect-urls).
3. أبق التسجيل العام والدخول المجهول مغلقين. راجع TOTP ومحددات الإرسال ومدة الجلسة وSecurity Advisors. اختبر في المتصفح نفسه الدخول والخطأ وMFA والتحديث والخروج والاستعادة بموافقة المالك، ثم رفض صفحة الإدارة بعد الخروج. لا تسجّل الرموز. الاستعادة PKCE منفصلة، وصلاحيتها لا تكفي للإدارة. احتفظ بالقفل الحصري وعزل PKCE وتحديث الجلسة. أتمت 11.2 تحقق Firefox بحساب محلي مؤقت، ولم تختبر حساب الإنتاج.
   - في 13.2.2 افتح أحدث رابط على الجهاز والمتصفح وملف المستخدم والنطاق نفسها. لا تفتح الرابط في متصفح البريد المدمج. لا تشارك الروابط أو رموز المصادقة.
   - مهلة الواجهة 60 ثانية وتشترك فيها تبويبات النطاق نفسه. لا تعني انتهاء حد البريد في Supabase. عند HTTP 429 انتظر عودة الحصة وتجنب تكرار الطلب. لا تستنتج وجود الحساب أو وصول الرسالة من الرد العام.
   - عند تحديث auth-js تحقق من توافق مفتاح التخزين الذي ينتهي بـ `-code-verifier`. تحجز صفحة الطلب كتابة الإثبات الجديد في الذاكرة حتى قبول الطلب. اختبر برفض محلي بعد قبول سابق وتأكد من مطابقة التحدي الأول دون تسجيل القيم. قد يُبطل قبول طلب جديد الرابط السابق، ولا يمكن الجزم بحالة الخادم عند انقطاع الاتصال.
   - اختبر محليًا باللغات الثلاث مع حجب الشبكة الخارجية. تحقق من رفض الرابط الناقص أو المكرر أو المنتهي، ورفض جلسة غير مخولة، وظهور تحدي TOTP قبل نموذج التعيين عند وجود عامل موثّق.
4. طابق سجل الترحيلات والقيود والصلاحيات مع supabase/README.md وملفات verification دون تشغيل الترحيلات. افحص RLS ومنح anon وauthenticated وEXECUTE خصوصًا contact_presentation ذات صلاحيات المعرّف. تأكد من منع القراءة الخام لقنوات الاتصال وأن الكتابة تتطلب owner_session مع جلسة حية وAAL2. اختبارات التعديل على بيانات معزولة فقط.
5. portfolio-images وportfolio-downloads عامتان. الإخفاء لا يلغي الوصول المباشر أو النسخ المؤقتة. portfolio-private خاصة. تحقق من رفض الوصول غير المصرح به وعدم وضع روابط موقعة طويلة الأمد بالمحتوى. العميل العام لا يحفظ الجلسة. لا تستخدم سوى مفتاح النشر العام في البناء. لا ترفع تصديرًا أو ملف بيئة إلى Git.

## 11.1 · مراجعة المالك في السحابة دون كتابة

افتح لوحة Supabase الشخصية واختر Bashar-ALZURAIQI ثم eng-bashar-alzuraiqi. تأكد من Free ومن gtoehzylwcnarxfrozfp في عنوان المشروع وإعداداته. أوقف الفحص إن اختلف أي منها. شغّل كل SELECT منفردًا في SQL Editor. لا تنشر النتائج الخام. هذه قراءة للكتالوج وليست محاكاة لصلاحيات anon.

```sql
select version, count(*) as entries
from supabase_migrations.schema_migrations
group by version order by version;

select n.nspname, c.relname, c.relrowsecurity, c.relforcerowsecurity,
       has_table_privilege('anon',c.oid,'SELECT') as anon_read,
       has_table_privilege('anon',c.oid,'INSERT,UPDATE,DELETE') as anon_write
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where c.relkind in ('r','p') and (n.nspname in ('public','portfolio_private')
  or (n.nspname='storage' and c.relname in ('objects','buckets')))
order by 1,2;

select schemaname,tablename,policyname,permissive,roles,cmd,qual,with_check
from pg_policies where schemaname in ('public','portfolio_private','storage')
order by 1,2,3;

select n.nspname,p.proname,pg_get_function_identity_arguments(p.oid) as args,
       p.prosecdef,p.proconfig,md5(p.prosrc) as body_md5,
       has_function_privilege('anon',p.oid,'EXECUTE') as anon_execute,
       has_function_privilege('authenticated',p.oid,'EXECUTE') as member_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname in ('public','portfolio_private') and p.proname in
('contact_presentation','contact_value_valid','bump_contact_revision','owner_session',
 'website_text_spec','website_text_eligible','validate_website_copy')
order by 1,2;

select tgname,tgenabled from pg_trigger
where tgrelid='public.page_content'::regclass and not tgisinternal;

select id,public,file_size_limit,allowed_mime_types from storage.buckets
where id in ('portfolio-images','portfolio-downloads','portfolio-private');
```

- طابق الإصدارات 001–018 مع أسماء الملفات. ابحث خصوصًا عن 20261216001700 و20261216001800 مرة واحدة لكل منهما. لا تعالج فجوة أو اختلافًا بتكرار SQL. تحقق من البنية الفعلية أيضًا.
- 017 يتضمن contact_channels وسياسة owner_contact_channels ووظيفة contact_presentation المقيدة بالإسقاط العام. افحص منع القراءة الخام لـanon. 018 يضيف website_copy_public وwebsite_copy_member التقييديتين والمشغل page_content_website_copy المفعّل وثلاث دوال invoker. طابق البصمات مع [إجراءات القاعدة](supabase/README.md). لا تشغّل سكربتات الترحيل أو الاختبارات السحابية. راجع أي منح كتابة عامة مع RLS الفعلية ولا تعتمد على المنح وحدها.
- من Security Advisors راجع كل Critical وWarning وطلبات SECURITY DEFINER، وصنّف التنبيه المرتبط بالإسقاط العام بعد قراءة الصلاحيات. راجع إعدادات Auth والتسجيل وTOTP وحالة عامل المالك دون إظهار الأسرار. طابق Site URL وRedirect URLs أعلاه، وراجع Storage > Policies وDatabase > Backups وسجّل تاريخ آخر نسخة قابلة للاسترجاع أو غيابها.
- في Render ابدأ باسم Content-Security-Policy-Report-Only للقيمة نفسها. افتح Console وNetwork وافحص الدخول والاستعادة وعامل TOTP ومعاينة صورة وPDF والشهادات واللغات. لا ترسل تقارير تحتوي العناوين أو الرموز إلى طرف خارجي. بعد نجاح التحقق غيّر الاسم إلى Content-Security-Policy، أعد الاختبار، وارجع إلى وضع التقرير إذا تعطل مسار. لا توجد اشتراكات Realtime أو حاجة مثبتة إلى wss. لا توسع connect-src احتياطيًا.
- محليًا اجتازت CSP التنفيذية اختبارات الصفحات، واختبارات Auth وطلبات ملفات عبر اعتراض شبكي. اختبار الملفات يستخدم صورة وPDF مصطنعًا وطلبات FormData محاكية ولا يثبت سياسات Storage أو نجاح محرر حقيقي.
