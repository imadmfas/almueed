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
