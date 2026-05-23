import { createBrowserClient } from "@supabase/ssr";

// Browser client — uses the publishable (anon) key. RLS + the SECURITY DEFINER
// RPCs enforce the lock; this key can never read message content pre-unlock.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
