-- 0005_storage_and_news_seed.sql
--
-- Completes storage setup for a fresh project and seeds the public news
-- demo content that previously lived only in the sample fallback.
-- Idempotent: safe to re-run.

-- Attendance photos bucket (policies are created in 0001).
insert into storage.buckets (id, name, public)
values ('attendance-photos', 'attendance-photos', false)
on conflict (id) do nothing;

-- Demo news posts (mirrors src/features/news/domain.ts SAMPLE_NEWS_POSTS).
-- Counters start at zero because likes/comments rows do not exist yet.
insert into public.news_posts (
  id, created_at, title, title_en, slug, summary, summary_en, body, body_en,
  cover_url, category, published, published_at,
  likes_count, comments_count, shares_count
)
values
(
  '11111111-1111-4111-8111-111111111101',
  '2026-11-25T09:00:00Z',
  'إطلاق حملة النظافة الشاملة في مناطق وسط عمّان وتحديث الأسطول الميداني',
  'Launching the Comprehensive Cleaning Drive in Downtown Amman & Fleet Upgrade',
  'downtown-amman-cleaning-drive-2026',
  'باشرت فرق رؤية عمان الميدانية صباح اليوم خطة تعزيز النظافة اليومية في المحاور الحيوية بمشاركة ١٨ مركبة ضاغطة حديثة وكوادر مجهزة بأعلى معايير السلامة.',
  'RU’YA AMMAN field crews launched an enhanced daily cleaning plan across vital corridors with 18 modern compactor vehicles and equipped teams.',
  $body$أطلقت منصة رؤية عمان اليوم مرحلة جديدة من خطة النظافة الشاملة في أحياء وسط المدينة، بهدف رفع كفاءة الجمع اليومي وتقليل أوقات الاستجابة للبلاغات الميدانية.

شملت الخطة توزيع ١٨ مركبة حديثة مزودة بأنظمة تتبع ذكية، إلى جانب زيادة عدد الحاويات الصديقة للبيئة في الأسواق والممرات التجارية.

كما تتيح المنصة الآن للمواطنين متابعة مستجدات الأعمال الميدانية ورفع الملاحظات والشكاوى مباشرة مع إرفاق الصور والموقع الجغرافي لضمان سرعة المعالجة.$body$,
  $body$RU’YA AMMAN launched a new phase of its comprehensive cleaning plan in downtown districts, aimed at boosting daily collection efficiency and reducing field response times.

The plan includes deploying 18 modern vehicles equipped with smart tracking systems, alongside expanding eco-friendly waste bins in commercial corridors.

Citizens can now follow field updates and submit feedback or complaints directly with photos and GPS coordinates for rapid resolution.$body$,
  'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1200&q=80',
  'مبادرات',
  true,
  '2026-11-25T09:00:00Z',
  0, 0, 0
),
(
  '11111111-1111-4111-8111-111111111102',
  '2026-11-22T12:30:00Z',
  'إنجاز فرز وتدوير أكثر من ٣٤٠ طناً من النفايات خلال الأسبوع الماضي',
  'Over 340 Tonnes of Waste Sorted and Recycled Last Week',
  'weekly-recycling-milestone-340-tonnes',
  'سجلت محطات الفرز والتحويل التابعة للمؤسسة ارتفاعاً بنسبة ٢٢٪ في كميات المواد القابلة لإعادة التدوير بفضل تعاون المواطنين والتزام الفرق الميدانية.',
  'Sorting and transfer facilities recorded a 22% increase in recyclable materials thanks to citizen cooperation and field crew dedication.',
  $body$حققت فرق العمليات في رؤية عمان رقماً قياسياً جديداً خلال الأسبوع الماضي بفرز وتدوير ٣٤٠ طناً من النفايات الورقية والبلاستيكية والمعدنية.

يعكس هذا الإنجاز نجاح مسارات الجمع المخصصة وتفاعل السكان مع نقاط الفرز الذكية المنتشرة في الأحياء السكنية.

نستمر في توسيع برامج التوعية المجتمعية وتطوير البنية التحتية للمرافق البيئية لتحقيق مدن أكثر استدامة ونظافة.$body$,
  $body$RU’YA AMMAN operations teams achieved a new weekly milestone by sorting and recycling 340 tonnes of paper, plastic, and metal waste.

This achievement reflects the success of dedicated collection routes and community engagement with smart sorting points across residential neighborhoods.

We continue expanding community awareness programs and upgrading environmental facility infrastructure for cleaner, more sustainable cities.$body$,
  'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=1200&q=80',
  'إنجازات',
  true,
  '2026-11-22T12:30:00Z',
  0, 0, 0
),
(
  '11111111-1111-4111-8111-111111111103',
  '2026-11-18T08:15:00Z',
  'تشغيل مسارات الوردية الليلية في المناطق التجارية لتقليل الازدحام',
  'Activating Night-Shift Routes in Commercial Zones to Ease Traffic',
  'night-shift-commercial-routes',
  'بدأت كوادرنا تطبيق جدول الورديات الليلية لجمع النفايات في الشوارع التجارية الرئيسية بين الساعة ١١ مساءً و٥ فجراً لضمان انسيابية المرور صباحاً.',
  'Crews began operating night-shift waste collection schedules in major commercial streets between 11 PM and 5 AM to ensure smooth morning traffic.',
  $body$استجابةً لمقترحات أصحاب المحال التجارية وسكان المناطق الحيوية، تم تفعيل مسارات الوردية الليلية لمركبات الجمع في أكثر من ١٢ شارعاً رئيسياً.

يساعد هذا التعديل على إبقاء الشوارع نظيفة تماماً قبل بدء ساعات الذروة الصباحية، ويقلل من التداخل المروري أثناء أوقات العمل.

يمكنكم مشاركة آرائكم ومقترحاتكم حول مواعيد الجمع في أحيائكم عبر زر الشكاوى والاقتراحات في أعلى الصفحة.$body$,
  $body$In response to suggestions from business owners and residents, night-shift collection routes are now active across more than 12 major commercial streets.

This adjustment keeps streets spotless before morning rush hours and reduces traffic congestion during business hours.

Share your feedback and suggestions about collection schedules in your neighborhood using the complaints and suggestions button above.$body$,
  'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
  'أسطول',
  true,
  '2026-11-18T08:15:00Z',
  0, 0, 0
)
on conflict (id) do nothing;
