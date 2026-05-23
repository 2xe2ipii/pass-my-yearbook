import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="paper-texture w-full max-w-xl rounded-2xl border border-border bg-paper p-10 text-center shadow-sm">
        <p className="font-sans text-sm font-semibold uppercase tracking-widest text-sage">
          Class of 2026
        </p>
        <h1 className="mt-3 font-display text-5xl font-semibold text-brown">
          Pass My Yearbook
        </h1>
        <p className="mx-auto mt-4 max-w-md font-sans text-lg text-muted-ink">
          Get your digital yearbook signed by friends. Every message stays
          sealed until graduation day, then opens for everyone at once.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Button size="lg">Make my yearbook</Button>
          <Button size="lg" variant="secondary">
            How it works
          </Button>
        </div>
        <p className="mt-8 font-sans text-sm text-muted-ink">
          Unlocks June 10, 2026 &middot; 8:00 AM PHT
        </p>
      </div>
    </main>
  );
}
