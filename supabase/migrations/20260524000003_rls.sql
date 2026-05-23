-- Pass My Yearbook — Row Level Security + grants
--
-- Strategy:
--   * messages       -> NO direct client access. RLS on with zero policies =
--                       deny-all for anon/authenticated. Reads/writes only via
--                       the SECURITY DEFINER functions in 0002, which enforce
--                       the unlock gate and anonymous masking.
--   * users/yearbooks -> owner-only direct access (for the dashboard). Public
--                       reads go through get_yearbook(). RLS rows + table grants.
--   * reserved_slugs -> reference data, read only inside functions.

alter table public.users         enable row level security;
alter table public.yearbooks     enable row level security;
alter table public.messages      enable row level security;
alter table public.reserved_slugs enable row level security;

-- ---------------------------------------------------------------------------
-- users: a user can read and update only their own profile row.
-- ---------------------------------------------------------------------------
create policy users_select_self on public.users
  for select to authenticated
  using (id = auth.uid());

create policy users_update_self on public.users
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- (No insert policy: profile creation happens via claim_slug(), a definer fn.)

-- ---------------------------------------------------------------------------
-- yearbooks: owner-only read/update. Public cover info via get_yearbook().
-- ---------------------------------------------------------------------------
create policy yearbooks_select_owner on public.yearbooks
  for select to authenticated
  using (user_id = auth.uid());

create policy yearbooks_update_owner on public.yearbooks
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- messages: intentionally NO policies. Deny-all by default. The lock lives
-- entirely in get_messages() / sign_yearbook() / soft_delete_message().
-- ---------------------------------------------------------------------------

-- ===========================================================================
-- Table privileges
-- ===========================================================================

-- Fully revoke direct privileges on the locked tables from client roles.
revoke all on public.messages       from anon, authenticated;
revoke all on public.reserved_slugs from anon, authenticated;
revoke all on public.users          from anon;
revoke all on public.yearbooks      from anon;

-- Authenticated owners need (RLS-restricted) direct access to their own rows.
grant select, update on public.users     to authenticated;
grant select, update on public.yearbooks to authenticated;

-- ===========================================================================
-- Function privileges — the public API surface.
-- EXECUTE defaults to PUBLIC, so we revoke first then grant explicitly.
-- ===========================================================================

-- Internal helper: never callable directly by clients (definer fns call it
-- internally as the owner regardless).
revoke all on function public.is_unlocked(uuid) from public;

-- Anonymous-callable (sender + public viewer paths).
grant execute on function public.is_slug_available(text)                       to anon, authenticated;
grant execute on function public.get_yearbook(text)                            to anon, authenticated;
grant execute on function public.get_signers(text)                             to anon, authenticated;
grant execute on function public.get_messages(text)                            to anon, authenticated;
grant execute on function public.sign_yearbook(text, text, text, text, boolean) to anon, authenticated;
grant execute on function public.normalize_slug(text)                          to anon, authenticated;

-- Authenticated-only (recipient/owner paths).
grant execute on function public.claim_slug(text, text)        to authenticated;
grant execute on function public.update_cover(text)            to authenticated;
grant execute on function public.soft_delete_message(uuid)     to authenticated;
