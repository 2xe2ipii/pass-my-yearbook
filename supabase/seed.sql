-- Pass My Yearbook — DEV SEED (local only)
--
-- Runs on `supabase db reset`. Creates two yearbooks:
--   * drex2026    -> LOCKED   (unlock_at in the future)
--   * grad-tester -> UNLOCKED (unlock_at in the past) for testing the reveal
--
-- These are OAuth-style auth users (no password). Login won't work for them;
-- they exist only to populate display data. Adjust columns if your local
-- GoTrue schema version differs.

-- --- auth users -----------------------------------------------------------
insert into auth.users (instance_id, id, aud, role, email, raw_app_meta_data,
                        raw_user_meta_data, created_at, updated_at, email_confirmed_at)
values
  ('00000000-0000-0000-0000-000000000000',
   '11111111-1111-1111-1111-111111111111', 'authenticated', 'authenticated',
   'drex@example.com', '{"provider":"google","providers":["google"]}',
   '{"full_name":"Drex Reyes"}', now(), now(), now()),
  ('00000000-0000-0000-0000-000000000000',
   '22222222-2222-2222-2222-222222222222', 'authenticated', 'authenticated',
   'tester@example.com', '{"provider":"google","providers":["google"]}',
   '{"full_name":"Grad Tester"}', now(), now(), now())
on conflict (id) do nothing;

-- --- profiles -------------------------------------------------------------
insert into public.users (id, email, display_name, slug) values
  ('11111111-1111-1111-1111-111111111111', 'drex@example.com',   'Drex Reyes',  'drex2026'),
  ('22222222-2222-2222-2222-222222222222', 'tester@example.com', 'Grad Tester', 'grad-tester')
on conflict (id) do nothing;

-- --- yearbooks ------------------------------------------------------------
insert into public.yearbooks (id, user_id, cover_message, unlock_at) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
   '11111111-1111-1111-1111-111111111111',
   'thanks for four unforgettable years',
   '2026-06-10 08:00:00+08'),                 -- LOCKED
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
   '22222222-2222-2222-2222-222222222222',
   'open me!',
   now() - interval '1 day')                  -- UNLOCKED
on conflict (id) do nothing;

-- --- messages -------------------------------------------------------------
-- Locked yearbook: content present but unreachable until unlock_at.
insert into public.messages (yearbook_id, sender_name, content, sticker, is_anonymous, note_variant) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Maya',  'never change, you legend. see you at the reunion!', '🎓', false, 1),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Jules', 'remember the bus rides home? best part of the day.',  '🚌', false, 2),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'secret admirer', 'you were always kind to everyone. it mattered.', '💌', true, 3);

-- Unlocked yearbook: visible via get_messages().
insert into public.messages (yearbook_id, sender_name, content, sticker, is_anonymous, note_variant) values
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Sam',   'we made it!! so proud of you.',                  '⭐', false, 4),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Priya', 'lab partners forever. good luck out there.',      '🔬', false, 1),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'anon',  'you probably dont know me but you were the best.', '✨', true, 2);
