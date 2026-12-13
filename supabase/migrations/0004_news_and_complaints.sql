-- 0004_news_and_complaints.sql
--
-- STATUS: RECONSTRUCTED FROM APPLICATION CODE. NOT VERIFIED AGAINST THE LIVE DATABASE.
-- The live project (tmveqkgtrsuryrvtjllv) was unreachable at reconstruction time:
--   - tmveqkgtrsuryrvtjllv.supabase.co did not resolve (NXDOMAIN)
--   - the configured Lovable proxy returned HTTP 530
-- Reconcile this file with the recovered live DDL (tables, policies, triggers, grants)
-- before applying it to any existing project. Do not apply blindly to production.
--
-- Source of truth used for this reconstruction:
--   src/features/news/domain.ts            (NewsPost, NewsComment)
--   src/features/news/news.functions.ts    (queries, inserts, RPC name/arg)
--   src/features/complaints/domain.ts      (CitizenComplaint, CHECK values)
--   src/features/complaints/complaints.functions.ts
--
-- If applying to an empty project, seed the three demo posts from
-- src/features/news/domain.ts (SAMPLE_NEWS_POSTS) so the public portal is not empty.

begin;

-- ---------------------------------------------------------------------------
-- News
-- ---------------------------------------------------------------------------

create table if not exists public.news_posts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  title text not null,
  title_en text,
  slug text not null unique,
  summary text not null,
  summary_en text,
  body text not null,
  body_en text,
  cover_url text,
  category text not null,
  published boolean not null default false,
  published_at timestamptz not null default now(),
  likes_count integer not null default 0 check (likes_count >= 0),
  comments_count integer not null default 0 check (comments_count >= 0),
  shares_count integer not null default 0 check (shares_count >= 0)
);

grant select on public.news_posts to anon, authenticated;
grant all on public.news_posts to service_role;
alter table public.news_posts enable row level security;

drop policy if exists news_posts_public_read on public.news_posts;
create policy news_posts_public_read on public.news_posts
  for select to anon, authenticated
  using (published);

create index if not exists news_posts_published_idx
  on public.news_posts (published, published_at desc);
create index if not exists news_posts_category_idx
  on public.news_posts (category);

create table if not exists public.news_comments (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  post_id uuid not null references public.news_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null,
  parent_id uuid references public.news_comments(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000)
);

grant select on public.news_comments to anon, authenticated;
grant insert, delete on public.news_comments to authenticated;
grant all on public.news_comments to service_role;
alter table public.news_comments enable row level security;

drop policy if exists news_comments_public_read on public.news_comments;
create policy news_comments_public_read on public.news_comments
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.news_posts p
      where p.id = news_comments.post_id and p.published
    )
  );

drop policy if exists news_comments_own_insert on public.news_comments;
create policy news_comments_own_insert on public.news_comments
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.news_posts p
      where p.id = news_comments.post_id and p.published
    )
  );

drop policy if exists news_comments_own_delete on public.news_comments;
create policy news_comments_own_delete on public.news_comments
  for delete to authenticated
  using (user_id = (select auth.uid()));

create index if not exists news_comments_post_idx
  on public.news_comments (post_id, created_at);
create index if not exists news_comments_user_idx
  on public.news_comments (user_id);

create table if not exists public.news_likes (
  post_id uuid not null references public.news_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

grant select, insert, delete on public.news_likes to authenticated;
grant all on public.news_likes to service_role;
alter table public.news_likes enable row level security;

drop policy if exists news_likes_own_read on public.news_likes;
create policy news_likes_own_read on public.news_likes
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists news_likes_own_insert on public.news_likes;
create policy news_likes_own_insert on public.news_likes
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.news_posts p
      where p.id = news_likes.post_id and p.published
    )
  );

drop policy if exists news_likes_own_delete on public.news_likes;
create policy news_likes_own_delete on public.news_likes
  for delete to authenticated
  using (user_id = (select auth.uid()));

create index if not exists news_likes_user_idx
  on public.news_likes (user_id);

-- Keep denormalised counters in sync (the UI never writes them directly).
create or replace function public.refresh_news_like_count()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  update public.news_posts p
     set likes_count = (
       select count(*) from public.news_likes l where l.post_id = p.id
     )
   where p.id = coalesce(new.post_id, old.post_id);
  return coalesce(new, old);
end;
$$;

revoke all on function public.refresh_news_like_count() from public, anon, authenticated;

drop trigger if exists news_like_count_ins on public.news_likes;
create trigger news_like_count_ins
  after insert on public.news_likes
  for each row execute function public.refresh_news_like_count();

drop trigger if exists news_like_count_del on public.news_likes;
create trigger news_like_count_del
  after delete on public.news_likes
  for each row execute function public.refresh_news_like_count();

create or replace function public.refresh_news_comment_count()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  update public.news_posts p
     set comments_count = (
       select count(*) from public.news_comments c where c.post_id = p.id
     )
   where p.id = coalesce(new.post_id, old.post_id);
  return coalesce(new, old);
end;
$$;

revoke all on function public.refresh_news_comment_count() from public, anon, authenticated;

drop trigger if exists news_comment_count_ins on public.news_comments;
create trigger news_comment_count_ins
  after insert on public.news_comments
  for each row execute function public.refresh_news_comment_count();

drop trigger if exists news_comment_count_del on public.news_comments;
create trigger news_comment_count_del
  after delete on public.news_comments
  for each row execute function public.refresh_news_comment_count();

-- Called by the public share button (news.functions.ts:241) with { target_post_id }.
create or replace function public.increment_news_share(target_post_id uuid)
returns void
language sql
security definer
set search_path = public, pg_temp
as $$
  update public.news_posts
     set shares_count = shares_count + 1
   where id = target_post_id and published;
$$;

revoke all on function public.increment_news_share(uuid) from public;
grant execute on function public.increment_news_share(uuid) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Citizen complaints
-- ---------------------------------------------------------------------------

create table if not exists public.citizen_complaints (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  workspace_id uuid not null references public.workspaces(id),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('complaint', 'suggestion')),
  category text not null,
  title text not null check (char_length(title) between 4 and 120),
  description text not null check (char_length(description) between 10 and 2000),
  photos text[] not null default '{}',
  latitude double precision check (latitude between -90 and 90),
  longitude double precision check (longitude between -180 and 180),
  accuracy_m double precision check (accuracy_m between 0 and 10000),
  status text not null default 'pending'
    check (status in ('pending', 'in_review', 'resolved', 'rejected')),
  admin_note text,
  resolved_at timestamptz
);

grant select, insert on public.citizen_complaints to authenticated;
grant all on public.citizen_complaints to service_role;
alter table public.citizen_complaints enable row level security;

drop policy if exists citizen_complaints_own_read on public.citizen_complaints;
create policy citizen_complaints_own_read on public.citizen_complaints
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or public.can_manage(workspace_id)
  );

drop policy if exists citizen_complaints_own_insert on public.citizen_complaints;
create policy citizen_complaints_own_insert on public.citizen_complaints
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create index if not exists citizen_complaints_user_idx
  on public.citizen_complaints (user_id, created_at desc);
create index if not exists citizen_complaints_workspace_idx
  on public.citizen_complaints (workspace_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Storage: private complaint photos (path is "<user_id>/<uuid>.<ext>")
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('complaints-media', 'complaints-media', false)
on conflict (id) do nothing;

drop policy if exists complaints_media_insert on storage.objects;
create policy complaints_media_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'complaints-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists complaints_media_read on storage.objects;
create policy complaints_media_read on storage.objects
  for select to authenticated
  using (
    bucket_id = 'complaints-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists complaints_media_delete on storage.objects;
create policy complaints_media_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'complaints-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

commit;
