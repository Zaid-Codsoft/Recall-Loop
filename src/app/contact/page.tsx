import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, Briefcase, FlaskConical, Mail, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export const metadata: Metadata = {
  title: "Contact - RecallLoop",
  description: "RecallLoop is an early-stage prototype. Get in touch with the builder about the project.",
};

const REASONS = [
  "You want to contribute code, design, or ideas to the project.",
  "You spotted a bug, a rough edge, or have product feedback.",
  "You're hiring, freelancing, or open to collaborating on something similar.",
  "You just want to say hi or talk shop about spaced repetition and learning tools.",
];

const CONTACT_LINKS = [
  {
    icon: Mail,
    label: "Email",
    value: "zaidrajput744@gmail.com",
    href: "mailto:zaidrajput744@gmail.com",
  },
  {
    icon: Briefcase,
    label: "LinkedIn",
    value: "zaid-b-76505629b",
    href: "https://www.linkedin.com/in/zaid-b-76505629b/",
  },
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: "+92 344 1914358",
    href: "https://wa.me/923441914358",
  },
];

export default function ContactPage() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-6">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          RecallLoop
        </Link>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/" className="gap-2">
            <ArrowLeft className="size-4" />
            Back to home
          </Link>
        </Button>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center px-6 pb-24 pt-8 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground">
          <FlaskConical className="size-3.5" />
          This is a prototype, not a finished product
        </span>

        <h1 className="mt-6 text-3xl font-semibold tracking-tight sm:text-4xl">Let&apos;s talk about RecallLoop</h1>

        <p className="mt-5 max-w-xl text-balance text-muted-foreground">
          RecallLoop is a solo-built MVP: a spaced-repetition and active-recall system for lecture content, with a
          content ingestion pipeline, a from-scratch SM-2 scheduling engine, and LLM-generated retrieval-practice
          questions. It works end to end, but it&apos;s early - rough edges, missing features, and unpolished corners are
          expected. Question generation and cross-course ranking are functional; real audio transcription is still a
          placeholder for the MVP.
        </p>
        <p className="mt-3 max-w-xl text-balance text-muted-foreground">
          If you want to build on this, contribute, point out something broken, or just talk about it, reach out
          directly &mdash; I read everything myself.
        </p>

        <Card className="mt-10 w-full text-left">
          <CardHeader>
            <CardTitle className="text-base">Why people reach out</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              {REASONS.map((reason) => (
                <li key={reason} className="flex gap-2.5">
                  <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="mt-4 w-full text-left">
          <CardHeader>
            <CardTitle className="text-base">Zaid Basharat</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Builder of RecallLoop. Open to feedback and collaboration.</p>
            <Separator className="my-4" />
            <div className="flex flex-col gap-3">
              {CONTACT_LINKS.map(({ icon: Icon, label, value, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="flex items-center gap-3 rounded-lg border px-3.5 py-3 text-sm transition-colors hover:bg-muted"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-4.5" />
                  </span>
                  <span className="flex flex-col">
                    <span className="text-xs text-muted-foreground">{label}</span>
                    <span className="font-medium">{value}</span>
                  </span>
                </a>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button size="lg" asChild>
            <Link href="/sign-up">Try RecallLoop</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/">Back to home</Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
