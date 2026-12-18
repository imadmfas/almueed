-- منصة «المعيد» — قاعدة بيانات المنتدى
-- نفّذ هذا الملف مرة واحدة في SQL Editor داخل مشروع Supabase الجديد (almueed).

-- 1) الملفات الشخصية
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'طالب' check (char_length(display_name) between 2 and 40),
  role text not null default 'student' check (role in ('student','lecturer','admin')),
  verified boolean not null default false,
  created_at timestamptz not null default now()
);

-- ملف شخصي تلقائي لكل مستخدم جديد
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, 'طالب ' || upper(substr(replace(new.id::text,'-',''),1,4)))
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- دالة المشرف (تسبق المشغّل الذي يستعملها)
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- منع المستخدم من ترقية نفسه إلى أستاذ موثّق أو مشرف
create or replace function public.protect_profile_role() returns trigger
language plpgsql set search_path = public as $$
begin
  if (new.role is distinct from old.role or new.verified is distinct from old.verified)
     and coalesce(auth.role(),'') in ('authenticated','anon')
     and not public.is_admin() then
    raise exception 'لا يمكن تغيير الدور أو التوثيق من الواجهة';
  end if;
  return new;
end $$;
drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role before update on public.profiles
  for each row execute function public.protect_profile_role();

-- 2) الأسئلة والإجابات والتصويت
create table if not exists public.questions (
  id bigint generated always as identity primary key,
  author uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  course text not null check (char_length(course) between 1 and 60),
  title text not null check (char_length(title) between 8 and 160),
  body text not null check (char_length(body) between 10 and 6000),
  accepted_answer bigint,
  created_at timestamptz not null default now()
);
create table if not exists public.answers (
  id bigint generated always as identity primary key,
  question_id bigint not null references public.questions(id) on delete cascade,
  author uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 2 and 6000),
  created_at timestamptz not null default now()
);
create table if not exists public.votes (
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('q','a')),
  target_id bigint not null,
  value smallint not null check (value in (-1,1)),
  primary key (user_id, target_type, target_id)
);
create index if not exists questions_course_idx on public.questions(course, created_at desc);
create index if not exists answers_q_idx on public.answers(question_id);

-- 3) صلاحيات الصفوف (RLS)
alter table public.profiles enable row level security;
alter table public.questions enable row level security;
alter table public.answers enable row level security;
alter table public.votes enable row level security;

drop policy if exists "profiles read" on public.profiles;
create policy "profiles read" on public.profiles for select using (true);
drop policy if exists "profiles self update" on public.profiles;
create policy "profiles self update" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "questions read" on public.questions;
create policy "questions read" on public.questions for select using (true);
drop policy if exists "questions insert" on public.questions;
create policy "questions insert" on public.questions for insert with check (author = auth.uid());
drop policy if exists "questions own update" on public.questions;
create policy "questions own update" on public.questions for update using (author = auth.uid()) with check (author = auth.uid());
drop policy if exists "questions own delete" on public.questions;
create policy "questions own delete" on public.questions for delete using (author = auth.uid());

drop policy if exists "answers read" on public.answers;
create policy "answers read" on public.answers for select using (true);
drop policy if exists "answers insert" on public.answers;
create policy "answers insert" on public.answers for insert with check (author = auth.uid());
drop policy if exists "answers own update" on public.answers;
create policy "answers own update" on public.answers for update using (author = auth.uid()) with check (author = auth.uid());
drop policy if exists "answers own delete" on public.answers;
create policy "answers own delete" on public.answers for delete using (author = auth.uid());

drop policy if exists "votes read" on public.votes;
create policy "votes read" on public.votes for select using (true);
drop policy if exists "votes insert" on public.votes;
create policy "votes insert" on public.votes for insert with check (user_id = auth.uid());
drop policy if exists "votes own update" on public.votes;
create policy "votes own update" on public.votes for update using (user_id = auth.uid());
drop policy if exists "votes own delete" on public.votes;
create policy "votes own delete" on public.votes for delete using (user_id = auth.uid());

-- 4) عروض جاهزة للواجهة
create or replace view public.questions_view with (security_invoker = true) as
select q.*, p.display_name as author_name, p.role as author_role, p.verified as author_verified,
  coalesce((select sum(v.value) from public.votes v where v.target_type='q' and v.target_id=q.id),0) as score,
  (select count(*) from public.answers a where a.question_id=q.id) as answers_count
from public.questions q join public.profiles p on p.id = q.author;

create or replace view public.answers_view with (security_invoker = true) as
select a.*, p.display_name as author_name, p.role as author_role, p.verified as author_verified,
  coalesce((select sum(v.value) from public.votes v where v.target_type='a' and v.target_id=a.id),0) as score
from public.answers a join public.profiles p on p.id = a.author;

-- 5) صلاحيات الواجهة البرمجية (المشروع لا يمنحها تلقائيًا)
grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.questions, public.answers, public.votes to anon, authenticated;
grant update (display_name) on public.profiles to authenticated;
grant insert, update, delete on public.questions, public.answers, public.votes to authenticated;
grant usage on all sequences in schema public to authenticated;
grant select on public.questions_view, public.answers_view to anon, authenticated;

-- 6) دوال المشغّلات لا تُستدعى من الواجهة
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.protect_profile_role() from public, anon, authenticated;

-- 7) صلاحيات المشرف
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;
drop policy if exists "questions admin delete" on public.questions;
create policy "questions admin delete" on public.questions for delete using (public.is_admin());
drop policy if exists "answers admin delete" on public.answers;
create policy "answers admin delete" on public.answers for delete using (public.is_admin());

create or replace function public.admin_list_users()
returns table (id uuid, email text, display_name text, role text, verified boolean, created_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'للمشرف فقط'; end if;
  return query select p.id, u.email::text, p.display_name, p.role, p.verified, p.created_at
    from public.profiles p join auth.users u on u.id = p.id order by p.created_at desc;
end $$;
revoke execute on function public.admin_list_users() from public, anon;
grant execute on function public.admin_list_users() to authenticated;

create or replace function public.admin_set_lecturer(target uuid, make boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'للمشرف فقط'; end if;
  if target = auth.uid() then raise exception 'لا يغيّر المشرف دوره بنفسه'; end if;
  update public.profiles set role = case when make then 'lecturer' else 'student' end, verified = make
    where id = target and role <> 'admin';
end $$;
revoke execute on function public.admin_set_lecturer(uuid, boolean) from public, anon;
grant execute on function public.admin_set_lecturer(uuid, boolean) to authenticated;

-- تعيين المشرف (من SQL Editor فقط):
-- update public.profiles set role='admin', verified=true where id='<معرّف المستخدم>';

-- 8) رفع المحتوى ومراجعته (ملازم، مفردات، أسئلة)
create table if not exists public.submissions (
  id bigint generated always as identity primary key,
  uploader uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  dept text not null check (char_length(dept) between 1 and 60),
  course_title text not null check (char_length(course_title) between 2 and 160),
  stage smallint check (stage between 1 and 6),
  kind text not null check (kind in ('syllabus','lecture','questions','book','competitive','other')),
  note text check (char_length(note) <= 2000),
  file_path text not null,
  file_name text not null,
  file_size bigint,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);
alter table public.submissions enable row level security;
drop policy if exists "submissions insert own" on public.submissions;
create policy "submissions insert own" on public.submissions for insert to authenticated with check (uploader = auth.uid() and status = 'pending');
drop policy if exists "submissions read own or admin" on public.submissions;
create policy "submissions read own or admin" on public.submissions for select to authenticated using (uploader = auth.uid() or public.is_admin());
drop policy if exists "submissions admin update" on public.submissions;
create policy "submissions admin update" on public.submissions for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "submissions admin delete" on public.submissions;
create policy "submissions admin delete" on public.submissions for delete to authenticated using (public.is_admin() or (uploader = auth.uid() and status = 'pending'));
grant select, insert, update, delete on public.submissions to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('submissions','submissions', false, 26214400,
  array['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.ms-powerpoint','application/vnd.openxmlformats-officedocument.presentationml.presentation','image/jpeg','image/png','text/plain'])
on conflict (id) do update set file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "submissions upload own folder" on storage.objects;
create policy "submissions upload own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'submissions' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "submissions read own or admin" on storage.objects;
create policy "submissions read own or admin" on storage.objects for select to authenticated
  using (bucket_id = 'submissions' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
drop policy if exists "submissions admin delete" on storage.objects;
create policy "submissions admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'submissions' and public.is_admin());

-- ===== سجل التعلم وطلبات المناهج (2026-12-13) =====
create table if not exists public.learning_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  profile jsonb not null default '{}'::jsonb,
  progress jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.learning_state enable row level security;
create policy "own state read" on public.learning_state for select to authenticated using (user_id = (select auth.uid()));
create policy "own state insert" on public.learning_state for insert to authenticated with check (user_id = (select auth.uid()));
create policy "own state update" on public.learning_state for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
grant select, insert, update on public.learning_state to authenticated;

create table if not exists public.curriculum_requests (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  user_id uuid references auth.users(id) on delete set null default auth.uid(),
  university text not null check (char_length(university) between 2 and 200),
  college text check (char_length(college) <= 200),
  department text check (char_length(department) <= 200),
  stage text check (char_length(stage) <= 20),
  period text check (char_length(period) <= 40),
  course text check (char_length(course) <= 200),
  note text check (char_length(note) <= 1000),
  notify boolean not null default false,
  status text not null default 'new' check (status in ('new','exported','fulfilled','rejected'))
);
alter table public.curriculum_requests enable row level security;
create policy "anyone can request" on public.curriculum_requests for insert to anon, authenticated
  with check (status = 'new' and (user_id is null or user_id = (select auth.uid())));
create policy "admin reads requests" on public.curriculum_requests for select to authenticated using ((select public.is_admin()));
create policy "admin updates requests" on public.curriculum_requests for update to authenticated using ((select public.is_admin()));
grant insert on public.curriculum_requests to anon, authenticated;
grant select, update on public.curriculum_requests to authenticated;

-- حذف الطالب نسخته المحفوظة من سجل التعلم (حق حذف البيانات)
create policy "own state delete" on public.learning_state for delete to authenticated using (user_id = (select auth.uid()));
-- بلاغات المنتدى: الطالب يبلّغ عن سؤال أو إجابة، والمشرف وحده يقرأ البلاغات ويعالجها.
create table if not exists public.reports (
  id bigint generated always as identity primary key,
  target_type text not null check (target_type in ('q','a')),
  target_id bigint not null,
  question_id bigint not null references public.questions(id) on delete cascade,
  reason text not null check (reason in ('abuse','spam','wrong','privacy','other')),
  note text check (char_length(note) <= 500),
  reporter uuid not null default auth.uid() references auth.users(id) on delete cascade,
  status text not null default 'open' check (status in ('open','removed','dismissed')),
  created_at timestamptz not null default now(),
  handled_at timestamptz,
  unique (reporter, target_type, target_id)
);
create index if not exists reports_status_idx on public.reports (status, created_at desc);
create index if not exists reports_question_idx on public.reports (question_id);
alter table public.reports enable row level security;
drop policy if exists "reports insert own" on public.reports;
create policy "reports insert own" on public.reports for insert to authenticated
  with check (reporter = (select auth.uid()) and status = 'open');
drop policy if exists "reports admin read" on public.reports;
create policy "reports admin read" on public.reports for select to authenticated using (public.is_admin());
drop policy if exists "reports admin update" on public.reports;
create policy "reports admin update" on public.reports for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "reports admin delete" on public.reports;
create policy "reports admin delete" on public.reports for delete to authenticated using (public.is_admin());
grant select, insert, update, delete on public.reports to authenticated;
