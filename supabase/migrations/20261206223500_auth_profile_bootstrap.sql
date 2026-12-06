begin;

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  generated_username text;
  requested_display_name text;
begin
  generated_username := 'user_' || left(replace(new.id::text, '-', ''), 24);
  requested_display_name := left(
    coalesce(nullif(btrim(new.raw_user_meta_data ->> 'display_name'), ''), 'Новый пользователь'),
    80
  );

  insert into public.profiles (id, username, display_name)
  values (new.id, generated_username, requested_display_name)
  on conflict (id) do nothing;

  insert into public.user_roles (profile_id, role)
  values (new.id, 'user')
  on conflict (profile_id, role) do nothing;

  return new;
end;
$$;

revoke all on function public.handle_new_auth_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

insert into public.profiles (id, username, display_name)
select
  users.id,
  'user_' || left(replace(users.id::text, '-', ''), 24),
  left(
    coalesce(nullif(btrim(users.raw_user_meta_data ->> 'display_name'), ''), 'Новый пользователь'),
    80
  )
from auth.users as users
on conflict (id) do nothing;

insert into public.user_roles (profile_id, role)
select users.id, 'user'
from auth.users as users
on conflict (profile_id, role) do nothing;

commit;
