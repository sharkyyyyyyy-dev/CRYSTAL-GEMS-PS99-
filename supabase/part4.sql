-- Spusť po part3.sql
alter table public.profiles add column streak int not null default 0, add column last_daily date;
create table public.claims (user_id uuid references public.profiles on delete cascade, kind text, day date, primary key (user_id, kind, day));
create table public.user_items (user_id uuid references public.profiles on delete cascade, item text, kind text check (kind in ('badge','cosmetic')), primary key (user_id, item));
create table public.quiz (id int generated always as identity primary key, question text, options text[], answer int);
alter table public.claims enable row level security;
alter table public.user_items enable row level security;
alter table public.quiz enable row level security; -- bez policy: odpovědi nikdo nepřečte
create policy "vlastni claims" on public.claims for select using (auth.uid() = user_id);
create policy "vlastni predmety" on public.user_items for select using (auth.uid() = user_id);

insert into public.quiz (question, options, answer) values
('Která vzácnost je v katalogu PetNova nejvyšší?', array['Rare','Huge','Titanic'], 2),
('Co ti PetNova nikdy nebude chtít?', array['Heslo k Robloxu','Uživatelské jméno','E-mail'], 0),
('Někdo slibuje „zdvojení“ petů. Co je to?', array['Event','Podvod','Bonus'], 1);

-- Interní funkce: kontrola a jednorázový zápis, pak připsání odměny
create function public.award(k text, d date, label text, add_xp int, add_coins int) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Nejdřív se přihlas.'; end if;
  insert into public.claims values (auth.uid(), k, d) on conflict do nothing;
  if not found then raise exception 'Tuhle odměnu už máš vybranou.'; end if;
  update public.profiles set xp = xp + add_xp, coins = coins + add_coins where id = auth.uid();
  insert into public.activities (user_id, text, xp) values (auth.uid(), label, add_xp);
end $$;

create function public.today() returns date language sql stable set search_path = '' as
$$ select (now() at time zone 'Europe/Prague')::date $$;

create function public.claim_daily() returns text
language plpgsql security definer set search_path = '' as $$
declare s int; t date := public.today();
begin
  select case when last_daily = t - 1 then streak + 1 else 1 end into s from public.profiles where id = auth.uid() for update;
  perform public.award('daily', t, 'Denní odměna', 20 + 5 * least(s, 7), 10 * least(s, 7));
  update public.profiles set streak = s, last_daily = t where id = auth.uid();
  if s >= 3 then insert into public.user_items values (auth.uid(), '🎀 Mašle za 3 dny', 'cosmetic') on conflict do nothing; end if;
  if s >= 7 then insert into public.user_items values (auth.uid(), '🔥 Týdenní streak', 'badge') on conflict do nothing; end if;
  return 'Vybráno! Streak: ' || s;
end $$;

create function public.spin(wheel text) returns int
language plpgsql security definer set search_path = '' as $$
declare i int := floor(random() * 6);
begin
  if wheel = 'lucky' then
    perform public.award('lucky', public.today(), 'Lucky Wheel', (array[10,0,25,0,50,0])[i+1], (array[0,20,0,40,0,80])[i+1]);
  elsif wheel = 'cosmetic' then
    perform public.award('cosmetic', public.today(), 'Daily Spin', 5, 0);
    insert into public.user_items values (auth.uid(), (array['👑 Korunka','🕶️ Brýle','🌈 Duha','⭐ Hvězda','🎩 Klobouk','🦋 Motýl'])[i+1], 'cosmetic') on conflict do nothing;
  else raise exception 'Neznámé kolo.';
  end if;
  return i;
end $$;

create function public.get_quiz() returns table (id int, question text, options text[])
language sql security definer set search_path = '' as $$ select id, question, options from public.quiz order by id $$;

create function public.submit_quiz(answers jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  select count(*) into n from public.quiz q where answers->>(q.id::text) = q.answer::text;
  perform public.award('quiz', public.today(), 'Pet Quiz', n * 10, n * 5);
  return 'Správně: ' || n || '. Získáváš ' || n * 10 || ' XP.';
end $$;

create function public.claim_challenge(c text) returns text
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if c = 'collector' and (select count(*) from public.user_pets where user_id = u and owned) >= 5 then
    perform public.award(c, '2000-01-01', 'Achievement: Sběratel', 100, 100);
    insert into public.user_items values (u, '📚 Sběratel', 'badge') on conflict do nothing;
  elsif c = 'fan' and (select count(*) from public.user_pets where user_id = u and favorite) >= 3 then
    perform public.award(c, '2000-01-01', 'Achievement: Fanoušek', 50, 50);
    insert into public.user_items values (u, '💜 Fanoušek', 'badge') on conflict do nothing;
  elsif c = 'today' and (select count(*) from public.claims where user_id = u and day = public.today() and kind in ('daily','quiz')) = 2 then
    perform public.award(c, public.today(), 'Denní výzva', 20, 40);
  else raise exception 'Podmínka ještě není splněná.';
  end if;
  return 'Odměna připsána.';
end $$;

revoke execute on function public.award, public.claim_daily, public.spin, public.get_quiz, public.submit_quiz, public.claim_challenge from public, anon, authenticated;
grant execute on function public.claim_daily, public.spin, public.get_quiz, public.submit_quiz, public.claim_challenge to authenticated;
