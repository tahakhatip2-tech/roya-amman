import { z } from "zod";

export const newsCategories = ["الكل", "مبادرات", "نظافة", "أسطول", "مناطق", "إنجازات"] as const;

export type NewsCategory = (typeof newsCategories)[number];

export type NewsPost = {
  id: string;
  created_at: string;
  title: string;
  title_en?: string;
  slug: string;
  summary: string;
  summary_en?: string;
  body: string;
  body_en?: string;
  cover_url: string | null;
  category: string;
  published: boolean;
  published_at: string;
  likes_count: number;
  comments_count: number;
  shares_count: number;
  liked_by_me?: boolean;
};

export type NewsComment = {
  id: string;
  created_at: string;
  post_id: string;
  user_id: string;
  author_name: string;
  parent_id: string | null;
  body: string;
};

export const commentSchema = z.object({
  postId: z.string().min(1),
  body: z.string().trim().min(1, "يرجى كتابة تعليق").max(1000, "التعليق طويل جداً"),
  parentId: z.string().optional(),
});

export const SAMPLE_NEWS_POSTS: NewsPost[] = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    created_at: "2026-11-25T09:00:00Z",
    published_at: "2026-11-25T09:00:00Z",
    title: "إطلاق حملة النظافة الشاملة في مناطق وسط عمّان وتحديث الأسطول الميداني",
    title_en: "Launching the Comprehensive Cleaning Drive in Downtown Amman & Fleet Upgrade",
    slug: "downtown-amman-cleaning-drive-2026",
    summary:
      "باشرت فرق رؤية عمان الميدانية صباح اليوم خطة تعزيز النظافة اليومية في المحاور الحيوية بمشاركة ١٨ مركبة ضاغطة حديثة وكوادر مجهزة بأعلى معايير السلامة.",
    summary_en:
      "RU’YA AMMAN field crews launched an enhanced daily cleaning plan across vital corridors with 18 modern compactor vehicles and equipped teams.",
    body: `أطلقت منصة رؤية عمان اليوم مرحلة جديدة من خطة النظافة الشاملة في أحياء وسط المدينة، بهدف رفع كفاءة الجمع اليومي وتقليل أوقات الاستجابة للبلاغات الميدانية.\n\nشملت الخطة توزيع ١٨ مركبة حديثة مزودة بأنظمة تتبع ذكية، إلى جانب زيادة عدد الحاويات الصديقة للبيئة في الأسواق والممرات التجارية.\n\nكما تتيح المنصة الآن للمواطنين متابعة مستجدات الأعمال الميدانية ورفع الملاحظات والشكاوى مباشرة مع إرفاق الصور والموقع الجغرافي لضمان سرعة المعالجة.`,
    body_en: `RU’YA AMMAN launched a new phase of its comprehensive cleaning plan in downtown districts, aimed at boosting daily collection efficiency and reducing field response times.\n\nThe plan includes deploying 18 modern vehicles equipped with smart tracking systems, alongside expanding eco-friendly waste bins in commercial corridors.\n\nCitizens can now follow field updates and submit feedback or complaints directly with photos and GPS coordinates for rapid resolution.`,
    cover_url:
      "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1200&q=80",
    category: "مبادرات",
    published: true,
    likes_count: 42,
    comments_count: 2,
    shares_count: 11,
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    created_at: "2026-11-22T12:30:00Z",
    published_at: "2026-11-22T12:30:00Z",
    title: "إنجاز فرز وتدوير أكثر من ٣٤٠ طناً من النفايات خلال الأسبوع الماضي",
    title_en: "Over 340 Tonnes of Waste Sorted and Recycled Last Week",
    slug: "weekly-recycling-milestone-340-tonnes",
    summary:
      "سجلت محطات الفرز والتحويل التابعة للمؤسسة ارتفاعاً بنسبة ٢٢٪ في كميات المواد القابلة لإعادة التدوير بفضل تعاون المواطنين والتزام الفرق الميدانية.",
    summary_en:
      "Sorting and transfer facilities recorded a 22% increase in recyclable materials thanks to citizen cooperation and field crew dedication.",
    body: `حققت فرق العمليات في رؤية عمان رقماً قياسياً جديداً خلال الأسبوع الماضي بفرز وتدوير ٣٤٠ طناً من النفايات الورقية والبلاستيكية والمعدنية.\n\nيعكس هذا الإنجاز نجاح مسارات الجمع المخصصة وتفاعل السكان مع نقاط الفرز الذكية المنتشرة في الأحياء السكنية.\n\nنستمر في توسيع برامج التوعية المجتمعية وتطوير البنية التحتية للمرافق البيئية لتحقيق مدن أكثر استدامة ونظافة.`,
    body_en: `RU’YA AMMAN operations teams achieved a new weekly milestone by sorting and recycling 340 tonnes of paper, plastic, and metal waste.\n\nThis achievement reflects the success of dedicated collection routes and community engagement with smart sorting points across residential neighborhoods.\n\nWe continue expanding community awareness programs and upgrading environmental facility infrastructure for cleaner, more sustainable cities.`,
    cover_url:
      "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=1200&q=80",
    category: "إنجازات",
    published: true,
    likes_count: 67,
    comments_count: 1,
    shares_count: 19,
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    created_at: "2026-11-18T08:15:00Z",
    published_at: "2026-11-18T08:15:00Z",
    title: "تشغيل مسارات الوردية الليلية في المناطق التجارية لتقليل الازدحام",
    title_en: "Activating Night-Shift Routes in Commercial Zones to Ease Traffic",
    slug: "night-shift-commercial-routes",
    summary:
      "بدأت كوادرنا تطبيق جدول الورديات الليلية لجمع النفايات في الشوارع التجارية الرئيسية بين الساعة ١١ مساءً و٥ فجراً لضمان انسيابية المرور صباحاً.",
    summary_en:
      "Crews began operating night-shift waste collection schedules in major commercial streets between 11 PM and 5 AM to ensure smooth morning traffic.",
    body: `استجابةً لمقترحات أصحاب المحال التجارية وسكان المناطق الحيوية، تم تفعيل مسارات الوردية الليلية لمركبات الجمع في أكثر من ١٢ شارعاً رئيسياً.\n\nيساعد هذا التعديل على إبقاء الشوارع نظيفة تماماً قبل بدء ساعات الذروة الصباحية، ويقلل من التداخل المروري أثناء أوقات العمل.\n\nيمكنكم مشاركة آرائكم ومقترحاتكم حول مواعيد الجمع في أحيائكم عبر زر الشكاوى والاقتراحات في أعلى الصفحة.`,
    body_en: `In response to suggestions from business owners and residents, night-shift collection routes are now active across more than 12 major commercial streets.\n\nThis adjustment keeps streets spotless before morning rush hours and reduces traffic congestion during business hours.\n\nShare your feedback and suggestions about collection schedules in your neighborhood using the complaints and suggestions button above.`,
    cover_url:
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80",
    category: "أسطول",
    published: true,
    likes_count: 29,
    comments_count: 0,
    shares_count: 6,
  },
];

export const SAMPLE_COMMENTS: Record<string, NewsComment[]> = {
  "11111111-1111-4111-8111-111111111101": [
    {
      id: "c1",
      created_at: "2026-11-25T11:20:00Z",
      post_id: "11111111-1111-4111-8111-111111111101",
      user_id: "sample-user-1",
      author_name: "أحمد العلي",
      parent_id: null,
      body: "جهود مشكورة! لاحظنا تحسناً كبيراً في نظافة شارع الرينبو ووسط البلد هذا الأسبوع.",
    },
    {
      id: "c2",
      created_at: "2026-11-25T14:05:00Z",
      post_id: "11111111-1111-4111-8111-111111111101",
      user_id: "sample-user-2",
      author_name: "سارة حداد",
      parent_id: null,
      body: "مبادرة ممتازة، نتمنى تعميم الحاويات الجديدة على كافة الأحياء الفرعية أيضاً.",
    },
  ],
  "11111111-1111-4111-8111-111111111102": [
    {
      id: "c3",
      created_at: "2026-11-22T15:10:00Z",
      post_id: "11111111-1111-4111-8111-111111111102",
      user_id: "sample-user-3",
      author_name: "خالد منصور",
      parent_id: null,
      body: "إنجاز رائع يعطي دافعاً للجميع للالتزام بفرز النفايات.",
    },
  ],
};
