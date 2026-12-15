-- 0007_job_titles.sql
--
-- RU'YA AMMAN is a single-company operations platform, so job titles are a
-- shared catalogue rather than a per-workspace SaaS list. Employees reference a
-- title by id; the existing employees.job_title text column is kept in sync by
-- triggers so older screens and reports keep working. Titles are archived
-- (is_active = false) instead of deleted to preserve employee history.

create table if not exists public.job_titles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint job_titles_name_trimmed check (name = btrim(name)),
  constraint job_titles_name_length check (char_length(name) between 2 and 80),
  constraint job_titles_name_key unique (name)
);

-- Backfill any titles already stored as free text on employees.
insert into public.job_titles (name)
select distinct btrim(job_title)
from public.employees
where btrim(job_title) <> ''
on conflict (name) do nothing;

-- Default catalogue for the company.
insert into public.job_titles (name)
values
  ('عامل نظافة'),
  ('سائق'),
  ('مشرف'),
  ('مدير قسم'),
  ('مدير عام'),
  ('فني صيانة'),
  ('مراقب جودة')
on conflict (name) do nothing;

alter table public.employees
  add column if not exists job_title_id uuid references public.job_titles(id) on delete restrict;

create index if not exists employees_job_title_idx on public.employees(job_title_id);

update public.employees e
set job_title_id = jt.id
from public.job_titles jt
where e.job_title_id is null
  and jt.name = btrim(e.job_title);

grant select on public.job_titles to anon, authenticated;
grant insert, update, delete on public.job_titles to authenticated;
grant all on public.job_titles to service_role;
alter table public.job_titles enable row level security;

drop policy if exists job_titles_read on public.job_titles;
create policy job_titles_read on public.job_titles
  for select to anon, authenticated
  using (true);

drop policy if exists job_titles_write on public.job_titles;
create policy job_titles_write on public.job_titles
  for all to authenticated
  using (
    exists (
      select 1 from public.user_roles r
      where r.user_id = (select auth.uid()) and r.role in ('owner', 'manager')
    )
  )
  with check (
    exists (
      select 1 from public.user_roles r
      where r.user_id = (select auth.uid()) and r.role in ('owner', 'manager')
    )
  );

-- Employees always take the canonical title name from the catalogue.
create or replace function public.sync_employee_job_title()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  title_name text;
begin
  if new.job_title_id is not null then
    select name into title_name from public.job_titles where id = new.job_title_id;
    if title_name is null then
      raise exception 'Invalid job title';
    end if;
    new.job_title := title_name;
  end if;
  return new;
end;
$$;

drop trigger if exists employee_job_title_sync on public.employees;
create trigger employee_job_title_sync
  before insert or update of job_title_id on public.employees
  for each row execute function public.sync_employee_job_title();

-- Renaming a title propagates to every employee using it.
create or replace function public.sync_job_title_name()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.employees set job_title = new.name where job_title_id = new.id;
  return new;
end;
$$;

drop trigger if exists job_title_rename_sync on public.job_titles;
create trigger job_title_rename_sync
  after update of name on public.job_titles
  for each row when (old.name is distinct from new.name)
  execute function public.sync_job_title_name();
