begin;

create extension if not exists pgcrypto;
create extension if not exists citext;
create extension if not exists vector;

create type public.app_role as enum ('user', 'seller', 'moderator', 'admin', 'owner');
create type public.listing_status as enum (
  'draft', 'processing', 'pending_review', 'published', 'rejected', 'suspended', 'sold', 'archived'
);
create type public.moderation_decision as enum ('safe', 'review', 'rejected', 'error');
create type public.job_status as enum ('queued', 'running', 'succeeded', 'failed', 'dead_letter');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username citext not null unique check (username::text ~ '^[a-z0-9][a-z0-9._-]{2,29}$'),
  display_name text not null check (char_length(display_name) between 1 and 80),
  bio text check (char_length(bio) <= 500),
  city_id uuid,
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  role public.app_role not null,
  granted_by uuid references public.profiles(id),
  granted_at timestamptz not null default now(),
  primary key (profile_id, role)
);

create table public.external_identities (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  provider text not null check (provider in ('telegram')),
  provider_subject text not null,
  verified_at timestamptz not null,
  created_at timestamptz not null default now(),
  unique (provider, provider_subject),
  unique (profile_id, provider)
);

create table public.cities (
  id uuid primary key default gen_random_uuid(),
  slug citext not null unique,
  name_ru text not null unique,
  is_active boolean not null default true,
  sort_order integer not null default 1000
);

alter table public.profiles
  add constraint profiles_city_id_fkey foreign key (city_id) references public.cities(id);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.categories(id),
  slug citext not null unique,
  name_ru text not null,
  is_active boolean not null default true,
  sort_order integer not null default 1000
);

create table public.shops (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles(id) on delete cascade,
  slug citext not null unique check (slug::text ~ '^[a-z0-9][a-z0-9._-]{2,39}$'),
  name text not null check (char_length(name) between 1 and 80),
  description text check (char_length(description) <= 1000),
  city_id uuid references public.cities(id),
  is_active boolean not null default true,
  is_trusted boolean not null default false,
  trusted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id),
  shop_id uuid not null references public.shops(id),
  status public.listing_status not null default 'draft',
  published_revision_id uuid,
  sold_at timestamptz,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.listing_revisions (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  revision_number integer not null check (revision_number > 0),
  title text not null check (char_length(title) between 3 and 120),
  description text not null default '' check (char_length(description) <= 5000),
  category_id uuid not null references public.categories(id),
  brand text check (char_length(brand) <= 80),
  size_label text check (char_length(size_label) <= 40),
  condition text not null check (condition in ('new_with_tags', 'new_without_tags', 'excellent', 'good', 'fair')),
  color text check (char_length(color) <= 80),
  price_minor integer not null check (price_minor between 1 and 100000000),
  currency char(3) not null default 'BYN' check (currency = 'BYN'),
  city_id uuid not null references public.cities(id),
  delivery_methods text[] not null default '{}',
  moderation_decision public.moderation_decision,
  submitted_at timestamptz,
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  unique (listing_id, revision_number)
);

alter table public.listings
  add constraint listings_published_revision_id_fkey
  foreign key (published_revision_id) references public.listing_revisions(id);

create table public.listing_images (
  id uuid primary key default gen_random_uuid(),
  revision_id uuid not null references public.listing_revisions(id) on delete cascade,
  quarantine_path text not null,
  published_path text,
  file_sha256 char(64) not null check (file_sha256 ~ '^[0-9a-f]{64}$'),
  mime_type text not null,
  width integer not null check (width > 0),
  height integer not null check (height > 0),
  byte_size integer not null check (byte_size between 1 and 20971520),
  position smallint not null check (position between 0 and 9),
  created_at timestamptz not null default now(),
  unique (revision_id, position)
);

create table public.favorites (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (profile_id, listing_id)
);

create table public.follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  shop_id uuid not null references public.shops(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, shop_id)
);

create table public.moderation_jobs (
  id uuid primary key default gen_random_uuid(),
  revision_id uuid not null references public.listing_revisions(id) on delete cascade,
  status public.job_status not null default 'queued',
  attempt_count integer not null default 0 check (attempt_count >= 0),
  run_after timestamptz not null default now(),
  locked_at timestamptz,
  locked_by text,
  last_error_code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (revision_id)
);

create table public.moderation_results (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.moderation_jobs(id) on delete cascade,
  image_id uuid references public.listing_images(id) on delete cascade,
  provider text not null,
  provider_version text,
  decision public.moderation_decision not null,
  reason_code text not null,
  risk_payload jsonb not null default '{}',
  created_at timestamptz not null default now(),
  unique (job_id, image_id, provider)
);

create table public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id),
  action text not null,
  object_type text not null,
  object_id uuid,
  reason text,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create index listings_public_feed_idx on public.listings (status, updated_at desc, id desc);
create index listings_seller_idx on public.listings (seller_id, status, updated_at desc);
create index listing_revisions_listing_idx on public.listing_revisions (listing_id, revision_number desc);
create index moderation_jobs_queue_idx on public.moderation_jobs (status, run_after) where status in ('queued', 'failed');
create index audit_logs_actor_time_idx on public.admin_audit_logs (actor_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();
create trigger shops_set_updated_at before update on public.shops
for each row execute function public.set_updated_at();
create trigger listings_set_updated_at before update on public.listings
for each row execute function public.set_updated_at();
create trigger moderation_jobs_set_updated_at before update on public.moderation_jobs
for each row execute function public.set_updated_at();

create or replace function public.has_role(required_role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles
    where profile_id = (select auth.uid()) and role = required_role
  );
$$;

revoke all on function public.has_role(public.app_role) from public;
grant execute on function public.has_role(public.app_role) to anon, authenticated;

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.external_identities enable row level security;
alter table public.cities enable row level security;
alter table public.categories enable row level security;
alter table public.shops enable row level security;
alter table public.listings enable row level security;
alter table public.listing_revisions enable row level security;
alter table public.listing_images enable row level security;
alter table public.favorites enable row level security;
alter table public.follows enable row level security;
alter table public.moderation_jobs enable row level security;
alter table public.moderation_results enable row level security;
alter table public.admin_audit_logs enable row level security;

create policy profiles_public_read on public.profiles for select using (true);
create policy profiles_owner_update on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy roles_self_read on public.user_roles for select to authenticated
  using (profile_id = (select auth.uid()) or public.has_role('admin') or public.has_role('owner'));
create policy identities_self_read on public.external_identities for select to authenticated
  using (profile_id = (select auth.uid()));

create policy cities_public_read on public.cities for select using (is_active);
create policy categories_public_read on public.categories for select using (is_active);

create policy shops_public_read on public.shops for select
  using (is_active or owner_id = (select auth.uid()));
create policy shops_owner_insert on public.shops for insert to authenticated
  with check (owner_id = (select auth.uid()));
create policy shops_owner_update on public.shops for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

create policy listings_public_or_owner_read on public.listings for select
  using (status = 'published' or seller_id = (select auth.uid()));
create policy listings_owner_insert on public.listings for insert to authenticated
  with check (
    seller_id = (select auth.uid())
    and status = 'draft'
    and exists (select 1 from public.shops where id = shop_id and owner_id = (select auth.uid()))
  );
create policy listings_owner_update_nonpublication on public.listings for update to authenticated
  using (seller_id = (select auth.uid()))
  with check (seller_id = (select auth.uid()) and status in ('draft', 'processing', 'pending_review', 'sold', 'archived'));

create policy revisions_public_or_owner_read on public.listing_revisions for select
  using (
    exists (
      select 1 from public.listings
      where listings.id = listing_id
      and (listings.seller_id = (select auth.uid()) or (listings.status = 'published' and listings.published_revision_id = listing_revisions.id))
    )
  );
create policy revisions_owner_insert on public.listing_revisions for insert to authenticated
  with check (exists (select 1 from public.listings where id = listing_id and seller_id = (select auth.uid())));

create policy images_public_or_owner_read on public.listing_images for select
  using (
    exists (
      select 1 from public.listing_revisions r
      join public.listings l on l.id = r.listing_id
      where r.id = revision_id
      and (l.seller_id = (select auth.uid()) or (l.status = 'published' and l.published_revision_id = r.id and published_path is not null))
    )
  );
create policy images_owner_insert on public.listing_images for insert to authenticated
  with check (
    published_path is null and exists (
      select 1 from public.listing_revisions r join public.listings l on l.id = r.listing_id
      where r.id = revision_id and l.seller_id = (select auth.uid())
    )
  );

create policy favorites_self_all on public.favorites for all to authenticated
  using (profile_id = (select auth.uid())) with check (profile_id = (select auth.uid()));
create policy follows_public_read on public.follows for select using (true);
create policy follows_self_insert on public.follows for insert to authenticated
  with check (follower_id = (select auth.uid()));
create policy follows_self_delete on public.follows for delete to authenticated
  using (follower_id = (select auth.uid()));

create policy moderation_owner_read on public.moderation_jobs for select to authenticated
  using (exists (
    select 1 from public.listing_revisions r join public.listings l on l.id = r.listing_id
    where r.id = revision_id and l.seller_id = (select auth.uid())
  ));
create policy moderation_staff_read on public.moderation_results for select to authenticated
  using (public.has_role('moderator') or public.has_role('admin') or public.has_role('owner'));
create policy audit_owner_read on public.admin_audit_logs for select to authenticated
  using (public.has_role('owner'));

insert into public.cities (slug, name_ru, sort_order) values
  ('minsk', 'Минск', 10), ('brest', 'Брест', 20), ('grodno', 'Гродно', 30),
  ('vitebsk', 'Витебск', 40), ('mogilev', 'Могилёв', 50), ('gomel', 'Гомель', 60),
  ('bobruisk', 'Бобруйск', 70), ('baranovichi', 'Барановичи', 80), ('borisov', 'Борисов', 90),
  ('pinsk', 'Пинск', 100), ('orsha', 'Орша', 110), ('lida', 'Лида', 120),
  ('mozyr', 'Мозырь', 130), ('soligorsk', 'Солигорск', 140), ('molodechno', 'Молодечно', 150),
  ('novopolotsk', 'Новополоцк', 160), ('polotsk', 'Полоцк', 170), ('zhlobin', 'Жлобин', 180);

insert into public.categories (slug, name_ru, sort_order) values
  ('jackets', 'Куртки', 10), ('tshirts', 'Футболки', 20), ('hoodies', 'Худи', 30),
  ('sweatshirts', 'Свитшоты', 40), ('sweaters', 'Свитеры', 50), ('shirts', 'Рубашки', 60),
  ('jeans', 'Джинсы', 70), ('trousers', 'Брюки', 80), ('shorts', 'Шорты', 90),
  ('dresses', 'Платья', 100), ('skirts', 'Юбки', 110), ('sneakers', 'Кроссовки', 120),
  ('shoes', 'Обувь', 130), ('bags', 'Сумки', 140), ('accessories', 'Аксессуары', 150),
  ('headwear', 'Головные уборы', 160), ('other-fashion', 'Другое', 170);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('quarantine', 'quarantine', false, 20971520, array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']),
  ('drafts', 'drafts', false, 20971520, array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']),
  ('search', 'search', false, 10485760, array['image/jpeg', 'image/png', 'image/webp']),
  ('published', 'published', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do nothing;

create policy quarantine_owner_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'quarantine' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy quarantine_owner_read on storage.objects for select to authenticated
  using (bucket_id = 'quarantine' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy quarantine_owner_delete on storage.objects for delete to authenticated
  using (bucket_id = 'quarantine' and (storage.foldername(name))[1] = (select auth.uid())::text);

commit;

