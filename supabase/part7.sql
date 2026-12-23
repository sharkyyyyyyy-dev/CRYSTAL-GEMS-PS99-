-- Spusť po part6.sql
alter table public.profiles add column banned boolean not null default false;
create table public.reports (id int generated always as identity primary key,
  reporter uuid not null references public.profiles on delete cascade,
  target uuid not null references public.profiles on delete cascade,
  reason text not null check (length(reason) between 5 and 500),
  closed boolean not null default false, created_at timestamptz not null default now());
create table public.audit_log (id bigint generated always as identity primary key,
  actor uuid references public.profiles on delete set null, action text not null, created_at timestamptz not null default now());

create function public.has_role(roles text[]) returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.profiles where id = auth.uid() and role = any(roles) and not banned) $$;

alter table public.reports enable row level security;
alter table public.audit_log enable row level security;
revoke insert, update, delete on public.reports, public.audit_log from anon, authenticated;
create policy "reporty pro tym" on public.reports for select to authenticated using (public.has_role(array['moderator','admin']));
create policy "audit pro admina" on public.audit_log for select to authenticated using (public.has_role(array['admin']));

grant insert, delete on public.news to authenticated;
create policy "admin pridava" on public.news for insert to authenticated with check (public.has_role(array['admin']));
create policy "admin maze" on public.news for delete to authenticated using (public.has_role(array['admin']));
create function public.log_news() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.audit_log (actor, action) values (auth.uid(), tg_op || ' novinka: ' || coalesce(new.title, old.title));
  return null;
end $$;
create trigger news_audit after insert or delete on public.news for each row execute function public.log_news();

drop policy "uprava vlastniho profilu" on public.profiles;
create policy "uprava vlastniho profilu" on public.profiles for update using (auth.uid() = id)
  with check (auth.uid() = id and not banned and (avatar_path is null or avatar_path like auth.uid()::text || '/%'));

create or replace function public.award(k text, d date, label text, add_xp int, add_coins int) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or exists (select 1 from public.profiles where id = auth.uid() and banned) then
    raise exception 'Účet nemá k odměnám přístup.'; end if;
  insert into public.claims values (auth.uid(), k, d) on conflict do nothing;
  if not found then raise exception 'Tuhle odměnu už máš vybranou.'; end if;
  update public.profiles set xp = xp + add_xp, coins = coins + add_coins where id = auth.uid();
  insert into public.activities (user_id, text, xp) values (auth.uid(), label, add_xp);
end $$;

create function public.report_user(name text, reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare t uuid;
begin
  if auth.uid() is null then raise exception 'Nejdřív se přihlas.'; end if;
  perform 1 from public.profiles where id = auth.uid() and not banned for update;
  if not found then raise exception 'Účet je zablokovaný.'; end if;
  if (select count(*) from public.reports where reporter = auth.uid() and created_at > now() - interval '1 day') >= 5 then
    raise exception 'Denní limit hlášení je 5.'; end if;
  select id into t from public.profiles where lower(username) = lower(name);
  if t is null then raise exception 'Uživatel nenalezen.'; end if;
  insert into public.reports (reporter, target, reason) values (auth.uid(), t, reason);
end $$;

create function public.admin_action(act text, target text default null, val text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare p public.profiles;
begin
  if not public.has_role(array['moderator','admin']) then raise exception 'Nemáš oprávnění.'; end if;
  if act not in ('ban','unban','close') and not public.has_role(array['admin']) then raise exception 'Jen pro admina.'; end if;
  if act = 'close' then
    update public.reports set closed = true where id = val::int;
  else
    select * into p from public.profiles where id = target::uuid;
    if p.id is null or p.id = auth.uid() then raise exception 'Tenhle účet upravit nejde.'; end if;
    if p.role <> 'user' and not public.has_role(array['admin']) then raise exception 'Člena týmu může upravit jen admin.'; end if;
    if act in ('ban','unban') then update public.profiles set banned = (act = 'ban') where id = p.id;
    elsif act = 'role' then update public.profiles set role = val where id = p.id;
    elsif act = 'xp' then update public.profiles set xp = greatest(0, xp + val::int) where id = p.id;
    elsif act = 'coins' then update public.profiles set coins = greatest(0, coins + val::int) where id = p.id;
    elsif act = 'badge' then insert into public.user_items values (p.id, val, 'badge') on conflict do nothing;
    else raise exception 'Neznámá akce.';
    end if;
  end if;
  insert into public.audit_log (actor, action) values (auth.uid(), concat_ws(' ', act, p.username, val));
end $$;

create or replace function public.leaderboard(kind text) returns table (username text, score bigint)
language sql stable security definer set search_path = '' as $$
  select p.username, x.score from (
    select id as uid, xp::bigint as score from public.profiles where kind = 'users'
    union all select user_id, count(*) from public.user_pets where owned and kind = 'collectors' group by user_id
    union all select user_id, count(*) from public.user_items u where u.kind = 'badge' and leaderboard.kind = 'achievements' group by user_id
    union all select user_id, sum(xp) from public.activities
      where leaderboard.kind in ('weekly','monthly')
        and created_at >= date_trunc(case leaderboard.kind when 'weekly' then 'week' else 'month' end, now(), 'Europe/Prague')
      group by user_id
  ) x join public.profiles p on p.id = x.uid where not p.banned
  order by x.score desc, p.username limit 50
$$;

revoke execute on function public.report_user, public.admin_action, public.log_news from public, anon, authenticated;
grant execute on function public.report_user, public.admin_action to authenticated;

-- PRVNÍ ADMIN (po registraci odkomentuj, doplň jméno a spusť):
-- update public.profiles set role = 'admin' where username = 'TVOJE_JMENO';
