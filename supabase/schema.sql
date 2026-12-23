-- Spusť celé v Supabase: SQL Editor
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  username text not null check (username ~ '^[A-Za-z0-9_]{3,20}$'),
  avatar_path text,
  xp int not null default 0 check (xp >= 0),
  coins int not null default 0 check (coins >= 0),
  role text not null default 'user' check (role in ('user','moderator','admin')),
  created_at timestamptz not null default now()
);
create unique index profiles_username_key on public.profiles (lower(username));

create table public.activities (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles on delete cascade,
  text text not null,
  xp int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.activities enable row level security;
create policy "profily jsou verejne" on public.profiles for select using (true);
create policy "uprava vlastniho profilu" on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id and (avatar_path is null or avatar_path like auth.uid()::text || '/%'));
create policy "vlastni historie" on public.activities for select using (auth.uid() = user_id);

-- Uživatel smí měnit jen jméno a avatar, nikdy XP, coiny ani roli
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (username, avatar_path) on public.profiles to authenticated;
revoke insert, update, delete on public.activities from anon, authenticated;

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, username, xp)
  values (new.id, new.raw_user_meta_data->>'username', 50);
  insert into public.activities (user_id, text, xp) values (new.id, 'Registrace', 50);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars','avatars', true, 1048576, array['image/png','image/jpeg','image/webp']);
create policy "avatar select" on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatar insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatar delete" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
