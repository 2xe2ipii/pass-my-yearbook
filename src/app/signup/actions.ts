"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type ClaimResult = { error: string } | undefined;

// Creates the profile + yearbook for the signed-in user. On success it
// redirects to the dashboard (so this returns only on failure).
export async function claimSlug(
  displayName: string,
  slug: string,
): Promise<ClaimResult> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You're not signed in. Please start over." };

  const { error } = await supabase.rpc("claim_slug", {
    p_display_name: displayName,
    p_slug: slug,
  });

  if (error) {
    // Surface the friendly bits; hide raw Postgres noise.
    if (error.message.includes("slug unavailable")) {
      return { error: "That handle was just taken. Try another." };
    }
    if (error.message.includes("display_name")) {
      return { error: "Please enter a display name." };
    }
    return { error: "Something went wrong. Please try again." };
  }

  redirect("/dashboard");
}
