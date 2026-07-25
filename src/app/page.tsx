import Link from "next/link";
import { Brain, Layers, Sparkles, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { demoSignInAction } from "@/lib/actions/auth";

const FEATURES = [
  {
    icon: Sparkles,
    title: "Zero-effort card creation",
    description: "Upload a PDF, notes, or a lecture recording. Retrieval-practice questions are generated for you.",
  },
  {
    icon: Brain,
    title: "Real retrieval practice",
    description: "Free-recall and cloze questions that force genuine recall, not recognition-based trivia.",
  },
  {
    icon: Target,
    title: "Adaptive scheduling",
    description: "A from-scratch SM-2 engine reschedules every question based on how well you actually know it.",
  },
  {
    icon: Layers,
    title: "One queue, every course",
    description: "Today's reviews are ranked and balanced fairly across all of your courses automatically.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-6">
        <span className="text-lg font-semibold tracking-tight">RecallLoop</span>
        <nav className="flex items-center gap-2">
          <Button variant="ghost" asChild>
            <Link href="/contact">Contact</Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/login">Sign in</Link>
          </Button>
          <Button asChild>
            <Link href="/sign-up">Get started</Link>
          </Button>
        </nav>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center px-6 pb-24 pt-12 text-center sm:pt-20">
        <span className="rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground">
          Spaced repetition, minus the flashcard busywork
        </span>
        <h1 className="mt-6 max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
          Turn lecture content into a memory system that runs itself
        </h1>
        <p className="mt-5 max-w-xl text-balance text-muted-foreground sm:text-lg">
          Upload a recording, slides, or notes. RecallLoop generates retrieval-practice questions and schedules your
          reviews automatically, across every course you add.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <form action={demoSignInAction}>
            <Button type="submit" size="lg" className="w-full gap-2">
              <Sparkles className="size-4" />
              Try the live demo
            </Button>
          </form>
          <Button size="lg" variant="outline" asChild>
            <Link href="/sign-up">Start reviewing for free</Link>
          </Button>
          <Button size="lg" variant="ghost" asChild>
            <Link href="/login">I already have an account</Link>
          </Button>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          No sign-up needed - the demo drops you into a pre-loaded account with real courses and reviews.
        </p>

        <div className="mt-20 grid w-full gap-4 sm:grid-cols-2">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <Card key={title} className="text-left">
              <CardHeader className="flex flex-row items-center gap-3 space-y-0">
                <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-4.5" />
                </div>
                <CardTitle className="text-base">{title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>

      <footer className="border-t py-8">
        <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-2 px-6 text-center text-sm text-muted-foreground sm:flex-row sm:justify-between sm:text-left">
          <p>RecallLoop is an early-stage prototype, built solo and still evolving.</p>
          <Link href="/contact" className="font-medium text-foreground underline-offset-4 hover:underline">
            Want to work on this? Get in touch →
          </Link>
        </div>
      </footer>
    </div>
  );
}
