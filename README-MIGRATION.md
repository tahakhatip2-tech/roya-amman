# README — ترحيل رؤية عمان إلى Next.js

هذا الملف يوثّق حالة الترحيل من تطبيق TanStack Start/Vite الحالي إلى تطبيق Next.js 16 (App Router) داخل المستودع نفسه، مع إبقاء التطبيق القديم قابلاً للتشغيل حتى اكتمال التحقق.

- الفرع: `feat/nextjs-migration`
- نقطة الأساس: وسم `tanstack-baseline` على الالتزام `d6c682b`
- التطبيقان يعملان بالتوازي: `npm run dev` (Vite القديم) و `npm run dev:next` (Next.js على المنفذ 3000)

## ما تم إنجازه

### 1) البنية والمسارات

- [x] تهيئة Next.js 16.5.1 مع App Router وTurbopack و`next.config.ts` و`tsconfig.next.json`.
- [x] مسارات Next المكافئة:

  | المسار | النوع | الوصف |
  | --- | --- | --- |
  | `/` | ديناميكي | لوحة العمليات العامة (بيانات تجريبية) |
  | `/[module]` | ديناميكي | أقسام: dashboard, employees, cities, zones, fleet, facilities, routes, operations, attendance, reports, notifications, settings |
  | `/manage` | ديناميكي ومحمي | إدارة الشركة وإنشاء مساحة العمل |
  | `/worker` | ديناميكي ومحمي | شاشة الموظف والحضور |
  | `/account` | ديناميكي ومحمي | حساب المواطن وشكاويه |
  | `/news` | ديناميكي | بوابة الأخبار العامة |
  | `/news/[postId]` | ديناميكي | تفاصيل منشور وتعليقات |
  | `/auth` | صفحة | تسجيل الدخول/إنشاء الحساب |
  | `/auth/callback` | Route Handler | تبادل رمز OAuth/OTP |
  | `/reset-password` | صفحة | إعادة تعيين كلمة المرور |

- [x] `force-dynamic` للمسارات المرتبطة بقاعدة البيانات، وإزالة `loading.tsx` الجذري لتجنب مشكلة 404 اللينة، واستخدام `notFound()`.
- [x] `proxy.ts` (Next 16) لتحديث الجلسة وحماية `/account` و`/manage` و`/worker`.

### 2) المصادقة والجلسات

- [x] `@supabase/ssr` لجلسات الكوكيز على الخادم والمتصفح (`server.ts` / `browser.ts`).
- [x] دعم المفتاح السري الجديد `sb_secret_` في عمليات الإدارة فقط، مع `server-only` ورفض استخدام مفتاح عام مكانه.
- [x] حماية المسارات: إعادة توجيه غير المسجلين إلى `/auth?next=...`، وتحويل المسجلين من `/auth` إلى `/account`.
- [x] Route Handler لـ `/auth/callback` مع قائمة مسارات رجوع مسموحة فقط (منع Open Redirect).
- [x] إصلاح الحفاظ على كوكيز الجلسة المُحدّثة أثناء إعادات توجيه الـ middleware.
- [x] صفحة إعادة تعيين كلمة المرور وصفحة تسجيل الدخول بالعربية/الإنجليزية.

### 3) قاعدة البيانات (Supabase)

- [x] مشروع Supabase جديد: `jjycovieufpjvglhuphl` (المشروع القديم ملغى).
- [x] تطبيق الهجرات `supabase/migrations/0000` حتى `0005` على قاعدة البيانات عن بُعد.
- [x] 21 جدولاً في المخطط `public`، وجميعها مفعّل عليها RLS (تم التحقق مباشرة من قاعدة البيانات).
- [x] سياسات القراءة المجهولة (anon) محصورة في مساحة العمل الموسومة `is_demo` فقط.
- [x] الأخبار العامة: قراءة المنشورات `published` فقط، والتعليقات مرتبطة بمنشور منشور.
- [x] تخزين خاص: `attendance-photos` و`complaints-media` (bucket غير عام).
- [x] دوال `SECURITY DEFINER` مع `search_path` آمن (منها `create_workspace`، `can_manage`، `attendance_tracking_state`، `record_employee_location`).
- [x] بيانات تجريبية: مساحة عمل تجريبية واحدة، 8 موظفين، 3 مدن، 4 مناطق، 6 مركبات، مساران، منشأتان، 6 عمليات نفايات، 3 تنبيهات، 3 منشورات أخبار.
- [x] إعادة توليد `src/integrations/supabase/types.ts` من قاعدة البيانات الفعلية.

### 4) طبقة البيانات والإجراءات (Server)

- [x] `src/features/operations`: جلب بيانات المنصة العامة والشركة، الحضور، عمليات CRUD، حل التنبيهات، إنشاء مساحة عمل، تعيين حسابات.
- [x] `src/features/news`: قائمة المنشورات وتفاصيلها، الإعجاب، التعليقات، المشاركة، مع بديل تجريبي عند غياب الجدول.
- [x] `src/features/complaints`: شكاوى المواطن، رفع الصور إلى التخزين الخاص، التحقق الجغرافي.
- [x] Server Actions مع تحقق Zod، وإعادة تحقق/تحديث (`revalidatePath` + `router.refresh()`).
- [x] استبعاد مفتاح `Bearer` للمفاتيح الحديثة غير الشفافة (`sb_publishable_` / `sb_secret_`) في طبقة fetch.

### 5) الواجهات

- [x] `src/components/platform-next`: الهيكل، الشريط الجانبي، لوحة التحكم، الخريطة (Leaflet محمّلة كسولاً)، الجداول والنماذج، الحضور بالكاميرا وGPS، الإعدادات، إدارة الحسابات، صفحات الأقسام.
- [x] `src/components/news-next`: بوابة الأخبار، بطاقات المنشورات، صفحة التفاصيل، فلاتر البحث والتصنيف، حساب المواطن.
- [x] `src/components/complaints-next`: نموذج الشكوى/الاقتراح، منتقي الصور (حتى 4)، منتقي الموقع GPS.
- [x] دعم العربية RTL والإنجليزية، الوضع الليلي، تنبيهات Sonner، تصدير CSV، رسوم Recharts.
- [x] تنبيه واضح للبيانات التجريبية، وفصل واجهات الشركة عن الصفحات العامة.

### 6) الجودة والاختبارات

- [x] `npx tsc --noEmit` و`npx tsc -p tsconfig.next.json --noEmit`: بدون أخطاء.
- [x] `npx next build`: ناجح (كل المسارات الديناميكية المطلوبة).
- [x] `npm run build` (Vite للقديم): ناجح، والتطبيق القديم ما زال قابلاً للتشغيل.
- [x] `npm run test`: 24 اختباراً في 6 ملفات، كلها ناجحة (تحقق الحضور/النطاق/الأوزان/الشكاوى/الأخبار/التوجيه/مفاتيح Supabase الحديثة).
- [x] ESLint على الملفات الجديدة فقط: 0 أخطاء (تحذيرات `react-refresh` مقبولة).
- [x] تحقق زمن التشغيل المتاح دون قاعدة بيانات: `/auth` يعيد 200، ومسار وحدة غير صالح يعيد 404.

### 7) الالتزامات (Commits)

```
c232725 docs(db): reconstruct news/complaints schema and record Phase 0 backend status
35d3995 feat(next): scaffold Next.js 16 app alongside TanStack baseline
4f51b3b feat(auth): add Supabase SSR cookie sessions and protected routes
5b8eaed feat(routes): add public module, news and error routes
c7ac92b feat(db): provision new Supabase project and regenerate types
1a43596 feat(data): port operations, news and complaints server layer
eacb664 feat(ui): port public platform shell, dashboard, records and attendance
9acd847 feat(ui): port news portal, complaint flow and account page
696319b test(domain): cover attendance, records, complaints and news validation
de1c5c1 fix(auth): preserve refreshed session cookies across middleware redirects
4db6dbb chore(agents): record next dev agent rules block
7197668 feat(auth): support new Supabase secret key and guard public key usage
```

## ما لم يتم إنجازه بعد

### أ) البيئة (بانتظار إضافة القيم)

- [ ] تم إنشاء مشروع Supabase الجديد واستلام إعداداته، ولم تُضف قيمه إلى `.env` بعد (سيضيفها صاحب المشروع).
- [ ] إضافة `NEXT_PUBLIC_SUPABASE_URL` و`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` و`SUPABASE_SECRET_KEY` في `.env` (الملف غير متتبع في Git)، ثم إعادة تشغيل الخادم.
- [ ] ضبط Auth URL Configuration في لوحة Supabase: Site URL = `http://localhost:3000`، وRedirect = `http://localhost:3000/auth/callback`.
- ملاحظة: `SUPABASE_SECRET_KEY` هو المفتاح السري الجديد (`sb_secret_`) ويُقرأ على الخادم فقط؛ `SUPABASE_SERVICE_ROLE_KEY` مدعوم كبديل قديم.
- ملاحظة: `SUPABASE_SECRET_KEY` لازمة خصوصاً لتعيين حساب موظف عبر `assignAccount` (استخدام Admin API للبحث عن المستخدم بالبريد).
- ملاحظة: الكود يرفض تشغيل العميل العام إذا وُضع مفتاح `sb_secret_` في متغير `NEXT_PUBLIC_*`.

### ب) الاختبارات الحية والمتكاملة

- [ ] اختبار E2E حي بالأدوار: زائر، موظف، مدير، مالك.
- [ ] التحقق من عزل المستأجرين بين الشركات، وسياسات RLS عبر جلسات حقيقية.
- [ ] التحقق من تدفق تسجيل الدخول/OTP/إعادة التعيين على قاعدة البيانات الحقيقية.
- [ ] التحقق المرئي من الخريطة والرسوم ولوحة التحكم والحضور بالكاميرا وGPS.
- [ ] إعداد Playwright وتشغيله (لم يُثبّت بعد).
- [ ] اختبارات pgTAP: غير قابلة للتشغيل حالياً لعدم وجود Docker، وتم بدلاً منها تدقيق SQL مباشر على قاعدة البيانات.

### ج) إزالة الترحيل القديم

- [ ] حذف/تنظيف تطبيق TanStack Start القديم (`src/routes`، `src/components/platform`، `src/components/news`، `src/components/complaints`، `src/features/*/queries.ts`، `src/features/*/*.functions.ts`، إعدادات Vite/Drizzle) بعد اكتمال التحقق من التكافؤ.
- [ ] تنظيف الاعتماديات المختلطة في `package.json` (Next + TanStack/Vite) وإزالة السكربتات القديمة عند الانتهاء.
- [ ] إصلاح أساس Prettier/ESLint العام (أخطاء موجودة مسبقاً بالجملة) أو إبقاء الفحص على النطاق الجديد فقط.

### د) وظائف مؤجلة أو خارج النطاق

- [ ] تتبع GPS في الخلفية عبر تطبيق Capacitor ونشر أندرويد (مسار عمل مستقل، 8–12 يوم تطوير تقديرياً).
- [ ] التحقق من الحضور بالكاميرا على جهاز محمول فعلي بعد توفر المفاتيح.
- [ ] وظائف المراحل اللاحقة من `roadmap.md`: الورديات والجداول، الرواتب، الجسور والميزان، الوقود والصيانة، الرحلات، التقارير المتقدمة، الوقت الحقيقي وGeofencing المضلع، الإشعارات الفورية.
- [ ] إدارة تحرير الأخبار من لوحة الشركة (التطبيق الحالي يقرأ الأخبار المزروعة ويتيح التفاعل فقط).
- [ ] النشر إلى بيئة إنتاج وإعداد متغيرات البيئة والمراقبة.
- [ ] إزالة ملف `tsconfig.next.tsbuildinfo` من شجرة العمل النهائية (متجاهل حالياً عبر `*.tsbuildinfo`).

## التشغيل محلياً

### المتطلبات

- Node.js 20+
- npm (المشروع يستخدم `package-lock.json`)

### متغيرات البيئة

أنشئ `.env` (غير متتبع) بالقيم التالية:

| المتغير | الاستخدام |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | رابط مشروع Supabase (المتصفح والخادم) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | المفتاح العام الحديث `sb_publishable_` للمتصفح |
| `SUPABASE_SECRET_KEY` | مفتاح الخادم السري الحديث `sb_secret_` لعمليات الإدارة فقط |
| `SUPABASE_SERVICE_ROLE_KEY` | بديل قديم (JWT `service_role`) يُستخدم فقط إن لم يوجد `SUPABASE_SECRET_KEY` |
| `SUPABASE_URL` / `SUPABASE_PUBLISHABLE_KEY` | بدائل خادمية اختيارية إن لم تتوفر متغيرات `NEXT_PUBLIC_*` |
| `SUPABASE_DB_URL` | اتصال الهجرات وفحص قاعدة البيانات (لا يُستخدم في التطبيق وقت التشغيل) |
| `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY` | لتطبيق TanStack/Vite القديم فقط أثناء المقارنة |

### الأوامر

```sh
npm install

npm run dev:next    # Next.js على http://localhost:3000
npm run dev         # تطبيق Vite/TanStack القديم للمقارنة
npm run build:next  # بناء Next
npm run build       # بناء Vite القديم
npm run test        # اختبارات Vitest
```

## الملفات الأساسية

- `app/`: مسارات Next.js وواجهات الصفحات.
- `src/components/platform-next/`: مكونات المنصة المنقولة.
- `src/components/news-next/` و`src/components/complaints-next/`: بوابة الأخبار والشكاوى.
- `src/features/{operations,news,complaints}/`: المجال، جلب البيانات، Server Actions.
- `src/lib/supabase/`: إنشاء العملاء، الجلسات، middleware، طبقة fetch، والتحقق من البيئة.
- `src/integrations/supabase/types.ts`: الأنواع المولدة من قاعدة البيانات.
- `supabase/migrations/`: مخطط قاعدة البيانات والبذور التجريبية والتخزين.
- `proxy.ts` و`tsconfig.next.json` و`next.config.ts`: إعداد Next.js.

## الخطوة التالية

1. إضافة `NEXT_PUBLIC_SUPABASE_URL` و`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` و`SUPABASE_SECRET_KEY` إلى `.env` وضبط Auth URL (القسم أعلاه).
2. إعادة تشغيل `npm run dev:next`.
3. تنفيذ تحقق حي شامل: تسجيل الدخول، إنشاء شركة، CRUD، الحضور، الشكاوى، الإعجاب والتعليق، عزل المستأجرين.
4. إعداد Playwright وتغطية المسارات والأدوار، ثم بدء إزالة تطبيق TanStack القديم.
