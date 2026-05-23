import "server-only";
import { createClient } from "@supabase/supabase-js";

// Privileged server-only client (secret/service-role key). BYPASSES RLS.
// Use sparingly — only where a trusted server path genuinely needs it
// (e.g. PDF export rendering). Never import this into client code.
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );
}
