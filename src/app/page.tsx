import { Book, Send, Unlock } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { signInWithGoogle } from "@/lib/auth";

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
      <section className="flex min-h-[82vh] items-center justify-center px-6 py-16">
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
            <form action={signInWithGoogle}>
              <Button size="lg" type="submit">
                Make my yearbook
              </Button>
            </form>
            <Dialog>
              <DialogTrigger render={<Button variant="secondary" size="lg" />}>
                How it works
              </DialogTrigger>
              <DialogContent className="sm:max-w-xl">
                <DialogHeader>
                  <DialogTitle className="font-display text-2xl text-brown">How it works</DialogTitle>
                  <DialogDescription className="font-sans text-base text-muted-ink">
                    Like passing around a real yearbook on the last day — except the messages stay a surprise until everyone opens it together.
                  </DialogDescription>
                </DialogHeader>
                <ol className="mt-6 grid gap-6">
                  {STEPS.map((step, i) => (
                    <li key={step.title} className="flex gap-4 rounded-xl border border-border bg-paper p-4 shadow-sm">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-sage font-display text-sm font-semibold text-secondary-foreground">
                        {i + 1}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <step.icon className="size-5 text-muted-ink" />
                          <h3 className="font-display text-lg font-semibold text-ink">{step.title}</h3>
                        </div>
                        <p className="mt-1 font-sans text-sm text-muted-ink">{step.body}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </DialogContent>
            </Dialog>
          </div>
          <p className="mt-8 font-sans text-sm text-muted-ink">
            Unlocks June 10, 2026 &middot; 8:00 AM PHT
          </p>
        </div>
      </section>


    </main>
  );
}
