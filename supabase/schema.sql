create table if not exists public.saved_places (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  place_key text not null,
  destination text not null,
  name text not null,
  description text,
  category text,
  visited boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, place_key)
);

alter table public.saved_places enable row level security;

drop policy if exists "saved_places_owner_access" on public.saved_places;

create policy "saved_places_owner_access"
  on public.saved_places
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create index if not exists saved_places_user_id_idx
  on public.saved_places (user_id, created_at desc);

create table if not exists public.trip_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  destination text not null,
  days integer,
  trip_data jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.trip_history enable row level security;

drop policy if exists "trip_history_owner_access" on public.trip_history;

create policy "trip_history_owner_access"
  on public.trip_history
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create index if not exists trip_history_user_id_idx
  on public.trip_history (user_id, created_at desc);

create table if not exists public.search_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  destination text not null,
  days integer,
  travellers integer,
  budget text,
  travel_style text,
  interests text[],
  stay_preference text,
  currency text,
  created_at timestamptz not null default now()
);

alter table public.search_history enable row level security;

drop policy if exists "search_history_owner_access" on public.search_history;

create policy "search_history_owner_access"
  on public.search_history
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create index if not exists search_history_user_id_idx
  on public.search_history (user_id, created_at desc);
