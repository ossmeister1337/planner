-- Tripline – username-only accounts (no email).
-- Users sign up with a username + password. Supabase Auth still needs an email,
-- so the app uses an internal, never-mailed address: <username>@users.tripline.local
-- This migration stores the username on the profile.

alter table public.profiles add column if not exists username text;

create unique index if not exists profiles_username_key on public.profiles (lower(username));

create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  v_username text := nullif(lower(coalesce(new.raw_user_meta_data ->> 'username', '')), '');
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    v_username,
    nullif(left(coalesce(new.raw_user_meta_data ->> 'display_name', v_username, ''), 80), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
