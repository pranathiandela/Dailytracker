-- Run this once in Supabase: Dashboard -> SQL Editor -> New query -> Run.
-- Safe to run again.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 60),
  avatar text not null default '🙂' check (char_length(avatar) <= 8),
  theme text not null default 'green'
    check (theme in ('green','pink','black','blue','sand','lavender')),
  auto_save boolean not null default true,
  seeded boolean not null default false
);

create table if not exists public.habits (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null,
  name text not null check (char_length(name) between 1 and 200),
  position int not null default 0,
  start_week date not null,
  primary key (user_id, id)
);

create table if not exists public.weeks (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  week_start date not null check (extract(isodow from week_start) = 1),
  weekly_focus text not null default '',
  reward text not null default '',
  affirmation text not null default '',
  -- 7 arrays of tasks, Monday..Sunday
  tasks jsonb not null check (jsonb_typeof(tasks) = 'array' and jsonb_array_length(tasks) = 7),
  -- habit id -> 7 booleans
  habit_completion jsonb not null default '{}'::jsonb check (jsonb_typeof(habit_completion) = 'object'),
  primary key (user_id, week_start)
);

-- Row Level Security: every user can only see and change their own rows.
alter table public.profiles enable row level security;
alter table public.habits enable row level security;
alter table public.weeks enable row level security;

drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles for all to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
drop policy if exists "own habits" on public.habits;
create policy "own habits" on public.habits for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "own weeks" on public.weeks;
create policy "own weeks" on public.weeks for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

revoke all on public.profiles, public.habits, public.weeks from anon;
grant select, insert, update, delete on public.profiles, public.habits, public.weeks to authenticated;

-- Create a profile automatically for every new account.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'display_name', ''), 60))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

insert into public.profiles (id) select id from auth.users on conflict (id) do nothing;

-- Replaces all of the signed-in user's habits and weeks in ONE transaction
-- (used for first-time sample data, reset, start empty and import).
create or replace function public.replace_tracker_data(p_habits jsonb, p_weeks jsonb, p_only_if_new boolean)
returns void language plpgsql security invoker set search_path = '' as $$
declare was_seeded boolean;
begin
  select seeded into was_seeded from public.profiles where id = auth.uid() for update;
  if was_seeded is null then raise exception 'Profile not found'; end if;
  if p_only_if_new and was_seeded then return; end if;

  delete from public.habits where user_id = auth.uid();
  delete from public.weeks where user_id = auth.uid();

  insert into public.habits (user_id, id, name, position, start_week)
  select auth.uid(), h.id, h.name, h.position, h.start_week
  from jsonb_to_recordset(p_habits) as h(id text, name text, position int, start_week date);

  insert into public.weeks (user_id, week_start, weekly_focus, reward, affirmation, tasks, habit_completion)
  select auth.uid(), w.week_start, w.weekly_focus, w.reward, w.affirmation, w.tasks, w.habit_completion
  from jsonb_to_recordset(p_weeks) as w(week_start date, weekly_focus text, reward text,
    affirmation text, tasks jsonb, habit_completion jsonb);

  update public.profiles set seeded = true where id = auth.uid();
end $$;

revoke execute on function public.replace_tracker_data(jsonb, jsonb, boolean) from public, anon;
grant execute on function public.replace_tracker_data(jsonb, jsonb, boolean) to authenticated;
