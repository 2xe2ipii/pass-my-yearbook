-- Pass My Yearbook — core schema
-- Tables, constraints, indexes. No access control here (see 0003_rls).

create extension if not exists "pgcrypto"; -- gen_random_uuid()

-- ---------------------------------------------------------------------------
-- Reserved slugs that can never be claimed by a user.
-- ---------------------------------------------------------------------------
create table if not exists public.reserved_slugs (
  slug text primary key
);

insert into public.reserved_slugs (slug) values
  ('admin'),('api'),('about'),('login'),('logout'),('signup'),('signin'),
  ('signout'),('dashboard'),('terms'),('privacy'),('settings'),('help'),
  ('support'),('y'),('app'),('home'),('index')
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- Users — profile mirror of auth.users. The slug is the public URL handle.
-- ---------------------------------------------------------------------------
create table if not exists public.users (
  id           uuid primary key references auth.users(id) on delete cascade,
  email        text unique not null,
  display_name text not null,
  slug         text unique not null,
  created_at   timestamptz not null default now(),
  constraint users_slug_format check (slug ~ '^[a-z0-9-]{3,30}$')
);

-- ---------------------------------------------------------------------------
-- Yearbooks — exactly one per user, created when the slug is claimed.
-- unlock_at is stored per-yearbook so the same code can power other events.
-- ---------------------------------------------------------------------------
create table if not exists public.yearbooks (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null unique references public.users(id) on delete cascade,
  cover_message text,
  unlock_at     timestamptz not null default '2026-06-10 08:00:00+08',
  created_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Messages — the "signatures". content is the locked field.
-- note_variant (1-4) drives the visual tint/rotation; defaulted randomly.
-- ---------------------------------------------------------------------------
create table if not exists public.messages (
  id             uuid primary key default gen_random_uuid(),
  yearbook_id    uuid not null references public.yearbooks(id) on delete cascade,
  sender_name    text not null,
  sender_user_id uuid references public.users(id) on delete set null,
  content        text not null,
  is_anonymous   boolean not null default false,
  sticker        text,
  note_variant   int not null default (floor(random() * 4) + 1)::int,
  created_at     timestamptz not null default now(),
  deleted_at     timestamptz,
  constraint messages_content_len      check (char_length(content) between 1 and 500),
  constraint messages_sender_name_len  check (char_length(sender_name) between 1 and 80),
  constraint messages_note_variant_rng check (note_variant between 1 and 4)
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------
create index if not exists idx_yearbooks_user_id      on public.yearbooks(user_id);
create index if not exists idx_users_slug             on public.users(slug);
create index if not exists idx_messages_yearbook_id   on public.messages(yearbook_id);
create index if not exists idx_messages_yb_active      on public.messages(yearbook_id) where deleted_at is null;
