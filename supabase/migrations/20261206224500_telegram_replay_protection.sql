begin;

create table public.telegram_auth_replays (
  fingerprint char(64) primary key check (fingerprint ~ '^[0-9a-f]{64}$'),
  telegram_user_id bigint not null check (telegram_user_id > 0),
  telegram_auth_date timestamptz not null,
  consumed_at timestamptz not null default now(),
  expires_at timestamptz not null,
  check (expires_at > consumed_at)
);

create index telegram_auth_replays_expiry_idx
  on public.telegram_auth_replays (expires_at);

alter table public.telegram_auth_replays enable row level security;

create or replace function public.consume_telegram_init_data(
  replay_fingerprint text,
  replay_telegram_user_id bigint,
  replay_auth_date timestamptz,
  replay_expires_at timestamptz
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  inserted_fingerprint char(64);
begin
  if replay_fingerprint !~ '^[0-9a-f]{64}$' then
    raise exception 'invalid replay fingerprint' using errcode = '22023';
  end if;

  if replay_telegram_user_id <= 0 then
    raise exception 'invalid Telegram user id' using errcode = '22023';
  end if;

  if replay_expires_at <= now() or replay_expires_at > now() + interval '24 hours' then
    raise exception 'invalid replay expiry' using errcode = '22023';
  end if;

  insert into public.telegram_auth_replays (
    fingerprint,
    telegram_user_id,
    telegram_auth_date,
    expires_at
  )
  values (
    replay_fingerprint,
    replay_telegram_user_id,
    replay_auth_date,
    replay_expires_at
  )
  on conflict (fingerprint) do nothing
  returning fingerprint into inserted_fingerprint;

  return inserted_fingerprint is not null;
end;
$$;

revoke all on table public.telegram_auth_replays from public, anon, authenticated;
revoke all on function public.consume_telegram_init_data(text, bigint, timestamptz, timestamptz)
  from public, anon, authenticated;
grant execute on function public.consume_telegram_init_data(text, bigint, timestamptz, timestamptz)
  to service_role;

create or replace function public.purge_expired_telegram_auth_replays(batch_size integer default 1000)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  deleted_count integer;
begin
  if batch_size < 1 or batch_size > 10000 then
    raise exception 'invalid purge batch size' using errcode = '22023';
  end if;

  with expired as (
    select replays.ctid
    from public.telegram_auth_replays as replays
    where replays.expires_at < now()
    order by replays.expires_at
    limit batch_size
  )
  delete from public.telegram_auth_replays as replays
  using expired
  where replays.ctid = expired.ctid;

  get diagnostics deleted_count = row_count;
  return deleted_count;
end;
$$;

revoke all on function public.purge_expired_telegram_auth_replays(integer)
  from public, anon, authenticated;
grant execute on function public.purge_expired_telegram_auth_replays(integer)
  to service_role;

commit;
