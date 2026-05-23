import { Book, Send, Unlock } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { signInWithGoogle } from "@/lib/auth";
import { FallingLeaves } from "@/components/falling-leaves";

const STEPS = [
  {
    icon: Book,
    title: "Make your yearbook",
    body: "Sign in with Google and claim your handle. You'll get a share link that's all yours.",
  },
  {
    icon: Send,
    title: "Share your link",
    body: "Drop it in your group chats. Friends sign your yearbook with a note and a sticker — and no one can peek at what anyone wrote.",
  },
  {
    icon: Unlock,
    title: "Open it together",
    body: "On June 10, every message unlocks at once. Read them, keep the ones you love, and save your yearbook as a PDF.",
  },
];

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      {/* Hero */}
      <section className="relative flex min-h-[82vh] items-center justify-center overflow-hidden px-6 py-16">
        <FallingLeaves />
        <div className="paper-texture relative z-10 w-full max-w-xl rounded-2xl border border-border bg-paper p-10 text-center shadow-sm">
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
            <form action={signInWithGoogle}>
              <Button size="lg" type="submit">
                Make my yearbook
              </Button>
            </form>
            <a
              href="#how-it-works"
              className={buttonVariants({ variant: "secondary", size: "lg" })}
            >
              How it works
            </a>
          </div>
          <p className="mt-8 font-sans text-sm text-muted-ink">
            Unlocks June 10, 2026 &middot; 8:00 AM PHT
          </p>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="scroll-mt-8 px-6 py-20">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-center font-display text-3xl font-semibold text-brown">
            How it works
          </h2>
          <p className="mx-auto mt-2 max-w-md text-center font-sans text-muted-ink">
            Like passing around a real yearbook on the last day — except the
            messages stay a surprise until everyone opens it together.
          </p>

          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li
                key={step.title}
                className="rounded-2xl border border-border bg-paper p-6 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-9 items-center justify-center rounded-full bg-sage font-display text-sm font-semibold text-secondary-foreground">
                    {i + 1}
                  </span>
                  <span className="text-muted-ink">
                    <step.icon className="size-6" />
                  </span>
                </div>
                <h3 className="mt-4 font-display text-xl font-semibold text-ink">
                  {step.title}
                </h3>
                <p className="mt-2 font-sans text-muted-ink">{step.body}</p>
              </li>
            ))}
          </ol>

          <div className="mt-12 flex justify-center">
            <form action={signInWithGoogle}>
              <Button size="lg" type="submit">
                Make my yearbook
              </Button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
