-- 0008_job_title_forms.sql
--
-- Every job title can describe its own extra fields (licence data for drivers,
-- syndicate data for engineers, ...). The definitions live in
-- job_titles.form_fields as a JSON array so the company can extend a title
-- without a code change. Employees store the collected values in
-- employees.details. The title also carries a colour and an icon key so the
-- registration dialog can theme itself per title.

alter table public.job_titles
  add column if not exists color text not null default '#16a34a',
  add column if not exists icon text not null default 'sparkles',
  add column if not exists form_fields jsonb not null default '[]'::jsonb;

alter table public.job_titles
  drop constraint if exists job_titles_color_format,
  drop constraint if exists job_titles_icon_length,
  drop constraint if exists job_titles_fields_array;

alter table public.job_titles
  add constraint job_titles_color_format check (color ~ '^#[0-9a-fA-F]{6}$'),
  add constraint job_titles_icon_length check (char_length(icon) between 1 and 40),
  add constraint job_titles_fields_array check (jsonb_typeof(form_fields) = 'array');

alter table public.employees
  add column if not exists details jsonb not null default '{}'::jsonb;

alter table public.employees
  drop constraint if exists employees_details_object;

alter table public.employees
  add constraint employees_details_object check (jsonb_typeof(details) = 'object');

-- Seed themes and field definitions for the default catalogue. Rows that
-- already have fields configured are never overwritten.
insert into public.job_titles (name, color, icon)
values ('مهندس', '#7c3aed', 'hardhat')
on conflict (name) do nothing;

update public.job_titles
set color = '#16a34a',
    icon = 'sparkles',
    form_fields = $json$[
  {"key":"uniform_size","label_ar":"مقاس الزي","label_en":"Uniform size","type":"select","required":false,"options":["S","M","L","XL","XXL"]}
]$json$::jsonb
where name in ('عامل نظافة', 'عامل') and form_fields = '[]'::jsonb;

update public.job_titles
set color = '#2563eb',
    icon = 'car',
    form_fields = $json$[
  {"key":"license_number","label_ar":"رقم رخصة القيادة","label_en":"Driving licence number","type":"text","required":true,"placeholder_ar":"مثال: 1234567890"},
  {"key":"license_category","label_ar":"فئة الرخصة","label_en":"Licence category","type":"select","required":true,"options":["خصوصي","عمومي","شاحنة","معدات ثقيلة"]},
  {"key":"license_expiry","label_ar":"تاريخ انتهاء الرخصة","label_en":"Licence expiry","type":"date","required":true}
]$json$::jsonb
where name = 'سائق' and form_fields = '[]'::jsonb;

update public.job_titles
set color = '#7c3aed',
    icon = 'hardhat',
    form_fields = $json$[
  {"key":"specialization","label_ar":"التخصص الهندسي","label_en":"Engineering specialization","type":"select","required":true,"options":["مدني","بيئي","ميكانيكي","كهربائي","صناعي"]},
  {"key":"syndicate_number","label_ar":"رقم نقابة المهندسين","label_en":"Engineers syndicate number","type":"text","required":true},
  {"key":"graduation_year","label_ar":"سنة التخرج","label_en":"Graduation year","type":"number","required":false}
]$json$::jsonb
where name in ('مهندس', 'مهندسة عمليات') and form_fields = '[]'::jsonb;

update public.job_titles
set color = '#0891b2',
    icon = 'clipboard',
    form_fields = $json$[
  {"key":"permit_number","label_ar":"رقم تصريح المشرف","label_en":"Supervisor permit number","type":"text","required":false},
  {"key":"supervision_area","label_ar":"منطقة الإشراف","label_en":"Supervision area","type":"text","required":false}
]$json$::jsonb
where name in ('مشرف', 'مشرف ميداني') and form_fields = '[]'::jsonb;

update public.job_titles
set color = '#ea580c',
    icon = 'building',
    form_fields = $json$[
  {"key":"department","label_ar":"القسم","label_en":"Department","type":"select","required":true,"options":["العمليات","الصيانة","الموارد البشرية","المالية","الجودة"]},
  {"key":"experience_years","label_ar":"سنوات الخبرة","label_en":"Years of experience","type":"number","required":false}
]$json$::jsonb
where name = 'مدير قسم' and form_fields = '[]'::jsonb;

update public.job_titles
set color = '#0f172a',
    icon = 'shield'
where name = 'مدير عام' and form_fields = '[]'::jsonb;

update public.job_titles
set color = '#b45309',
    icon = 'wrench',
    form_fields = $json$[
  {"key":"specialty","label_ar":"التخصص الفني","label_en":"Technical specialty","type":"select","required":true,"options":["ميكانيكا","كهرباء","هيدروليك"]},
  {"key":"certificate","label_ar":"شهادة مهنية","label_en":"Professional certificate","type":"text","required":false}
]$json$::jsonb
where name = 'فني صيانة' and form_fields = '[]'::jsonb;

update public.job_titles
set color = '#dc2626',
    icon = 'shield',
    form_fields = $json$[
  {"key":"certification","label_ar":"شهادة الجودة","label_en":"Quality certification","type":"text","required":false},
  {"key":"inspection_area","label_ar":"نطاق التفتيش","label_en":"Inspection area","type":"text","required":false}
]$json$::jsonb
where name = 'مراقب جودة' and form_fields = '[]'::jsonb;
