-- Spusť po part4.sql
create table public.news (
  id int generated always as identity primary key,
  category text not null check (category in ('PS99 aktualizace','Herní předměty','Eventy','Oznámení','Komunita')),
  title text not null check (length(title) between 3 and 120),
  body text not null check (length(body) <= 5000),
  created_at timestamptz not null default now()
);
alter table public.news enable row level security;
create policy "novinky jsou verejne" on public.news for select using (true);
revoke insert, update, delete on public.news from anon, authenticated;
insert into public.news (category, title, body) values
('Oznámení','Spouštíme PetNova','Vítej! Vytvoř si účet a začni sbírat.'),
('Eventy','Denní odměny běží','Vybírej je každý den a drž si streak.'),
('Komunita','Přidej se na Discord','Ukaž ostatním svou kolekci.');

create function public.leaderboard(kind text) returns table (username text, score bigint)
language sql stable security definer set search_path = '' as $$
  select p.username, x.score from (
    select id as uid, xp::bigint as score from public.profiles where kind = 'users'
    union all select user_id, count(*) from public.user_pets where owned and kind = 'collectors' group by user_id
    union all select user_id, count(*) from public.user_items u where u.kind = 'badge' and leaderboard.kind = 'achievements' group by user_id
    union all select user_id, sum(xp) from public.activities
      where leaderboard.kind in ('weekly','monthly')
        and created_at >= date_trunc(case leaderboard.kind when 'weekly' then 'week' else 'month' end, now(), 'Europe/Prague')
      group by user_id
  ) x join public.profiles p on p.id = x.uid
  order by x.score desc, p.username limit 50
$$;

create function public.platform_stats() returns table (users bigint, pets bigint, badges bigint)
language sql stable security definer set search_path = '' as $$
  select (select count(*) from public.profiles), (select count(*) from public.pets),
         (select count(*) from public.user_items where kind = 'badge')
$$;
grant execute on function public.leaderboard, public.platform_stats to anon, authenticated;
