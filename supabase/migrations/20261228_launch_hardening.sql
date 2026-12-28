-- طُبِّق على القاعدة الحية في 28 كانون الأول 2026 بموافقة صاحب المشروع. لا يحذف بيانات ولا يغيّر جدولًا قائمًا.
-- 1) الطالب يستطيع حذف نسخة سجل تعلمه من حسابه (السياسة موجودة، والمنحة ناقصة، فزر الحذف يفشل الآن).
grant delete on public.learning_state to authenticated;

-- 2) إخفاء هوية المصوّتين: يقرأ كل مستخدم صوته هو، ومجموع الأصوات يأتي من دالة لا تكشف الأسماء.
create or replace function public.vote_score(t text, tid bigint) returns bigint
language sql stable security definer set search_path = '' as $$
  select coalesce(sum(value), 0)::bigint from public.votes where target_type = t and target_id = tid;
$$;
revoke execute on function public.vote_score(text, bigint) from public;
grant execute on function public.vote_score(text, bigint) to anon, authenticated;
create or replace view public.questions_view with (security_invoker = true) as
select q.*, p.display_name as author_name, p.role as author_role, p.verified as author_verified,
  public.vote_score('q', q.id) as score,
  (select count(*) from public.answers a where a.question_id = q.id) as answers_count
from public.questions q join public.profiles p on p.id = q.author;
create or replace view public.answers_view with (security_invoker = true) as
select a.*, p.display_name as author_name, p.role as author_role, p.verified as author_verified,
  public.vote_score('a', a.id) as score
from public.answers a join public.profiles p on p.id = a.author;
drop policy if exists "votes read" on public.votes;
create policy "votes read own" on public.votes for select to authenticated using (user_id = (select auth.uid()));

-- 3) لا يصوّت أحد لنفسه.
drop policy if exists "votes insert" on public.votes;
create policy "votes insert" on public.votes for insert to authenticated with check (
  user_id = (select auth.uid())
  and not exists (select 1 from public.questions q where target_type = 'q' and q.id = target_id and q.author = (select auth.uid()))
  and not exists (select 1 from public.answers a where target_type = 'a' and a.id = target_id and a.author = (select auth.uid())));
-- والتعديل يخضع للشرط نفسه، فلا يُنقل صوت قائم إلى مشاركة صاحبه.
drop policy if exists "votes own update" on public.votes;
create policy "votes own update" on public.votes for update to authenticated using (user_id = (select auth.uid())) with check (
  user_id = (select auth.uid())
  and not exists (select 1 from public.questions q where target_type = 'q' and q.id = target_id and q.author = (select auth.uid()))
  and not exists (select 1 from public.answers a where target_type = 'a' and a.id = target_id and a.author = (select auth.uid())));

-- 4) تعديل المشاركة يقتصر على نصها، فلا يتغير تاريخها ولا مقررها ولا صاحبها.
revoke update on public.questions, public.answers from authenticated;
grant update (title, body, accepted_answer) on public.questions to authenticated;
grant update (body) on public.answers to authenticated;

-- 5) صلاحيات لا تحتاجها الواجهة.
revoke truncate, references, trigger on all tables in schema public from anon, authenticated;
