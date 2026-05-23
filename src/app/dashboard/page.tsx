import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/lib/auth";
import { Button } from "@/components/ui/button";

// Minimal stub — full dashboard (share link, signer list, cover edit) is step 4.
export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/");

  const { data: profile } = await supabase
    .from("users")
    .select("display_name, slug")
    .eq("id", user.id)
    .maybeSingle();

  // Signed in but hasn't claimed a handle yet.
  if (!profile) redirect("/signup");

  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL ?? "https://passmyyearbook.vercel.app";

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="paper-texture w-full max-w-lg rounded-2xl border border-border bg-paper p-8 shadow-sm">
        <h1 className="font-display text-3xl font-semibold text-brown">
          Hi, {profile.display_name} 👋
        </h1>
        <p className="mt-2 font-sans text-muted-ink">Your share link:</p>
        <p className="mt-1 break-all font-sans font-semibold text-sage">
          {appUrl}/y/{profile.slug}
        </p>
        <form action={signOut} className="mt-8">
          <Button variant="secondary" type="submit">
            Sign out
          </Button>
        </form>
      </div>
    </main>
  );
}
