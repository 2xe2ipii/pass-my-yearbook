import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Server client for Server Components / Server Actions / Route Handlers.
// Carries the signed-in user's session via cookies and respects RLS.
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          // setAll throws in a Server Component render; the middleware refreshes
          // the session, so it's safe to swallow here.
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            /* called from a Server Component — ignore */
          }
        },
      },
    },
  );
}
