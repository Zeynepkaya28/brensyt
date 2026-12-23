-- Brensyt: haftalık lig ve internetten düello.
-- Supabase panelinde SQL Editor'e yapıştırıp bir kez çalıştırın. Tekrar çalıştırmak güvenlidir.

-- ---------- Haftalık lig ----------
create table if not exists public.league_scores (
  user_id uuid not null references auth.users (id) on delete cascade,
  week date not null,
  name text not null check (char_length(name) <= 40),
  words integer not null default 0 check (words between 0 and 1000),
  updated_at timestamptz not null default now(),
  primary key (user_id, week)
);
alter table public.league_scores enable row level security;

drop policy if exists "league read" on public.league_scores;
create policy "league read" on public.league_scores for select to authenticated using (true);
drop policy if exists "league insert own" on public.league_scores;
create policy "league insert own" on public.league_scores for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "league update own" on public.league_scores;
create policy "league update own" on public.league_scores for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create index if not exists league_week_words on public.league_scores (week, words desc);

-- ---------- Düello ----------
-- Tabloya doğrudan erişim yoktur (RLS açık, kural yok); yalnızca aşağıdaki işlevler kullanılır.
create table if not exists public.duels (
  code text primary key,
  lang text not null,
  questions jsonb not null,
  host uuid not null references auth.users (id) on delete cascade,
  host_name text not null,
  host_score integer,
  guest uuid references auth.users (id) on delete set null,
  guest_name text,
  guest_score integer,
  created_at timestamptz not null default now()
);
alter table public.duels enable row level security;

create or replace function public.duel_view(d public.duels) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'code', d.code, 'lang', d.lang, 'questions', d.questions,
    'host_name', d.host_name, 'host_score', d.host_score,
    'guest_name', d.guest_name, 'guest_score', d.guest_score,
    'role', case when d.host = (select auth.uid()) then 'host' else 'guest' end);
$$;

create or replace function public.create_duel(p_lang text, p_name text, p_questions jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare d public.duels;
begin
  if auth.uid() is null then raise exception 'login_required'; end if;
  if jsonb_typeof(p_questions) <> 'array' or jsonb_array_length(p_questions) not between 1 and 10
     or octet_length(p_questions::text) > 6000 then raise exception 'bad_request'; end if;
  if (select count(*) from public.duels where host = auth.uid() and created_at > now() - interval '1 day') >= 30
  then raise exception 'limit'; end if;
  insert into public.duels (code, lang, questions, host, host_name)
  values (upper(substr(md5(gen_random_uuid()::text), 1, 8)), left(p_lang, 5), p_questions, auth.uid(), left(p_name, 16))
  returning * into d;
  return public.duel_view(d);
end $$;

-- Koda göre düelloyu getirir; boş koltuk varsa çağıran kişiyi rakip olarak oturtur.
create or replace function public.join_duel(p_code text, p_name text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare d public.duels;
begin
  if auth.uid() is null then raise exception 'login_required'; end if;
  update public.duels set guest = auth.uid(), guest_name = left(p_name, 16)
   where code = upper(p_code) and guest is null and host <> auth.uid() and created_at > now() - interval '7 days';
  select * into d from public.duels where code = upper(p_code);
  if not found or auth.uid() not in (d.host, coalesce(d.guest, d.host)) then raise exception 'not_found'; end if;
  return public.duel_view(d);
end $$;

-- Skor yalnızca bir kez yazılır.
create or replace function public.finish_duel(p_code text, p_score integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare d public.duels;
begin
  if auth.uid() is null then raise exception 'login_required'; end if;
  if p_score not between 0 and 200 then raise exception 'bad_request'; end if;
  update public.duels set host_score = p_score where code = upper(p_code) and host = auth.uid() and host_score is null;
  update public.duels set guest_score = p_score where code = upper(p_code) and guest = auth.uid() and guest_score is null;
  select * into d from public.duels where code = upper(p_code) and auth.uid() in (host, guest);
  if not found then raise exception 'not_found'; end if;
  return public.duel_view(d);
end $$;

revoke all on function public.duel_view(public.duels) from public, anon, authenticated;
revoke all on function public.create_duel(text, text, jsonb) from public, anon;
revoke all on function public.join_duel(text, text) from public, anon;
revoke all on function public.finish_duel(text, integer) from public, anon;
grant execute on function public.create_duel(text, text, jsonb) to authenticated;
grant execute on function public.join_duel(text, text) to authenticated;
grant execute on function public.finish_duel(text, integer) to authenticated;
