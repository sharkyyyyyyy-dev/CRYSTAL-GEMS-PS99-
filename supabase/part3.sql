-- Spusť po schema.sql
create table public.pets (
  id int generated always as identity primary key,
  name text not null unique,
  icon text not null,
  rarity text not null check (rarity in ('Common','Rare','Exclusive','Huge','Titanic')),
  description text not null
);
create table public.user_pets (
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  pet_id int not null references public.pets on delete cascade,
  owned boolean not null default false,
  favorite boolean not null default false,
  primary key (user_id, pet_id)
);
alter table public.pets enable row level security;
alter table public.user_pets enable row level security;
create policy "katalog je verejny" on public.pets for select using (true);
revoke insert, update, delete on public.pets from anon, authenticated;
create policy "vlastni kolekce" on public.user_pets for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

insert into public.pets (name, icon, rarity, description) values
('Mechový králík','🐰','Common','Klidný parťák do začátku.'),
('Bublinová žába','🐸','Common','Skáče a nechává za sebou bubliny.'),
('Jiskrová liška','🦊','Rare','Ocas jí v noci svítí.'),
('Ledový tučňák','🐧','Rare','Nosí s sebou kousek zimy.'),
('Krystalová sova','🦉','Rare','Vidí i v té nejtemnější jeskyni.'),
('Neonový pes','🐶','Exclusive','Limitovaný eventový pes.'),
('Hvězdný jednorožec','🦄','Exclusive','Objeví se jen při zvláštních eventech.'),
('Mlhovinový kocour','🐱','Huge','Obří kocour z vesmírného prachu.'),
('Magmová želva','🐢','Huge','Krunýř má horký jako láva.'),
('Kometový drak','🐲','Titanic','Největší a nejvzácnější v katalogu.'),
('Hlubinná velryba','🐋','Titanic','Plave vzduchem, pomalu a majestátně.');
