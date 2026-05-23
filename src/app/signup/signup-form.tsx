"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { createClient } from "@/lib/supabase/client";
import { claimSlug } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const SLUG_RE = /^[a-z0-9-]{3,30}$/;

type Status = "idle" | "checking" | "available" | "taken" | "invalid";

export function SignupForm({
  defaultDisplayName,
  defaultSlug,
}: {
  defaultDisplayName: string;
  defaultSlug: string;
}) {
  const [displayName, setDisplayName] = useState(defaultDisplayName);
  const [slug, setSlug] = useState(defaultSlug);
  const [status, setStatus] = useState<Status>("idle");
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [supabase] = useState(() => createClient());

  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL ?? "https://passmyyearbook.vercel.app";

  // Debounced availability check (format -> reserved/uniqueness via RPC).
  useEffect(() => {
    let active = true;
    if (slug.length === 0) {
      setTimeout(() => { if (active) setStatus("idle"); }, 0);
      return () => { active = false; };
    }
    if (!SLUG_RE.test(slug)) {
      setTimeout(() => { if (active) setStatus("invalid"); }, 0);
      return () => { active = false; };
    }
    setTimeout(() => { if (active) setStatus("checking"); }, 0);
    const t = setTimeout(async () => {
      const { data, error } = await supabase.rpc("is_slug_available", {
        p_slug: slug,
      });
      if (!active) return;
      if (error) {
        setStatus("invalid");
        return;
      }
      setStatus(data ? "available" : "taken");
    }, 300);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [slug, supabase]);

  function onSlugChange(value: string) {
    // Force the slug charset so the field always matches the rules.
    setSlug(value.toLowerCase().replace(/[^a-z0-9-]/g, ""));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    startTransition(async () => {
      const result = await claimSlug(displayName.trim(), slug);
      if (result?.error) setFormError(result.error);
    });
  }

  const canSubmit =
    status === "available" && displayName.trim().length > 0 && !isPending;

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="displayName">Your name</Label>
        <Input
          id="displayName"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Drex Reyes"
          maxLength={80}
          required
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="slug">Your handle</Label>
        <Input
          id="slug"
          value={slug}
          onChange={(e) => onSlugChange(e.target.value)}
          placeholder="drex2026"
          autoCapitalize="none"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={status === "taken" || status === "invalid"}
        />
        <p className="font-sans text-sm text-muted-ink">
          {appUrl.replace(/^https?:\/\//, "")}/y/<span className="text-ink">{slug || "your-handle"}</span>
        </p>
        <SlugStatus status={status} />
      </div>

      {formError && (
        <p className="font-sans text-sm text-destructive">{formError}</p>
      )}

      <Button type="submit" className="w-full" size="lg" disabled={!canSubmit}>
        {isPending ? "Creating…" : "Create my yearbook"}
      </Button>
    </form>
  );
}

function SlugStatus({ status }: { status: Status }) {
  switch (status) {
    case "checking":
      return <p className="font-sans text-sm text-muted-ink">Checking…</p>;
    case "available":
      return <p className="font-sans text-sm text-sage">✓ Available</p>;
    case "taken":
      return (
        <p className="font-sans text-sm text-destructive">
          Taken or reserved — try another.
        </p>
      );
    case "invalid":
      return (
        <p className="font-sans text-sm text-destructive">
          3–30 characters: lowercase letters, numbers, hyphens.
        </p>
      );
    default:
      return null;
  }
}
