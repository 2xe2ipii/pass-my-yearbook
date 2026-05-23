-- Pass My Yearbook — access functions
--
-- The entire public API surface is these SECURITY DEFINER functions. Clients
-- (anon + authenticated) never touch the tables directly for content or writes.
-- Each function runs with `search_path = ''` and fully-qualified names, the
-- hardened pattern that prevents search_path hijacking of a definer function.

-- ---------------------------------------------------------------------------
-- is_unlocked — the single source of truth for the lock. STABLE so it can be
-- used inside other definer functions cheaply.
-- ---------------------------------------------------------------------------
create or replace function public.is_unlocked(p_yearbook_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(
    (select now() >= y.unlock_at from public.yearbooks y where y.id = p_yearbook_id),
    false
  );
$$;

-- ---------------------------------------------------------------------------
-- normalize_slug — turn a display name into a slug suggestion. Pure helper.
-- "Drex Reyes!!" -> "drex-reyes"
-- ---------------------------------------------------------------------------
create or replace function public.normalize_slug(p_raw text)
returns text
language sql immutable
as $$
  select substring(
    trim(both '-' from regexp_replace(lower(coalesce(p_raw, '')), '[^a-z0-9]+', '-', 'g'))
    from 1 for 30
  );
$$;

-- ---------------------------------------------------------------------------
-- is_slug_available — format + reserved + uniqueness check. Used by the
-- debounced realtime check on /signup.
-- ---------------------------------------------------------------------------
create or replace function public.is_slug_available(p_slug text)
returns boolean
language plpgsql stable security definer set search_path = ''
as $$
begin
  if p_slug is null or p_slug !~ '^[a-z0-9-]{3,30}$' then
    return false;
  end if;
  if exists (select 1 from public.reserved_slugs r where r.slug = p_slug) then
    return false;
  end if;
  if exists (select 1 from public.users u where u.slug = p_slug) then
    return false;
  end if;
  return true;
end;
$$;

-- ---------------------------------------------------------------------------
-- claim_slug — called once after Google OAuth. Atomically creates the profile
-- row and the yearbook for the current auth user.
-- ---------------------------------------------------------------------------
create or replace function public.claim_slug(p_display_name text, p_slug text)
returns public.yearbooks
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid   uuid := auth.uid();
  v_email text;
  v_yb    public.yearbooks;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if coalesce(trim(p_display_name), '') = '' then
    raise exception 'display_name required';
  end if;
  if not public.is_slug_available(p_slug) then
    raise exception 'slug unavailable: %', p_slug using errcode = '23505';
  end if;

  select email into v_email from auth.users where id = v_uid;

  insert into public.users (id, email, display_name, slug)
  values (v_uid, v_email, trim(p_display_name), p_slug);

  insert into public.yearbooks (user_id)
  values (v_uid)
  on conflict (user_id) do nothing;

  select * into v_yb from public.yearbooks where user_id = v_uid;
  return v_yb;
end;
$$;

-- ---------------------------------------------------------------------------
-- get_yearbook — public cover/meta info for /y/[slug]. Safe at all times:
-- returns no message content, only the signed count.
-- ---------------------------------------------------------------------------
create or replace function public.get_yearbook(p_slug text)
returns table (
  slug          text,
  display_name  text,
  cover_message text,
  unlock_at     timestamptz,
  unlocked      boolean,
  signed_count  bigint
)
language sql stable security definer set search_path = ''
as $$
  select u.slug,
         u.display_name,
         y.cover_message,
         y.unlock_at,
         now() >= y.unlock_at as unlocked,
         (select count(*) from public.messages m
            where m.yearbook_id = y.id and m.deleted_at is null) as signed_count
  from public.users u
  join public.yearbooks y on y.user_id = u.id
  where u.slug = p_slug;
$$;

-- ---------------------------------------------------------------------------
-- get_signers — the pre-unlock teaser list. Names (or 'Anonymous') + when,
-- reverse-chron. NEVER returns content/sticker/variant.
-- ---------------------------------------------------------------------------
create or replace function public.get_signers(p_slug text)
returns table (sender_label text, created_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select case when m.is_anonymous then 'Anonymous' else m.sender_name end,
         m.created_at
  from public.messages m
  join public.yearbooks y on y.id = m.yearbook_id
  join public.users u     on u.id = y.user_id
  where u.slug = p_slug and m.deleted_at is null
  order by m.created_at desc;
$$;

-- ---------------------------------------------------------------------------
-- get_messages — the ONLY path to content. Raises if the yearbook is locked,
-- masks anonymous senders, hides soft-deleted rows. Applies to everyone,
-- including the owner.
-- ---------------------------------------------------------------------------
create or replace function public.get_messages(p_slug text)
returns table (
  id           uuid,
  sender_label text,
  content      text,
  sticker      text,
  note_variant int,
  is_anonymous boolean,
  created_at   timestamptz
)
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_yb uuid;
begin
  select y.id into v_yb
  from public.yearbooks y join public.users u on u.id = y.user_id
  where u.slug = p_slug;

  if v_yb is null then
    return; -- no such yearbook -> empty result
  end if;

  if not public.is_unlocked(v_yb) then
    raise exception 'yearbook is locked' using errcode = '42501';
  end if;

  return query
    select m.id,
           case when m.is_anonymous then 'Anonymous' else m.sender_name end,
           m.content,
           m.sticker,
           m.note_variant,
           m.is_anonymous,
           m.created_at
    from public.messages m
    where m.yearbook_id = v_yb and m.deleted_at is null
    order by m.created_at asc;
end;
$$;

-- ---------------------------------------------------------------------------
-- sign_yearbook — insert a message. Anyone may call; auth optional. Resolves
-- the yearbook by slug and stamps sender_user_id from the session (or null).
-- Client-supplied system fields (id, deleted_at, note_variant) are ignored.
-- ---------------------------------------------------------------------------
create or replace function public.sign_yearbook(
  p_slug         text,
  p_sender_name  text,
  p_content      text,
  p_sticker      text default null,
  p_is_anonymous boolean default false
)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_yb uuid;
  v_id uuid;
begin
  select y.id into v_yb
  from public.yearbooks y join public.users u on u.id = y.user_id
  where u.slug = p_slug;

  if v_yb is null then
    raise exception 'no such yearbook';
  end if;
  if coalesce(trim(p_sender_name), '') = '' then
    raise exception 'sender_name required';
  end if;
  if coalesce(trim(p_content), '') = '' or char_length(p_content) > 500 then
    raise exception 'content must be 1-500 characters';
  end if;

  insert into public.messages (yearbook_id, sender_name, sender_user_id, content, sticker, is_anonymous)
  values (v_yb, trim(p_sender_name), auth.uid(), trim(p_content),
          nullif(trim(p_sticker), ''), coalesce(p_is_anonymous, false))
  returning id into v_id;

  return v_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- update_cover — owner edits their cover message.
-- ---------------------------------------------------------------------------
create or replace function public.update_cover(p_cover_message text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'not authenticated' using errcode = '28000'; end if;
  update public.yearbooks
     set cover_message = nullif(trim(p_cover_message), '')
   where user_id = v_uid;
end;
$$;

-- ---------------------------------------------------------------------------
-- soft_delete_message — owner removes a message, post-unlock only.
-- ---------------------------------------------------------------------------
create or replace function public.soft_delete_message(p_message_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid   uuid := auth.uid();
  v_owner uuid;
  v_yb    uuid;
begin
  if v_uid is null then raise exception 'not authenticated' using errcode = '28000'; end if;

  select m.yearbook_id, y.user_id into v_yb, v_owner
  from public.messages m join public.yearbooks y on y.id = m.yearbook_id
  where m.id = p_message_id;

  if v_owner is null then raise exception 'no such message'; end if;
  if v_owner <> v_uid then raise exception 'not your yearbook' using errcode = '42501'; end if;
  if not public.is_unlocked(v_yb) then raise exception 'yearbook is locked' using errcode = '42501'; end if;

  update public.messages set deleted_at = now() where id = p_message_id;
end;
$$;
