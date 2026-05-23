import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SignupForm } from "./signup-form";

export default async function SignupPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Not signed in -> back to landing.
  if (!user) redirect("/");

  // Already has a profile -> straight to the dashboard.
  const { data: profile } = await supabase
    .from("users")
    .select("slug")
    .eq("id", user.id)
    .maybeSingle();
  if (profile) redirect("/dashboard");

  // Seed a slug suggestion from the Google display name using the same DB
  // normalization the slug rules enforce.
  const rawName: string =
    user.user_metadata?.full_name ??
    user.user_metadata?.name ??
    user.email?.split("@")[0] ??
    "";
  const { data: suggestedSlug } = await supabase.rpc("normalize_slug", {
    p_raw: rawName,
  });

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="paper-texture w-full max-w-md rounded-2xl border border-border bg-paper p-8 shadow-sm">
        <h1 className="font-display text-3xl font-semibold text-brown">
          Claim your handle
        </h1>
        <p className="mt-2 font-sans text-muted-ink">
          This becomes your shareable link. Pick something your friends will
          recognize.
        </p>
        <SignupForm
          defaultDisplayName={rawName}
          defaultSlug={(suggestedSlug as string) ?? ""}
        />
      </div>
    </main>
  );
}
