import Link from "next/link";
import { BookOpen, LogOut, Mail, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { signOutAction } from "@/lib/actions/auth";

const NAV_LINKS = [
  { href: "/today", label: "Today", icon: Sparkles },
  { href: "/courses", label: "Courses", icon: BookOpen },
];

export function NavBar() {
  return (
    <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link href="/today" className="text-base font-semibold tracking-tight">
          RecallLoop
        </Link>

        <nav className="flex items-center gap-1">
          {NAV_LINKS.map(({ href, label, icon: Icon }) => (
            <Button key={href} variant="ghost" size="sm" asChild>
              <Link href={href} className="gap-2">
                <Icon className="size-4" />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            </Button>
          ))}

          <Button variant="ghost" size="sm" asChild>
            <Link href="/contact" className="gap-2 text-muted-foreground">
              <Mail className="size-4" />
              <span className="hidden sm:inline">Contact</span>
            </Link>
          </Button>

          <form action={signOutAction}>
            <Button variant="ghost" size="sm" type="submit" className="gap-2 text-muted-foreground">
              <LogOut className="size-4" />
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          </form>
        </nav>
      </div>
    </header>
  );
}
